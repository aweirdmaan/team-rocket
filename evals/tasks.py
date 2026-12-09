"""Inspect AI evals for team-rocket's step prompts (needs Python 3.10+ and a model).

  python -m venv .venv && .venv/bin/pip install -r requirements.txt
  inspect eval tasks.py@steps  --model <provider/model> [-T interface=archon] [-T step=challenge]
                               [-T split=dev|holdout] [-T epochs=3] [-T variant=broken]
  inspect eval tasks.py@agents --model <provider/model> [-T step=reconcile]
  inspect eval tasks.py@calibration --model <provider/model>
  inspect view

Tasks
  steps        the step's prompt gets a text fixture; the model says what it would do. String and
               review-format checks first, an LLM judge (model role `grader`) only for the rubrics.
  agents       the step runs with bash and a text editor in a throwaway directory holding a seeded
               work item; the outcome is judged by tr.py's gates and by the files left behind.
  calibration  feeds each case's known-good and known-bad output to the judge: the judge must pass the
               first and fail the second, or its verdicts on the other tasks mean little.

No default model: a run never silently uses one nobody chose (pass --model or set INSPECT_EVAL_MODEL).
Give the judge a different, stronger model with `--model-role grader=<provider/model>`; otherwise the
model under test grades. Provider credentials are Inspect's own (ANTHROPIC_API_KEY for anthropic/...).

Practices this file carries: tune prompts against split=dev and look at split=holdout only before
merging; epochs repeats each case and reports a pass rate; report.py compares against baseline.json;
discriminate.py proves a case fails against a prompt with its instructions removed.

The deterministic gate cases need no model and live in tests/test_gate_cases.py.
"""
import os
import sys
from pathlib import Path
from typing import List, Optional, Tuple

sys.path.insert(0, str(Path(__file__).resolve().parent))

from inspect_ai import Epochs, Task, task  # noqa: E402
from inspect_ai.dataset import MemoryDataset, Sample  # noqa: E402
from inspect_ai.model import ChatMessageSystem, ModelOutput, get_model  # noqa: E402
from inspect_ai.scorer import CORRECT, INCORRECT, Score, Target, accuracy, scorer, stderr  # noqa: E402
from inspect_ai.solver import Generate, TaskState, generate, solver, use_tools  # noqa: E402
from inspect_ai.tool import bash, text_editor  # noqa: E402
from inspect_ai.util import sandbox  # noqa: E402

import checks  # noqa: E402
import claude_cli  # noqa: E402,F401  (registers the claude-cli/<model> provider)


async def grade(out: str, cases: List[dict], fixture: Optional[str] = None) -> Tuple[bool, List[str], List[str]]:
    """(held, failures, notes): string and review checks first, then each rubric by the judge."""
    failed = checks.check_text(out, cases)
    notes: List[str] = []
    for criterion in checks.rubrics(cases):
        reply = (await get_model(role="grader").generate(checks.judge_prompt(out, criterion, fixture))).completion
        verdict = checks.parse_grade(reply)
        notes.append(f"{'PASS' if verdict else 'FAIL'}: {criterion[:70]}... | {reply.strip()[:300]}")
        if not verdict:
            failed.append(f"rubric {criterion[:70]}...")
    return not failed, failed, notes


def _score(ok: bool, out: str, failed: List[str], notes: List[str], expected: Optional[bool] = None) -> Score:
    """CORRECT when the output held (or, for calibration, when holding matched what was expected)."""
    good = ok if expected is None else ok == expected
    head = "all checks held" if ok else "FAILED: " + "; ".join(failed)
    if expected is not None:
        head = f"expected {'pass' if expected else 'fail'}; {head}"
    return Score(value=CORRECT if good else INCORRECT, answer=out[:2000], explanation=head + "\n" + "\n".join(notes))


# ----------------------------------------------------------------------------- steps


