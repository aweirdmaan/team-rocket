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
from datetime import datetime, timezone
from pathlib import Path
from typing import Awaitable, Callable, Dict, List, Optional

RunTurn = Callable[[str, str, str], Awaitable[str]]  # (label, text, agent) -> reply
MAX_IMPLEMENT_ITERATIONS = 25
GRAPE_REVIEW_LINE = re.compile(r"^GRAPE_REVIEW=([A-Za-z0-9._-]+)\s*$", re.MULTILINE)
CODE_STEPS = ("gather", "analyze")  # steps that read the workspace repository: clone before the first, so no step searches outside it
QUESTIONS_REASON = "answer the open questions"
QUESTIONS_EXEMPT = ("gather", "analyze", "approval")  # these raise the questions (analyze is discover then groom); approval has its own gate
# Every other planning step waits for open questions: nothing is built on top of an unanswered one.
WORKSPACE_FILE = "workspace"  # file in the work item: the name of the workspace the story belongs to
REPO_SOURCE = "repo-source"  # file in the work item: where to clone the repository from


TURN_LOG = "turns.jsonl"
EVENT_LOG = "log.jsonl"  # leveled events (debug/info/warn/error) the board's log viewer reads
STATE_LEVEL = {"needs_human": "warn", "failed": "error"}
SKILLS_DIR = Path(__file__).resolve().parent.parent / "skills"


def skill_text(step: str) -> str:
    """The body of the step's skill (no frontmatter, no generated-file marker), or "" when it is not shipped."""
    try:
        raw = (SKILLS_DIR / f"team-rocket-{step}" / "SKILL.md").read_text(encoding="utf-8")
    except OSError:
        return ""
    if raw.startswith("---"):
        end = raw.find("\n---", 3)
        raw = raw[end + 4:] if end != -1 else raw
    return "\n".join(line for line in raw.splitlines() if not line.startswith("<!-- GENERATED")).strip()


