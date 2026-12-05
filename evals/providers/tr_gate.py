"""Run a work-item scenario through tr.py's CLI and report the gate outcome.

Not a model: this is the access path to team-rocket's deterministic gates, so the
same shared cases can later be pointed at each interface's own copy of tr.py.

Every scenario starts from a complete, valid plan (BASE) so a case only states what
it breaks. vars: `gate` (CLI words after `gate`, e.g. "review challenge"), `files`
(path in the work item -> full file text, overriding BASE), `questions` / `grapes`
(bodies for planning/questions.md and planning/grapes.md), `approve` (approve first),
`files_after` (overwrite files after approving).
"""
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
STORY = "S-1"

ATTACKS = "".join("- attack %d: checked it, found nothing\n" % i for i in range(5))


def doc(kind, body, extra=""):
    return "---\nkind: %s\nstory: %s\nstatus: final\n%s---\n\n%s" % (kind, STORY, extra, body)


BASE = {
    "story.md": (
        "---\nid: S-1\ntitle: t\nproject: acme\nstatus: planning\nbeads_epic: e-1\n---\n\n"
        "# t\n\n## WHY\n\nbecause\n\n## WHAT\n\n- AC1: exports are CSV\n- AC2: a 10001-row export is refused\n"
    ),
    "planning/questions.md": doc("questions", "(No questions yet.)\n"),
    "planning/grapes.md": doc("grapes", "## G1 writer\n- Spec: S1\n## G2 limit\n- Spec: S2\n"),
    "planning/challenge.md": doc("challenge", "## Attacks tried\n\n" + ATTACKS, "verdict: none\n"),
    "planning/critique.md": doc("critique", "## Attacks tried\n\n" + ATTACKS, "verdict: none\n"),
    "specs/spec.md": doc(
        "spec",
        "| # | Behaviour | Covers | Pinned by test |\n|---|---|---|---|\n"
        "| S1 | csv out | AC1 | test_csv |\n| S2 | refuse 10001 rows | AC2 | test_refuse |\n",
    ),
}


def _tr(tr_py, root, *args):
    return subprocess.run(
        [sys.executable, str(tr_py), "--root", str(root), "--project", "acme", *args],
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=60,
        check=False,
    )


def _write(d, rel, text):
    p = d / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")


def call_api(prompt, options, context):
    v = context["vars"]
    tr_py = (HERE / (options.get("config") or {}).get("tr_py", "../../core/tr/tr.py")).resolve()
    files = dict(BASE)
    if "questions" in v:
        files["planning/questions.md"] = doc("questions", v["questions"])
    if "grapes" in v:
        files["planning/grapes.md"] = doc("grapes", v["grapes"])
    files.update(v.get("files") or {})
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        _tr(tr_py, root, "init", STORY)
        d = root / "acme" / "work-items" / STORY
        for rel, text in files.items():
            _write(d, rel, text)
        if v.get("approve"):
            done = _tr(tr_py, root, "approve", STORY, "--by", "eval")
            if done.returncode != 0:
                return {"output": done.stderr.strip()}
        for rel, text in (v.get("files_after") or {}).items():
            _write(d, rel, text)
        if v.get("grapes_after"):
            _write(d, "planning/grapes.md", doc("grapes", v["grapes_after"]))
        if v.get("questions_after"):
            _write(d, "planning/questions.md", doc("questions", v["questions_after"]))
        words = v["gate"].split()  # `review challenge`: the story id goes after the gate name
        got = _tr(tr_py, root, "gate", words[0], STORY, *words[1:])
    return {"output": (got.stdout.strip() or got.stderr.strip())}
