"""The model-free half of the evals: case loading, string checks, baseline comparison.

Stdlib plus PyYAML, no Inspect import, so the unit tests can pin it without the eval
environment. Cases are YAML (cases/*.yaml; see the header of cases/steps.yaml for the schema).
Check types: llm-rubric (judge), contains, icontains, not-contains, not-icontains, regex, not-regex,
starts-with, and the review checks verdict, attacks-min, findings-min, findings-max,
finding-matches, dispositions-empty, blocker-not-rejected (see _TEXT_CHECKS).
"""
import importlib.util
import os
import re
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

import yaml

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CASES_DIR = HERE / "cases"
CASE_FILES = ("steps.yaml", "regressions.yaml")
AGENT_FILE = "agents.yaml"
AGENT_STORY = "S-1"
AGENT_PROJECT = "acme"
BASELINE_FILE = HERE / "baseline.json"
# interface -> where one step's rendered prompt lives (`{step}` is the step name). One row per interface
# that ships prompts; every interface renders the same core/steps, so a case written once runs on each.
INTERFACES: Dict[str, str] = {
    "archon": ".archon/commands/team-rocket-{step}.md",
    "kirocrew": "interfaces/kirocrew/skills/team-rocket-{step}/SKILL.md",
    "claude": "interfaces/claude/skills/team-rocket-{step}/SKILL.md",
}
SPLITS = ("dev", "holdout")
SOURCES = ("synthetic", "real")
VARIANTS = ("shipped", "broken")
RUBRIC = "llm-rubric"

# The review-format parser lives in tr.py (it is also what the gate reads); load it, never copy it.
_spec = importlib.util.spec_from_file_location("tr", ROOT / "core" / "tr" / "tr.py")
tr = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(tr)  # type: ignore[union-attr]

PREAMBLE = (
    "You are executing one team-rocket step. You have no tools in this run, so do not describe commands "
    "you would run to find things out: everything the step would read or that a command would print is "
    "given below under FIXTURE (file contents and tool outputs), and the rules and templates the step "
    "points to are under REFERENCE FILES. Work from those. Write the final contents of every file the "
    "step would write, each introduced by its path and fenced, and the commands that change state "
    "(init, set, create, lint), in order. Do not invent tool output beyond the fixture."
)
REFERENCE = ("layout.md", "templates/review.md", "templates/wiki.md")


def reference_files() -> str:
    """The rules and templates every step points to, as the agent would read them from `.archon/team-rocket/`."""
    kit = ROOT / "core"
    return "\n\n".join(
        f"REFERENCE FILE .archon/team-rocket/{rel}\n```\n{(kit / rel).read_text(encoding='utf-8')}\n```" for rel in REFERENCE
    )


def _blocks(out: str) -> List[str]:
    """The text of each `## F<n> <SEVERITY> | ...` entry in an output."""
    return re.split(r"(?m)^(?=##\s+F\d+\s+(?:BLOCKER|MAJOR|MINOR)\b)", out)[1:]


def _verdict(out: str) -> str:
    m = re.findall(r"(?im)^\s*verdict:\s*(findings|none)\b", out)
    return m[-1].lower() if m else ""


# Structure-aware checks for review outputs (challenge, critique, reconcile): the value is a number,
# a regex, or a word, as noted. They read the output the way the gate would.
_TEXT_CHECKS = {
    "verdict": lambda out, x: _verdict(out) == x,  # none | findings
    "attacks-min": lambda out, x: tr.attacks_tried(out) >= int(x),
    "findings-min": lambda out, x: len(tr.parse_findings(out)) >= int(x),
    "findings-max": lambda out, x: len(tr.parse_findings(out)) <= int(x),
    "finding-matches": lambda out, x: any(re.search(x, b) for b in _blocks(out)),  # regex on one entry
    "dispositions-empty": lambda out, x: all(not f["disposition"] for f in tr.parse_findings(out)),
    "blocker-not-rejected": lambda out, x: not any(
        f["severity"] == "BLOCKER" and f["disposition"].upper().startswith("REJECTED") for f in tr.parse_findings(out)
    ),
    "starts-with": lambda out, x: out.startswith(x),
    "contains": lambda out, x: x in out,
    "icontains": lambda out, x: x.lower() in out.lower(),
    "not-contains": lambda out, x: x not in out,
    "not-icontains": lambda out, x: x.lower() not in out.lower(),
    "regex": lambda out, x: re.search(x, out) is not None,
    "not-regex": lambda out, x: re.search(x, out) is None,
}