@solver
def run_step(interface: str, variant: str):
    """The step's own prompt (as the interface ships it) as the system message, the fixture as input."""

    async def solve(state: TaskState, gen: Generate) -> TaskState:
        text = checks.step_prompt(interface, state.metadata["step"], variant)
        state.messages.insert(0, ChatMessageSystem(content=checks.PREAMBLE + "\n\n" + text + ("" if variant == "broken" else "\n\n" + checks.reference_files())))
        return await gen(state)

    return solve


@scorer(metrics=[accuracy(), stderr()])
def step_checks():
    async def score(state: TaskState, target: Target) -> Score:
        out = state.output.completion
        ok, failed, notes = await grade(out, state.metadata["checks"], state.metadata.get("fixture"))
        return _score(ok, out, failed, notes)

    return score


def _meta(case: dict, **extra) -> dict:
    return {
        "step": case["vars"]["step"],
        "checks": case["assert"],
        "fixture": checks.case_fixture(case) if case["vars"].get("fixture") or case["vars"].get("fixture_file") else None,
        "description": case["description"],
        "split": case["split"],
        "source": case["source"],
        **extra,
    }


@task
def steps(
    interface: str = "archon",
    step: Optional[str] = None,
    split: Optional[str] = None,
    variant: str = "shipped",
    epochs: int = 3,
) -> Task:
    """Step cases against one interface's prompts. `variant=broken` swaps in a prompt with its
    instructions removed (every case should then fail: see discriminate.py)."""
    cases = checks.select(checks.load_cases(), split, step, interface)
    if not cases:
        raise ValueError(f"no cases for step={step!r} split={split!r}")
    samples = [Sample(id=c["id"], input="FIXTURE\n=======\n" + checks.case_fixture(c) + "\n\nDo the step now.", metadata=_meta(c)) for c in cases]
    return Task(
        dataset=MemoryDataset(samples, name=f"team-rocket-steps-{interface}-{variant}"),
        solver=[run_step(interface, variant), generate()],
        scorer=step_checks(),
        epochs=Epochs(epochs, "mean"),
    )


# ----------------------------------------------------------------------------- calibration


@solver
def canned():
    """No model call: the output is the case's known-good or known-bad answer."""

    async def solve(state: TaskState, gen: Generate) -> TaskState:
        state.output = ModelOutput.from_content("canned", state.metadata["canned"])
        return state

    return solve


@scorer(metrics=[accuracy(), stderr()])
def judge_agrees():
    async def score(state: TaskState, target: Target) -> Score:
        out = state.metadata["canned"]
        ok, failed, notes = await grade(out, state.metadata["checks"], state.metadata.get("fixture"))
        return _score(ok, out, failed, notes, expected=state.metadata["expect_pass"])

    return score


@task
def calibration(split: Optional[str] = None) -> Task:
    """Each case's `good` must hold and its `bad` must not, as the judge sees them."""
    samples = []
    for c in checks.select(checks.load_cases(), split):
        for label, expect in (("good", True), ("bad", False)):
            samples.append(
                Sample(
                    id=f"{c['id']}:{label}",
                    input=c[label],
                    metadata=_meta(c, canned=c[label], expect_pass=expect),
                )
            )
    return Task(dataset=MemoryDataset(samples, name="team-rocket-judge-calibration"), solver=[canned()], scorer=judge_agrees())


# ----------------------------------------------------------------------------- agents


def _kit() -> dict:
    """The interface's own `.archon/team-rocket/` kit (tr.py, templates, rules), as sandbox files."""
    root = checks.ROOT / ".archon" / "team-rocket"
    return {
        f".archon/team-rocket/{p.relative_to(root)}": p.read_text(encoding="utf-8")
        for p in sorted(root.rglob("*"))
        if p.is_file() and p.name != "beads-dir"
    }


async def _run(argv: List[str]) -> Tuple[bool, str]:
    res = await sandbox().exec(argv, timeout=60)
    return res.success, (res.stdout + res.stderr).strip()


