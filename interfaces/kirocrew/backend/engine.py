"""Drive one story through the team-rocket pipeline, one agent turn per step.

Pure logic: the host's `ctx.turns.run` is injected as `run_turn`, so this runs
under test with a fake. Every advance is decided by `tr` (gates, loop status,
verdict files), never by what an agent says it did. Pipelines are per story:
one Pipeline per story, paused and resumed on its own (decision D6).

State lives in `<story dir>/pipeline-state.json`:
  state   idle | running | paused | awaiting_approval | needs_human | failed | done
  step    the step to run next (resume starts here: play resumes where a story stopped)
  reason  why it is not running
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path
from typing import Awaitable, Callable, Dict, List, Optional

RunTurn = Callable[[str, str, str], Awaitable[str]]  # (step, text, agent) -> reply
MAX_IMPLEMENT_ITERATIONS = 25
LOOP_DONE = "ALL_TASKS_COMPLETE"
STORY_ID_LINE = re.compile(r"^STORY_ID=([A-Za-z0-9._-]+)\s*$", re.MULTILINE)
REPO_LINE = re.compile(r"^-\s*Repo:[ \t]*(\S.*?)[ \t]*$", re.MULTILINE)
CODE_STEPS = ("discover",)  # the first step that reads the repository: clone before it


class Pipeline:
    def __init__(
        self, story_dir: Path, run_dir: Path, run_turn: RunTurn, tr, pipeline: dict, bd=None, work_dir: Optional[Path] = None
    ):
        self.dir = story_dir
        self.work_dir = work_dir
        self.run_dir = run_dir
        self.run_turn = run_turn
        self.tr = tr
        self.steps: List[str] = pipeline["plan"] + pipeline["build"]
        self.roles: Dict[str, str] = pipeline["roles"]
        self.bd = bd or tr.bd_runner
        self.story = story_dir.name
        self._state_file = story_dir / "pipeline-state.json"
        self._pause = False

    # ---- state -------------------------------------------------------------

    def read(self) -> dict:
        try:
            return json.loads(self._state_file.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return {"state": "idle", "step": self.steps[0], "reason": ""}

    def _write(self, state: str, step: str, reason: str = "") -> dict:
        data = {"state": state, "step": step, "reason": reason}
        self.dir.mkdir(parents=True, exist_ok=True)
        self._state_file.write_text(json.dumps(data), encoding="utf-8")
        return data

    def pause(self) -> None:
        """Stop after the current turn; the step in flight is the one play resumes at."""
        self._pause = True

    # ---- running -----------------------------------------------------------

    async def play(self) -> dict:
        """Run from the stored step until a stop. Returns the final state."""
        self._pause = False
        cur = self.read()
        if cur["state"] == "done":
            return cur
        step = cur["step"] if cur["step"] in self.steps else self.steps[0]
        self.run_dir.mkdir(parents=True, exist_ok=True)
        while True:
            self._write("running", step)
            try:
                stop = await self._run_step(step)
            except Exception as exc:  # a refused turn or a missing tracker must not leave "running" behind
                return self._write("failed", step, f"{type(exc).__name__}: {exc}")
            if stop is not None:
                return stop
            nxt = self._next(step)
            if nxt is None:
                return self._write("done", step)
            step = nxt
            if self._pause:
                return self._write("paused", step, "paused by a person")

    def _next(self, step: str) -> Optional[str]:
        i = self.steps.index(step)
        return self.steps[i + 1] if i + 1 < len(self.steps) else None

    def _approval_gate(self) -> Optional[str]:
        try:
            self.tr.gate_approval(self.dir)
        except self.tr.GateFailure as exc:
            return str(exc)
        return None

    async def _turn(self, step: str, extra: str = "") -> str:
        role = self.roles[step]
        text = f"Follow the skill team-rocket-{step}. story={self.story}. {extra}".strip()
        return await self.run_turn(step, text, role)

    async def _run_step(self, step: str) -> Optional[dict]:
        """Run one step. None means advance; a dict is the stop state to return."""
        if step in CODE_STEPS and self.work_dir is not None:
            try:
                ensure_workdir(self.dir, self.work_dir, self.story)
            except (ValueError, OSError, subprocess.SubprocessError) as exc:
                return self._write("needs_human", step, f"cannot prepare the repository: {exc}")
        if step == "approval":
            gate = self._approval_gate()
            if gate is not None:
                return self._write("awaiting_approval", step, gate)
            return None
        if step == "implement":
            return await self._implement()
        await self._turn(step, "The input is in input.md in the story directory." if step == "gather" else "")
        if step == "gather":
            try:
                self.tr.story_epic(self.dir)
            except self.tr.GateFailure as exc:
                return self._write("needs_human", step, f"gather did not record the epic: {exc}")
        if step == "confirm":
            verdict = self.run_dir / "confirm-verdict"
            first = verdict.read_text(encoding="utf-8").splitlines()[:1] if verdict.is_file() else []
            if first != ["PASS"]:
                return self._write("needs_human", step, "confirm did not pass: " + _tail(verdict))
        if step == "grapes":
            return self._write("awaiting_approval", "approval", "answer questions.md, then approve")
        return None

    async def _implement(self) -> Optional[dict]:
        epic = self.tr.story_epic(self.dir)
        for _ in range(MAX_IMPLEMENT_ITERATIONS):
            await self._turn("implement", f"epic={epic}.")
            state, counts = self.tr.loop_status(epic, self.bd)
            if state == "COMPLETE":
                return None
            if state in ("PARKED", "STUCK"):
                return self._write("needs_human", "implement", f"{state}: {json.dumps(counts, sort_keys=True)}")
            if self._pause:
                return self._write("paused", "implement", "paused by a person")
        return self._write("needs_human", "implement", f"no progress after {MAX_IMPLEMENT_ITERATIONS} iterations")


def _tail(p: Path) -> str:
    return p.read_text(encoding="utf-8").strip() if p.is_file() else "no verdict file written"


def story_id_from(reply: str) -> Optional[str]:
    """The id a gather turn reports as its last `STORY_ID=<id>` line."""
    m = STORY_ID_LINE.findall(reply)
    return m[-1] if m else None


def story_repo(story_dir: Path) -> str:
    f = story_dir / "story.md"
    m = REPO_LINE.search(f.read_text(encoding="utf-8")) if f.is_file() else None
    if not m or m.group(1).startswith("("):
        raise ValueError("story.md has no `- Repo:` line; add the repository path or URL")
    return m.group(1)


def ensure_workdir(story_dir: Path, work_dir: Path, story: str) -> None:
    """Clone the story's repository into work_dir on a branch of its own. Idempotent."""
    if (work_dir / ".git").exists():
        return
    repo = story_repo(story_dir)
    work_dir.parent.mkdir(parents=True, exist_ok=True)
    git = ["git", "-c", "protocol.ext.allow=never"]
    for argv in (git + ["clone", "--", repo, str(work_dir)], git + ["-C", str(work_dir), "checkout", "-b", f"team-rocket/{story}"]):
        done = subprocess.run(argv, capture_output=True, text=True, encoding="utf-8", timeout=600, check=False)
        if done.returncode != 0:
            raise OSError(f"{' '.join(argv[2:4])} failed: {done.stderr.strip() or done.stdout.strip()}")