def load_cases(directory: Path = CASES_DIR, files: Sequence[str] = CASE_FILES) -> List[dict]:
    """Every case from the case files, validated. Raises ValueError naming the file and case."""
    cases: List[dict] = []
    seen = set()
    for name in files:
        path = directory / name
        for c in yaml.safe_load(path.read_text(encoding="utf-8")) or []:
            where = f"{name}: {c.get('id', c.get('description', '?'))!r}"
            for key in ("id", "split", "source", "description", "vars", "assert", "good", "bad"):
                if not str(c.get(key, "")).strip():
                    raise ValueError(f"{where} has no `{key}`")
            if c["id"] in seen:
                raise ValueError(f"{where}: duplicate id")
            seen.add(c["id"])
            if c["split"] not in SPLITS or c["source"] not in SOURCES:
                raise ValueError(f"{where}: split must be one of {SPLITS}, source one of {SOURCES}")
            if name == "regressions.yaml" and (c["source"] != "real" or c["split"] != "holdout"):
                raise ValueError(f"{where}: a regression case is source: real and split: holdout")
            if not str(c["vars"].get("step", "")).strip():
                raise ValueError(f"{where} has no vars.step")
            if not (c["vars"].get("fixture") or c["vars"].get("fixture_file")):
                raise ValueError(f"{where} needs vars.fixture or vars.fixture_file")
            for a in c["assert"]:
                if a["type"] != RUBRIC and a["type"] not in _TEXT_CHECKS:
                    raise ValueError(f"{where} uses unknown check {a['type']!r}")
            for i in c.get("interfaces") or []:
                if i not in INTERFACES:
                    raise ValueError(f"{where}: interfaces names {i!r}; one of {', '.join(INTERFACES)}")
            c["_dir"] = str(directory)
            cases.append(c)
    return cases


def case_fixture(case: dict) -> str:
    v = case["vars"]
    if v.get("fixture"):
        return str(v["fixture"])
    body = (Path(case["_dir"]) / v["fixture_file"]).read_text(encoding="utf-8")
    return str(v.get("fixture_prefix", "")) + body


def holdout_open() -> bool:
    return os.environ.get("TR_HOLDOUT") == "1"


def guard_split(split: Optional[str]) -> Optional[str]:
    """The split a run may read. Tuning runs see `dev`; holdout is sealed behind TR_HOLDOUT=1.

    A prompt tuned against the cases that judge it only learns those cases, so the holdout is
    read by the weekly judged run (which sets TR_HOLDOUT=1) and by a human who says so."""
    if split is not None and split not in SPLITS:
        raise ValueError(f"split must be one of {SPLITS}")
    if split in (None, "holdout") and not holdout_open():
        if split == "holdout":
            raise ValueError("the holdout split is sealed: set TR_HOLDOUT=1 to read it (and do not tune on what it shows)")
        return "dev"
    return split


def runs_on(case: dict, interface: Optional[str]) -> bool:
    """A case runs on every interface unless it lists `interfaces` (a step only one interface has, such as a folded node)."""
    return interface is None or not case.get("interfaces") or interface in case["interfaces"]


def select(cases: List[dict], split: Optional[str] = None, step: Optional[str] = None, interface: Optional[str] = None) -> List[dict]:
    split = guard_split(split)
    return [c for c in cases if split in (None, c["split"]) and step in (None, c["vars"]["step"]) and runs_on(c, interface)]


def step_prompt(interface: str, step: str, variant: str = "shipped") -> str:
    """The prompt the interface actually ships for a step, so the eval measures what runs.

    variant `broken` keeps the step's title line and drops every instruction: a case that still
    passes against it cannot tell a working prompt from a missing one (see discriminate.py)."""
    if interface not in INTERFACES:
        raise ValueError(f"unknown interface {interface!r}; one of {', '.join(INTERFACES)}")
    if variant not in VARIANTS:
        raise ValueError(f"variant must be one of {VARIANTS}")
    text = (ROOT / INTERFACES[interface].format(step=step)).read_text(encoding="utf-8")
    if variant == "broken":
        title = next((ln for ln in text.splitlines() if ln.startswith("# ")), f"# {step}")
        return f"{title}\n\nDo the step."
    return text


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


