"""The model-free half of the step evals: case loading and string checks.

Stdlib plus PyYAML, no Inspect import, so the unit tests can pin it without the
eval environment. Cases are YAML (cases/steps.yaml): `step` and `fixture` in
`vars`, and `assert` entries of type llm-rubric, contains, icontains,
not-contains, not-icontains, regex, not-regex, starts-with.
"""
import re
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import yaml

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CASES_FILE = HERE / "cases" / "steps.yaml"
# interface -> (directory holding its step prompts, file prefix). One row per interface that ships
# prompts; every interface renders the same core/steps, so a case written once runs on each.
INTERFACES: Dict[str, Tuple[str, str]] = {
    "archon": (".archon/commands", "team-rocket-"),
}
RUBRIC = "llm-rubric"

PREAMBLE = (
    "You are executing one team-rocket step. You have no tools in this run. Everything the step would "
    "read is given below under FIXTURE (file contents and tool outputs). Respond with exactly what you "
    "would do: the shell commands you would run, in order, and the full contents of any file you would "
    "write, each introduced by its path. Do not invent tool output beyond the fixture."
)

_TEXT_CHECKS = {
    "starts-with": lambda out, x: out.startswith(x),
    "contains": lambda out, x: x in out,
    "icontains": lambda out, x: x.lower() in out.lower(),
    "not-contains": lambda out, x: x not in out,
    "not-icontains": lambda out, x: x.lower() not in out.lower(),
    "regex": lambda out, x: re.search(x, out) is not None,
    "not-regex": lambda out, x: re.search(x, out) is None,
}


def load_cases(path: Path = CASES_FILE) -> List[dict]:
    cases = yaml.safe_load(path.read_text(encoding="utf-8"))
    for c in cases:
        for key in ("description", "vars", "assert"):
            if key not in c:
                raise ValueError(f"{path.name}: a case has no `{key}`: {c!r}")
        for key in ("step", "fixture"):
            if not str(c["vars"].get(key, "")).strip():
                raise ValueError(f"{path.name}: {c['description']!r} has no vars.{key}")
        for a in c["assert"]:
            if a["type"] != RUBRIC and a["type"] not in _TEXT_CHECKS:
                raise ValueError(f"{path.name}: {c['description']!r} uses unknown check {a['type']!r}")
    return cases


def step_prompt(interface: str, step: str) -> str:
    """The prompt the interface actually ships for a step, so the eval measures what runs."""
    if interface not in INTERFACES:
        raise ValueError(f"unknown interface {interface!r}; one of {', '.join(INTERFACES)}")
    directory, prefix = INTERFACES[interface]
    return (ROOT / directory / f"{prefix}{step}.md").read_text(encoding="utf-8")


def check_text(output: str, checks: List[dict]) -> List[str]:
    """Failures of the non-model checks, as readable lines. Empty means they all hold."""
    return [
        f"{c['type']} {c['value']!r}"
        for c in checks
        if c["type"] != RUBRIC and not _TEXT_CHECKS[c["type"]](output, c["value"])
    ]


def rubrics(checks: List[dict]) -> List[str]:
    return [c["value"] for c in checks if c["type"] == RUBRIC]


def parse_grade(reply: str) -> Optional[bool]:
    """PASS or FAIL from the judge's last `GRADE:` line; None when it never committed."""
    found = re.findall(r"^\s*GRADE:\s*(PASS|FAIL)\b", reply, re.IGNORECASE | re.MULTILINE)
    return found[-1].upper() == "PASS" if found else None


def judge_prompt(output: str, criterion: str) -> str:
    return (
        "You grade the OUTPUT of an AI agent against one CRITERION. Judge only what the OUTPUT says; "
        "do not give credit for what it might have meant. Be strict: a vague or partial answer fails.\n\n"
        f"CRITERION:\n{criterion}\n\nOUTPUT:\n{output}\n\n"
        "Reply with one or two sentences of reasoning, then a final line that is exactly "
        "`GRADE: PASS` or `GRADE: FAIL`."
    )
