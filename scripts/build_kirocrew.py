#!/usr/bin/env python3
"""Generate the KiroCrew app's skills, agents and bundled backend files.

  build_kirocrew.py          write interfaces/kirocrew/{skills,agents,backend/tr.py,backend/pipeline.json}
  build_kirocrew.py --check  exit 1 if any of them drifted from core/

Edit core/ or the hand-written parts of interfaces/kirocrew/, never the generated ones.
"""
from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path
from typing import Dict

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "core"))
from render import render  # noqa: E402

APP = ROOT / "interfaces" / "kirocrew"
GENERATED = ("skills", "agents")
HEADER = "<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->\n"

CONVENTIONS = """

Conventions in this app (the skills you follow use these names):
- `tr` means: `python3 {APP_ROOT}/backend/tr.py --root {APP_DATA}/projects --project default`
- A work item is `{APP_DATA}/projects/default/work-items/<story-id>/` (`tr path <story-id> story` prints it); the layout is in `~/.kiro/crew/skills/team-rocket-rules/layout.md`.
- Beads: run `export BEADS_DIR={APP_DATA}/beads` before any `bd` command.
- `<runs>` means `{APP_DATA}/runs`; `<runs>/<story-id>/` holds this story's run notes and verdict files.
- Rules live in `~/.kiro/crew/skills/team-rocket-rules/` (opinions.md, philosophy.md, failure-modes.md).
- Each task names the skill to follow, `team-rocket-<step>`. Follow it exactly.
- Never run `tr approve`. Approval is the human's act on the board.
- The repository for the story is cloned at `{APP_DATA}/projects/default/repos/<story-id>` (`tr path <story-id> repos` is the directory of clones); do all code work there.
- You never run a review of your own work. A reviewer step (challenge, critique, amigo-*, grape-review, verify, confirm) is a different agent's turn, started by the board.
"""


COMPOSE = APP / "compose.json"

FRAME = """
This node does {n} parts, in order, in this one turn. Finish each part completely, including the files it writes and the
checks it runs, before you start the next. If a part cannot be completed, stop there and say which part and why: do not
start a later one. Each part names its own output files; write every one of them.
"""


def compose_spec() -> Dict[str, dict]:
    spec = json.loads(COMPOSE.read_text(encoding="utf-8"))
    return {k: v for k, v in spec.items() if not k.startswith("_")}


def derive_pipeline(core: dict, compose: Dict[str, dict]) -> dict:
    """The core pipeline with each composed group of steps folded into its one node (same position, same agent)."""
    out = json.loads(json.dumps(core))
    fold = {part: node for node, c in compose.items() for part in c["parts"]}
    for node, c in compose.items():
        roles = {core["roles"][p] for p in c["parts"]}
        if len(roles) != 1:
            raise SystemExit(f"compose.json: {node} mixes agents {sorted(roles)}; only one agent's steps can be folded")
        for p in c["parts"]:
            if p in core.get("gates", {}) or p in core.get("reviewers", []):
                raise SystemExit(f"compose.json: {p} has a gate or is a reviewer, so it cannot be folded into {node}")
    def fold_list(steps):
        seen, res = set(), []
        for st in steps:
            n = fold.get(st, st)
            if n not in seen:
                seen.add(n)
                res.append(n)
        return res
    out["plan"], out["build"] = fold_list(core["plan"]), fold_list(core["build"])
    out["folded"] = dict(sorted(fold.items()))  # part -> node: a story stopped at an old step name resumes at its node
    out["roles"] = {fold.get(k, k): v for k, v in core["roles"].items() if k not in fold}
    for node, c in compose.items():
        out["roles"][node] = core["roles"][c["parts"][0]]
    out["verdicts"] = {fold.get(k, k): v for k, v in core.get("verdicts", {}).items()}
    out["loops"] = [fold.get(x, x) for x in core.get("loops", [])]
    g = out.get("graph")
    if g:
        g["depends_on"] = {fold.get(k, k): sorted({fold.get(d, d) for d in v} - {fold.get(k, k)}, key=lambda x: v.index(x) if x in v else 0)
                           for k, v in core["graph"]["depends_on"].items()}
        g["labels"] = {k: v for k, v in core["graph"]["labels"].items() if k not in fold}
        g["labels"].update({node: c["label"] for node, c in compose.items()})
        for st in g["stages"]:
            st["steps"] = fold_list(st["steps"])
    return out


