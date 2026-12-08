"""Drive one work item through the team-rocket pipeline, one agent turn per step.

Pure logic: the host's turn runner is injected as `run_turn`, so this runs under test with a fake.
Every advance is decided by `tr` (gates, loop status, verdict files), never by what an agent says it
did. The steps, their roles and their gates are `pipeline.json`, the same file for every host.

State lives in `<work item>/pipeline-state.json`:
  state   idle | running | paused | awaiting_approval | needs_human | failed | done
  step    the step to run next (resume starts here: play resumes where a story stopped)
  reason  why it is not running

A grape review is a turn the engine runs, never one an agent runs on itself: an implement iteration
that finishes a grape ends with `GRAPE_REVIEW=<task id>`; the engine then runs the reviewer (jessie), an
author turn that answers her findings, and her confirmation, and only `tr gate grape-review` lets the
grape close.
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path
from typing import Awaitable, Callable, Dict, List, Optional

RunTurn = Callable[[str, str, str], Awaitable[str]]  # (label, text, agent) -> reply
MAX_IMPLEMENT_ITERATIONS = 25
GRAPE_REVIEW_LINE = re.compile(r"^GRAPE_REVIEW=([A-Za-z0-9._-]+)\s*$", re.MULTILINE)
CODE_STEPS = ("discover",)  # the first step that reads the repository: clone before it
REPO_SOURCE = "repo-source"  # file in the work item: where to clone the repository from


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
        self.plan_last: str = pipeline["plan"][-1]
        self.roles: Dict[str, str] = pipeline["roles"]
        self.gates: Dict[str, dict] = pipeline.get("gates", {})
        self.verdicts: Dict[str, str] = pipeline.get("verdicts", {})
        self.bd = bd or tr.bd_runner
        self.story = story_dir.name
        self._state_file = story_dir / "pipeline-state.json"
        self._pause = False
        self._turns = 0
        self._resumed: dict = {"state": "idle", "step": "", "reason": ""}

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
        cur = self._resumed = self.read()  # what play found, before this run overwrites it with "running"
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

    async def _turn(self, step: str, extra: str = "", agent: Optional[str] = None, label: Optional[str] = None) -> str:
        """One fresh agent turn. The label is unique per turn so a host never reuses a session."""
        self._turns += 1
        text = f"Follow the skill team-rocket-{step}. story={self.story}. {extra}".strip()
        return await self.run_turn(f"{label or step}-{self._turns}", text, agent or self.roles[step])

    def _repo(self) -> Path:
        if self.work_dir is None:
            raise self.tr.GateFailure("no repository checkout for this work item")
        return self.work_dir

    def _gate(self, step: str) -> Optional[str]:
        """Run the step's gate; return its refusal, or None when it passes."""
        spec = self.gates.get(step)
        if spec is None:
            return None
        tr, d = self.tr, self.dir
        try:
            kind = spec["gate"]
            if kind == "review":
                tr.gate_review(d, spec["kind"])
            elif kind == "plan":
                tr.gate_plan(d)
            elif kind == "handover":
                tr.gate_handover(d, tr.story_epic(d), self.bd)
            elif kind == "build":
                tr.gate_build(d, tr.story_epic(d), self._repo(), None, self.bd)
            elif kind == "ship":
                self._ship_gate()
            elif kind == "cites":
                self._cites_gate()
            else:
                raise tr.GateFailure(f"pipeline.json names an unknown gate {kind!r}")
        except tr.GateFailure as exc:
            return str(exc)
        return None

    def _ship_gate(self) -> None:
        """The reviewer's verdict can only add a refusal: the gates recompute from files, beads and git."""
        tr = self.tr
        tr.gate_review(self.dir, "verify")
        tr.gate_build(self.dir, tr.story_epic(self.dir), self._repo(), None, self.bd)
        self._verdict("confirm")

    def _verdict(self, step: str) -> None:
        f = self.run_dir / self.verdicts[step]
        first = f.read_text(encoding="utf-8").splitlines()[:1] if f.is_file() else []
        if first != ["PASS"]:
            raise self.tr.GateFailure(f"{step} did not pass: " + (f.read_text(encoding="utf-8").strip() if f.is_file() else "no verdict file written"))

    def _cites_gate(self) -> None:
        bodies = sorted((self.run_dir / "pr-bodies").glob("*.md"))
        if not bodies:
            raise self.tr.GateFailure("no PR body was written to pr-bodies/: the pr step skipped its gate")
        for body in bodies:
            self.tr.gate_cites(body, self._repo())

    async def _run_step(self, step: str) -> Optional[dict]:
        """Run one step. None means advance; a dict is the stop state to return."""
        if step in CODE_STEPS and self.work_dir is not None:
            try:
                ensure_workdir(self.dir, self.work_dir, self.story)
            except (ValueError, OSError, subprocess.SubprocessError) as exc:
                return self._write("needs_human", step, f"cannot prepare the repository: {exc}")
        if step == "approval":
            return await self._approval()
        if step == "implement":
            return await self._implement()
        await self._turn(step, "The input is in input.md in the work item directory." if step == "gather" else "")
        if step == "gather":
            try:
                self.tr.story_epic(self.dir)
            except self.tr.GateFailure as exc:
                return self._write("needs_human", step, f"gather did not record the epic: {exc}")
        if step == "dev-done":
            return self._dev_done(step)
        refusal = self._gate(step)
        if refusal is not None and step in ("reconcile", "revise", "amigos-answer"):
            # The author answers what the gate named, once; a second refusal is a person's to read.
            await self._turn(step, f"The gate refused: {refusal}\nFix exactly that and nothing else.")
            refusal = self._gate(step)
        if refusal is not None:
            return self._write("needs_human", step, f"{step} gate refused: {refusal}")
        if step == self.plan_last:
            return self._write("awaiting_approval", "approval", "answer questions.md, then approve")
        return None

    async def _approval(self) -> Optional[dict]:
        try:
            self.tr.gate_approval(self.dir)
        except self.tr.GateFailure as exc:
            reason = str(exc)
            prev = self._resumed
            if (prev["state"], prev["reason"]) != ("awaiting_approval", reason):
                # The approval skill posts the plan summary and the refusal on the epic. Once per
                # distinct refusal: pressing play again while nothing changed must not repeat it.
                await self._turn("approval", f"The gate refused: {reason}")
            return self._write("awaiting_approval", "approval", reason)
        try:
            self.tr.transition(self.dir, "building", self.bd)  # the status follows the approval
        except self.tr.GateFailure as exc:
            return self._write("needs_human", "approval", str(exc))
        return None

    def _dev_done(self, step: str) -> Optional[dict]:
        try:
            self._verdict(step)
            self.tr.transition(self.dir, "done", self.bd)  # re-runs the dev-done gate itself
        except self.tr.GateFailure as exc:
            return self._write("needs_human", step, str(exc))
        return None

    # ---- review round ------------------------------------------------------

    async def review_round(self, pr: str) -> dict:
        """Process the human comments on a PR: collect them as subtasks, apply the approved ones.

        Outside the pipeline, as the Archon `team-rocket-review` workflow is: it never moves the
        pipeline state. `tr gate dev-done` is the verdict, since a review subtask still owed fails it.
        """
        state_file = self.dir / "review-state.json"

        def write(ok: Optional[bool], reason: str) -> dict:
            data = {"state": "running" if ok is None else ("done" if ok else "needs_human"), "reason": reason}
            state_file.write_text(json.dumps(data), encoding="utf-8")
            return data

        write(None, "")
        try:
            await self._turn("review-collect", f"pr={pr}.")
            await self._turn("review-apply", f"pr={pr}.")
            self.tr.gate_dev_done(self.dir, self.tr.story_epic(self.dir), self.bd)
        except self.tr.GateFailure as exc:
            return write(False, str(exc))
        except Exception as exc:  # a refused turn must not leave "running" behind
            return write(False, f"{type(exc).__name__}: {exc}")
        return write(True, "")

    # ---- implement ---------------------------------------------------------

    async def _implement(self) -> Optional[dict]:
        epic = self.tr.story_epic(self.dir)
        carry = ""
        for _ in range(MAX_IMPLEMENT_ITERATIONS):
            reply = await self._turn("implement", f"epic={epic}. {carry}".strip())
            carry = ""
            for task in dict.fromkeys(GRAPE_REVIEW_LINE.findall(reply)):
                problem = await self._review_grape(task)
                if problem is not None:
                    return self._write("needs_human", "implement", problem)
                carry += f"Grape {task} passed its review: close it with evidence. "
            state, counts = self.tr.loop_status(epic, self.bd)
            if state == "COMPLETE":
                refusal = self._gate("implement")
                return None if refusal is None else self._write("needs_human", "implement", f"build gate refused: {refusal}")
            if state in ("PARKED", "STUCK"):
                return self._write("needs_human", "implement", f"{state}: {json.dumps(counts, sort_keys=True)}")
            if self._pause:
                return self._write("paused", "implement", "paused by a person")
        return self._write("needs_human", "implement", f"no progress after {MAX_IMPLEMENT_ITERATIONS} iterations")

    async def _review_grape(self, task: str) -> Optional[str]:
        """Review, answer, confirm, gate. One reopened round is allowed; return a reason to stop, or None."""
        label = f"grape-review-{task}"
        await self._turn("grape-review", f"mode=review. task={task}.", label=label)
        answer = (
            f"Answer the findings in planning/grape-{task}.md as step 5 of the skill says: fill each Disposition "
            "(fix first and cite the commit for ACCEPTED), edit nothing else, and do not close the task."
        )
        refusal = ""
        for _ in range(2):
            await self._turn("implement", answer + (f" The gate refused: {refusal}" if refusal else ""), label=f"answer-{task}")
            await self._turn("grape-review", f"mode=confirm. task={task}.", label=label)
            try:
                self.tr.gate_grape_review(self.dir, task)
                return None
            except self.tr.GateFailure as exc:
                refusal = str(exc)
        return f"grape {task} review did not pass: {refusal}"


def story_repo_source(story_dir: Path) -> str:
    f = story_dir / REPO_SOURCE
    src = f.read_text(encoding="utf-8").strip() if f.is_file() else ""
    if not src:
        raise ValueError(f"{REPO_SOURCE} is empty; give the repository path or URL when creating the story")
    return src


def ensure_workdir(story_dir: Path, work_dir: Path, story: str) -> None:
    """Clone the story's repository into work_dir on a branch of its own. Idempotent."""
    if (work_dir / ".git").exists():
        return
    repo = story_repo_source(story_dir)
    work_dir.parent.mkdir(parents=True, exist_ok=True)
    git = ["git", "-c", "protocol.ext.allow=never"]
    for argv in (git + ["clone", "--", repo, str(work_dir)], git + ["-C", str(work_dir), "checkout", "-b", f"team-rocket/{story}"]):
        done = subprocess.run(argv, capture_output=True, text=True, encoding="utf-8", timeout=600, check=False)
        if done.returncode != 0:
            raise OSError(f"{' '.join(argv[2:4])} failed: {done.stderr.strip() or done.stdout.strip()}")