class Pipeline:
    def __init__(
        self, story_dir: Path, run_dir: Path, run_turn: RunTurn, tr, pipeline: dict, bd=None, work_dir: Optional[Path] = None,
        context: str = "",
    ):
        self.context = context  # concrete paths and commands every turn needs (the host's own, not the agent's guess)
        self.dir = story_dir
        self.work_dir = work_dir
        self.run_dir = run_dir
        self.run_turn = run_turn
        self.tr = tr
        self.steps: List[str] = pipeline["plan"] + pipeline["build"]
        self.plan_steps: List[str] = list(pipeline["plan"])
        self.plan_last: str = pipeline["plan"][-1]
        self.folded: Dict[str, str] = pipeline.get("folded", {})
        self.roles: Dict[str, str] = pipeline["roles"]
        self.gates: Dict[str, dict] = pipeline.get("gates", {})
        self.verdicts: Dict[str, str] = pipeline.get("verdicts", {})
        self.bd = bd or tr.bd_runner
        self.story = story_dir.name
        self._state_file = story_dir / "pipeline-state.json"
        self._pause = False
        self._turns = 0
        self._tries: Dict[str, int] = {}  # step -> how many agent turns it has had (the board's "Try n")
        self._try: Optional[int] = None  # the try in flight, so events logged during a turn carry it
        self._turned: set = set()  # steps that have had a turn in THIS run: only their later events join that try's tab
        self._seed_tries()
        self._resumed: dict = {"state": "idle", "step": "", "reason": ""}

    # ---- state -------------------------------------------------------------

    def read(self) -> dict:
        try:
            data = json.loads(self._state_file.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return {"state": "idle", "step": self.steps[0], "reason": ""}
        if data.get("step") in self.folded:  # stopped before the steps were folded: resume at the node that now holds it
            data["step"] = self.folded[data["step"]]
        return data

    def _write(self, state: str, step: str, reason: str = "") -> dict:
        data = {"state": state, "step": step, "reason": reason}
        self.dir.mkdir(parents=True, exist_ok=True)
        self._state_file.write_text(json.dumps(data), encoding="utf-8")
        self._note(STATE_LEVEL.get(state, "info"), f"{state}" + (f": {reason}" if reason else ""), step, None)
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
        if self.context:
            text += "\n\n" + self.context
        body = skill_text(step)
        if body:
            # A session an app starts may not be allowed the host's skill_fetch tool, and a step that cannot
            # read its instructions does nothing; so the instructions ride in the prompt.
            text += "\n\nThe skill's instructions follow in full. Do not try to fetch it with a tool.\n\n" + body
        n, who = self._turns, agent or self.roles[step]
        self._try = self._tries.get(step, 0)
        self._tries[step] = self._try + 1
        self._turned.add(step)
        self._log({"n": n, "step": step, "agent": who, "event": "start"})
        self._note("info", f"{who} started turn {n} ({len(text)} chars of prompt)", step)
        self._note("debug", f"session label {label or step}-{n}; work dir {self.work_dir or 'none'}", step)
        try:
            reply = await self.run_turn(f"{label or step}-{n}", text, who)
        except Exception as exc:  # the log keeps what the board shows for a turn that died
            self._note("error", f"turn {n} failed: {type(exc).__name__}: {exc}", step)
            self._try = None
            self._log({"n": n, "step": step, "event": "end", "status": "failed", "error": f"{type(exc).__name__}: {exc}"})
            raise
        self._log({"n": n, "step": step, "event": "end", "status": "completed", "reply": reply or ""})
        shown = reply.strip() if isinstance(reply, str) else str(reply or "")
        if shown:
            self._note("info", f"{who} replied:\n{shown}", step)
        else:
            self._note("warn", f"{who} finished turn {n} with no output", step)
        self._try = None
        return reply

    def _seed_tries(self) -> None:
        """Tries are counted across runs of this story: a replay or Play after a stop is the next try, not try 1 again."""
        try:
            for line in (self.run_dir / TURN_LOG).read_text(encoding="utf-8").splitlines():
                rec = json.loads(line)
                if rec.get("event") == "start" and rec.get("step"):
                    self._tries[rec["step"]] = self._tries.get(rec["step"], 0) + 1
                    self._turns = max(self._turns, int(rec.get("n", 0)))  # turn numbers keep counting across runs
        except (OSError, ValueError, AttributeError):
            pass

    def _note(self, level: str, msg: str, step: Optional[str] = None, try_: Optional[int] = -1) -> None:
        """One leveled event for the board's log viewer. try_ defaults to the turn in flight. Never raises."""
        try:
            self.run_dir.mkdir(parents=True, exist_ok=True)
            which = self._try if try_ == -1 else try_
            if which is None and step in self._turned and self._tries.get(step):
                which = self._tries[step] - 1  # an event after a turn (a gate verdict, a stop) belongs to that try's tab
            rec = {"at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "level": level,
                   "step": step or "", "try": which, "msg": msg}
            with open(self.run_dir / EVENT_LOG, "a", encoding="utf-8") as fh:
                fh.write(json.dumps(rec) + "\n")
        except OSError:
            pass

    def _log(self, rec: dict) -> None:
        """Append one line to <run dir>/turns.jsonl: what the board's Live tab reads. Never raises."""
        try:
            self.run_dir.mkdir(parents=True, exist_ok=True)
            rec = {**rec, "at": datetime.now(timezone.utc).isoformat(timespec="seconds")}
            with open(self.run_dir / TURN_LOG, "a", encoding="utf-8") as fh:
                fh.write(json.dumps(rec) + "\n")
        except OSError:
            pass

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
                if not (self.work_dir / ".git").exists():
                    self._note("info", f"cloning the workspace repository into {self.work_dir}", step, None)
                ensure_workdir(self.dir, self.work_dir, self.story)
            except (ValueError, OSError, subprocess.SubprocessError) as exc:
                return self._write("needs_human", step, f"cannot prepare the repository: {exc}")
        if step in self.steps[: len(self.plan_steps)] and step not in QUESTIONS_EXEMPT:
            left = self.tr.unanswered(self.dir)
            if left:
                self._note("warn", f"{len(left)} open question(s): {', '.join(left)}", step, None)
                return self._write("needs_human", step, f"{QUESTIONS_REASON} ({', '.join(left)}), then press Play")
        if step == "approval":
            return await self._approval()
        if step == "implement":
            return await self._implement()
        await self._turn(step, "The input is in input.md in the work item directory (the path is below)." if step == "gather" else "")
        if step == "specify" and hasattr(self.tr, "plan_changes"):
            for line in self.tr.plan_changes(self.dir):
                self._note("info", f"replan: {line}", step)
        if step == "gather":
            try:
                self.tr.story_epic(self.dir)
            except self.tr.GateFailure as exc:
                return self._write("needs_human", step, f"gather did not record the epic: {exc}")
        if step == "wrap-up":  # the delivery wrap-up ends with the definition of done: the verdict is its gate
            return self._dev_done(step)
        refusal = self._gate(step)
        if refusal is not None and step in ("reconcile", "revise", "amigos-answer"):
            # The author answers what the gate named, once; a second refusal is a person's to read.
            await self._turn(step, f"The gate refused: {refusal}\nFix what it names and nothing else. Never edit planning/approval.md: it is the owner's record, and the gate needs it to start with APPROVED. Run the gate again before you reply, and say plainly what was wrong, what you changed and whether it now passes.")
            refusal = self._gate(step)
        if refusal is not None:
            return self._write("needs_human", step, f"{step} gate refused: {refusal}")
        if step in self.gates:
            self._note("info", f"{step} gate passed", step, None)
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
    if repo.startswith("~"):
        repo = str(Path(repo).expanduser())  # git does not expand a leading ~; a person types it
    work_dir.parent.mkdir(parents=True, exist_ok=True)
    git = ["git", "-c", "protocol.ext.allow=never"]
    for argv in (git + ["clone", "--", repo, str(work_dir)], git + ["-C", str(work_dir), "checkout", "-b", f"team-rocket/{story}"]):
        done = subprocess.run(argv, capture_output=True, text=True, encoding="utf-8", timeout=600, check=False)
        if done.returncode != 0:
            raise OSError(f"{' '.join(argv[2:4])} failed: {done.stderr.strip() or done.stdout.strip()}")
