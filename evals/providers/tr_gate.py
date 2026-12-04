"""Run a story scenario through tr.py's CLI and report the gate outcome.

Not a model: this is the access path to team-rocket's deterministic gates, so the
same shared cases can later be pointed at each interface's own copy of tr.py.
"""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent


def _tr(tr_py, root, *args):
    return subprocess.run(
        [sys.executable, str(tr_py), "--root", str(root), *args],
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=60,
        check=False,
    )


def call_api(prompt, options, context):
    v = context["vars"]
    tr_py = (HERE / (options.get("config") or {}).get("tr_py", "../../core/tr/tr.py")).resolve()
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        _tr(tr_py, root, "init", "S-1")
        d = root / "S-1"
        (d / "questions.md").write_text(v.get("questions", "(No questions yet.)\n"), encoding="utf-8")
        (d / "grapes.md").write_text(v.get("grapes", ""), encoding="utf-8")
        if v.get("approve"):
            done = _tr(tr_py, root, "approve", "S-1", "--by", "eval")
            if done.returncode != 0:
                return {"output": done.stderr.strip()}
        if v.get("grapes_after"):
            (d / "grapes.md").write_text(v["grapes_after"], encoding="utf-8")
        if v.get("questions_after"):
            (d / "questions.md").write_text(v["questions_after"], encoding="utf-8")
        got = _tr(tr_py, root, "gate", v["gate"], "S-1")
    return {"output": (got.stdout.strip() or got.stderr.strip())}