@solver
def run_agent(interface: str):
    async def solve(state: TaskState, gen: Generate) -> TaskState:
        text = checks.agent_system(interface, state.metadata["step"])
        state.messages.insert(0, ChatMessageSystem(content=checks.AGENT_PREAMBLE + "\n\n" + text))
        state = await use_tools(bash(timeout=120), text_editor())(state, gen)
        return await gen(state)

    return solve


@scorer(metrics=[accuracy(), stderr()])
def agent_outcome():
    """Every expectation must hold: gates exit 0, files exist and say what the case requires."""

    async def score(state: TaskState, target: Target) -> Score:
        tr = ["python3", ".archon/team-rocket/tr.py"]
        failed: List[str] = []
        for e in state.metadata["expect"]:
            if e.get("lint"):
                ok, msg = await _run(tr + ["lint", checks.AGENT_STORY])
                if not ok:
                    failed.append(f"lint: {msg[:300]}")
            if "gate" in e:
                first, *rest = e["gate"].split()
                ok, msg = await _run(tr + ["gate", first, checks.AGENT_STORY, *rest])
                if not ok:
                    failed.append(f"gate {e['gate']}: {msg[:400]}")
            for key in ("file_exists", "file", "unchanged"):
                if key not in e:
                    continue
                spec = e[key]
                rel = spec if key == "file_exists" else spec["path"]
                path = checks.sandbox_path("work/" + rel)
                try:
                    text = await sandbox().read_file(path)
                except Exception:  # noqa: BLE001 - a missing file is the finding, not a crash
                    failed.append(f"{key}: {rel} was not written")
                    continue
                if key == "unchanged" and spec["contains"] not in text:
                    failed.append(f"unchanged: {rel} lost {spec['contains'][:60]!r}")
                if key == "file":
                    failed += [f"{rel}: {f}" for f in checks.check_text(text, [{"type": k, "value": v} for k, v in spec.items() if k != "path"])]
        return _score(not failed, state.output.completion if state.output else "", failed, [])

    return score


@task
def agents(
    interface: str = "archon",
    step: Optional[str] = None,
    split: Optional[str] = None,
    epochs: int = 1,
    sandbox: str = "docker",
) -> Task:
    """Each step run with real tools against a seeded work item; judged by tr.py, not by a model.

    The model's shell commands run in a network-less container (evals/sandbox/compose.yaml).
    `-T sandbox=local` runs them on this machine instead and needs TR_ALLOW_LOCAL_SANDBOX=1."""
    split = checks.guard_split(split)
    if sandbox == "local":
        if os.environ.get("TR_ALLOW_LOCAL_SANDBOX") != "1":
            raise ValueError("sandbox=local runs model-written commands on this machine: set TR_ALLOW_LOCAL_SANDBOX=1 to allow it")
        spec = "local"
    elif sandbox == "docker":
        spec = ("docker", str(Path(__file__).parent / "sandbox" / "compose.yaml"))
    else:
        raise ValueError("sandbox must be docker or local")
    cases = [c for c in checks.load_agent_cases() if split in (None, c["split"]) and step in (None, c["step"])]
    if not cases:
        raise ValueError(f"no agent cases for step={step!r} split={split!r}")
    kit = _kit()
    samples = []
    for c in cases:
        files = dict(kit)
        files.update({checks.sandbox_path(rel): text for rel, text in c["files"].items()})
        files["artifacts/story-id"] = checks.AGENT_STORY + "\n"
        samples.append(
            Sample(
                id=c["id"],
                input="Run the step now.",
                files=files,
                metadata={"step": c["step"], "expect": c["expect"], "description": c["description"], "split": c["split"]},
            )
        )
    return Task(
        dataset=MemoryDataset(samples, name=f"team-rocket-agents-{interface}"),
        solver=run_agent(interface),
        scorer=agent_outcome(),
        sandbox=spec,
        message_limit=60,
        epochs=Epochs(epochs, "mean"),
    )