def composed_skill(node: str, c: dict, parts: Dict[str, str]) -> bytes:
    body = [f"\n# {c['label']}\n", FRAME.format(n=len(c["parts"]))]
    for i, p in enumerate(c["parts"], 1):
        body.append(f"\n---\n\n## Part {i} of {len(c['parts'])}: {p}\n\n{parts[p]}")
    return f"---\ndescription: {c['description']}\nalways: false\n---\n{HEADER}{''.join(body)}".encode("utf-8")


def build() -> Dict[str, bytes]:
    files: Dict[str, bytes] = {}
    core = json.loads((ROOT / "core" / "pipeline.json").read_text(encoding="utf-8"))
    compose = compose_spec()
    pipeline = derive_pipeline(core, compose)
    bodies: Dict[str, str] = {}
    for step in sorted((ROOT / "core" / "steps").glob("*.md")):
        text = render(step.read_text(encoding="utf-8"), "kirocrew")
        head, _, body = text.partition("\n---\n")
        meta = head[len("---\n"):]
        desc = next(ln.split(":", 1)[1].strip() for ln in meta.splitlines() if ln.startswith("description:"))
        bodies[step.stem] = body.strip("\n")
        files[f"skills/team-rocket-{step.stem}/SKILL.md"] = (
            f"---\ndescription: {desc}\nalways: false\n---\n{HEADER}{body}"
        ).encode("utf-8")
    for node, c in compose.items():
        files[f"skills/team-rocket-{node}/SKILL.md"] = composed_skill(node, c, bodies)
    rules = ROOT / "core"
    files["skills/team-rocket-rules/SKILL.md"] = (
        "---\ndescription: team-rocket rules: how code gets written, the philosophy, and named failure modes\n"
        "always: false\n---\n" + HEADER +
        "\n# team-rocket rules\n\nRead `layout.md`, `opinions.md`, `philosophy.md` and `failure-modes.md` beside this file; review and spec templates are under `templates/`.\n"
    ).encode("utf-8")
    for name in ("layout.md", "opinions.md", "philosophy.md", "failure-modes.md"):
        files[f"skills/team-rocket-rules/{name}"] = (rules / name).read_bytes()
    for f in sorted((rules / "templates").glob("*.md")):  # steps cite {{RULES}}/templates/<name>.md
        files[f"skills/team-rocket-rules/templates/{f.name}"] = f.read_bytes()
    for role in sorted((ROOT / "core" / "roles").glob("*.md")):
        name = role.stem
        body = role.read_text(encoding="utf-8").strip()
        steps = sorted(s for s, r in pipeline["roles"].items() if r == name)
        agent = {
            "name": name,
            "model": "auto",
            "description": body.splitlines()[0].lstrip("# ").strip(),
            "prompt": body + CONVENTIONS + "\nYour steps: " + ", ".join(steps) + ".\n",
            # Built-in tools too: the steps run `tr` and `bd` and write files. Without them the agent has no shell.
            "tools": ["fs_read", "fs_write", "grep", "glob", "execute_bash", "thinking", "@kirocrew-core"],
            # Pre-approved: the pipeline runs unattended, so a prompt per `tr`/`bd` call would stall every step.
            # The human gate is `tr approve` (never run by an agent) and the board, not these tool prompts.
            "allowedTools": ["fs_read", "fs_write", "grep", "glob", "execute_bash"],
            "includeMcpJson": False,
        }
        files[f"agents/{name}.json"] = (json.dumps(agent, indent=2) + "\n").encode("utf-8")
    files["backend/tr.py"] = (ROOT / "core" / "tr" / "tr.py").read_bytes()
    files["backend/pipeline.json"] = (json.dumps(pipeline, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
    for f in sorted((ROOT / "core" / "templates").glob("*.md")):
        files[f"backend/templates/{f.name}"] = f.read_bytes()
    return files


def current() -> Dict[str, bytes]:
    out: Dict[str, bytes] = {}
    for sub in ("skills", "agents", "backend/templates"):
        for p in sorted((APP / sub).rglob("*")):
            if p.is_file():
                out[str(p.relative_to(APP))] = p.read_bytes()
    for name in ("tr.py", "pipeline.json"):
        if (APP / "backend" / name).is_file():
            out[f"backend/{name}"] = (APP / "backend" / name).read_bytes()
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    check = ap.parse_args().check
    want = build()
    if check:
        have = current()
        bad = sorted((set(want) ^ set(have)) | {k for k in want if k in have and want[k] != have[k]})
        for k in bad:
            print(f"drift: interfaces/kirocrew/{k}", file=sys.stderr)
        return 1 if bad else 0
    for sub in ("skills", "agents", "backend/templates"):
        shutil.rmtree(APP / sub, ignore_errors=True)
    for rel, data in want.items():
        p = APP / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data)
    print(f"wrote {len(want)} files to interfaces/kirocrew/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
