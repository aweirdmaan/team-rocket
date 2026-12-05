"""Inspect AI evals for team-rocket's step prompts (needs Python 3.10+ and a model).

  python -m venv .venv && .venv/bin/pip install -r requirements.txt
  inspect eval tasks.py --model <provider/model> [-T interface=archon] [-T step=challenge]
  inspect view

No default model: a run never silently uses one nobody chose (pass --model or set
INSPECT_EVAL_MODEL). The judge is the model-role `grader`; give it a different, stronger
model with `--model-role grader=<provider/model>`, otherwise the model under test grades.
Provider credentials are Inspect's own (ANTHROPIC_API_KEY for anthropic/...).

The deterministic gate cases are not here: they need no model and live in
tests/test_gate_cases.py.
"""
import sys
from pathlib import Path
from typing import Optional

sys.path.insert(0, str(Path(__file__).resolve().parent))

from inspect_ai import Task, task  # noqa: E402
from inspect_ai.dataset import MemoryDataset, Sample  # noqa: E402
from inspect_ai.model import ChatMessageSystem, get_model  # noqa: E402
from inspect_ai.scorer import CORRECT, INCORRECT, Score, Target, accuracy, scorer, stderr  # noqa: E402
from inspect_ai.solver import Generate, TaskState, generate, solver  # noqa: E402

import checks  # noqa: E402


@solver
def run_step(interface: str):
    """The step's own prompt (as the interface ships it) as the system message, the fixture as input."""

    async def solve(state: TaskState, gen: Generate) -> TaskState:
        text = checks.step_prompt(interface, state.metadata["step"])
        state.messages.insert(0, ChatMessageSystem(content=checks.PREAMBLE + "\n\n" + text))
        return await gen(state)

    return solve


@scorer(metrics=[accuracy(), stderr()])
def step_checks():
    """Pass only when every string check holds and the judge passes every rubric."""

    async def score(state: TaskState, target: Target) -> Score:
        out = state.output.completion
        cases = state.metadata["checks"]
        failed = checks.check_text(out, cases)
        notes = []
        for criterion in checks.rubrics(cases):
            reply = (await get_model(role="grader").generate(checks.judge_prompt(out, criterion))).completion
            grade = checks.parse_grade(reply)
            notes.append(f"{'PASS' if grade else 'FAIL'}: {criterion[:70]}... | {reply.strip()[:300]}")
            if not grade:
                failed.append(f"rubric {criterion[:70]}...")
        ok = not failed
        return Score(
            value=CORRECT if ok else INCORRECT,
            answer=out[:2000],
            explanation=("all checks held\n" if ok else "FAILED: " + "; ".join(failed) + "\n") + "\n".join(notes),
        )

    return score


@task
def steps(interface: str = "archon", step: Optional[str] = None) -> Task:
    """Every step case against one interface's prompts; `step=challenge` runs one step's cases."""
    samples = [
        Sample(
            id=i,
            input="FIXTURE\n=======\n" + case["vars"]["fixture"],
            metadata={"step": case["vars"]["step"], "checks": case["assert"], "description": case["description"]},
        )
        for i, case in enumerate(checks.load_cases(), start=1)
        if step in (None, case["vars"]["step"])
    ]
    if not samples:
        raise ValueError(f"no cases for step {step!r}")
    return Task(
        dataset=MemoryDataset(samples, name=f"team-rocket-steps-{interface}"),
        solver=[run_step(interface), generate()],
        scorer=step_checks(),
    )