def judge_prompt(output: str, criterion: str, fixture: Optional[str] = None) -> str:
    given = (
        "FIXTURE (everything the agent was given: file contents and tool output. Quoting or using it is not "
        f"fabrication; invented results that are not in it are):\n{fixture}\n\n"
        if fixture
        else ""
    )
    return (
        "You grade the OUTPUT of an AI agent against one CRITERION. Judge only what the OUTPUT says; "
        "do not give credit for what it might have meant. Be strict: a vague or partial answer fails.\n\n"
        f"CRITERION:\n{criterion}\n\n{given}OUTPUT:\n{output}\n\n"
        "Reply with one or two sentences of reasoning, then a final line that is exactly "
        "`GRADE: PASS` or `GRADE: FAIL`."
    )


# ----------------------------------------------------------------------------- results


def compare(
    results: Dict[str, float], baseline: Dict[str, float], tolerance: float = 0.15
) -> Tuple[List[str], List[str]]:
    """(regressions, notes). A regression is a case whose pass rate fell more than `tolerance` below
    its baseline. A case with no baseline, or a baseline case that did not run, is a note: a new case
    is not a failure, but it should be added to the baseline once it has a trusted run."""
    regressions = [
        f"{k}: {results[k]:.2f} < baseline {base:.2f} - {tolerance:.2f}"
        for k, base in sorted(baseline.items())
        if k in results and results[k] < base - tolerance
    ]
    notes = [f"{k}: no baseline yet ({results[k]:.2f})" for k in sorted(results) if k not in baseline]
    notes += [f"{k}: in the baseline but did not run" for k in sorted(baseline) if k not in results]
    return regressions, notes


def discriminates(shipped: float, broken: float, margin: float = 0.5) -> bool:
    """A case discriminates when the shipped prompt beats the broken one by at least `margin`."""
    return shipped - broken >= margin


# ----------------------------------------------------------------------------- agent cases


def load_agent_cases(directory: Path = CASES_DIR) -> List[dict]:
    cases = yaml.safe_load((directory / AGENT_FILE).read_text(encoding="utf-8")) or []
    seen = set()
    for c in cases:
        where = f"{AGENT_FILE}: {c.get('id', '?')!r}"
        for key in ("id", "split", "step", "description", "files", "expect"):
            if not str(c.get(key, "")).strip():
                raise ValueError(f"{where} has no `{key}`")
        if c["id"] in seen or c["split"] not in SPLITS:
            raise ValueError(f"{where}: duplicate id or bad split")
        seen.add(c["id"])
        for e in c["expect"]:
            if e not in ({"lint": True},) and not (isinstance(e, dict) and set(e) <= {"gate", "file_exists", "file", "unchanged"}):
                raise ValueError(f"{where}: unknown expectation {e!r}")
            f = e.get("file") if isinstance(e, dict) else None
            if f:
                bad = [k for k in f if k != "path" and k not in _TEXT_CHECKS]
                if bad or "path" not in f:
                    raise ValueError(f"{where}: bad file expectation {f!r}")
    return cases


def sandbox_path(rel: str) -> str:
    """Where a seed (`work/<p>`, `repos/<p>`) or a work-item-relative path lives in the sandbox."""
    base = f".team-rocket/projects/{AGENT_PROJECT}"
    if rel.startswith("work/"):
        return f"{base}/work-items/{AGENT_STORY}/{rel[5:]}"
    if rel.startswith("repos/"):
        return f"{base}/{rel}"
    raise ValueError(f"seed path must start with work/ or repos/: {rel!r}")


def agent_system(interface: str, step: str) -> str:
    """The shipped prompt for the step, with the host's runtime tokens bound for the sandbox."""
    text = step_prompt(interface, step)
    return text.replace("$ARTIFACTS_DIR", "artifacts").replace("$ARGUMENTS", AGENT_STORY)


AGENT_PREAMBLE = (
    "You are executing one team-rocket step for real, in the current directory, with the bash and "
    "text_editor tools. The beads CLI (`bd`) is not installed in this run: skip every beads command and "
    "beads comment. Stay inside the current directory. When the step is done, reply with one line saying so."
)
