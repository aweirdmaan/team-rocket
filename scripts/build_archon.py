#!/usr/bin/env python3
"""Generate the Archon interface (.archon/) from core/ + interfaces/archon/.

  build_archon.py          write .archon/
  build_archon.py --check  exit 1 if .archon/ differs from what would be written

.archon/ is generated and committed: Archon discovers it from the repo root and
users install by copying it. Edit core/ or interfaces/archon/, never .archon/.
"""
from __future__ import annotations

import argparse
import shutil
import sys
from pathlib import Path
from typing import Dict

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "core"))
from render import render  # noqa: E402

OUT = ROOT / ".archon"
HEADER = "<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->\n"


def build() -> Dict[str, bytes]:
    files: Dict[str, bytes] = {}
    for step in sorted((ROOT / "core" / "steps").glob("*.md")):
        text = render(step.read_text(encoding="utf-8"), "archon")
        head, _, body = text.partition("\n---\n")  # frontmatter first, then the generated marker
        files[f"commands/team-rocket-{step.stem}.md"] = (head + "\n---\n" + HEADER + body).encode()
    for name in ("layout.md", "philosophy.md", "opinions.md", "failure-modes.md", "beads-dir.example"):
        files[f"team-rocket/{name}"] = (ROOT / "core" / name).read_bytes()
    for sub in ("roles", "templates"):
        for f in sorted((ROOT / "core" / sub).glob("*.md")):
            files[f"team-rocket/{sub}/{f.name}"] = f.read_bytes()
    files["team-rocket/tr.py"] = (ROOT / "core" / "tr" / "tr.py").read_bytes()
    for f in sorted((ROOT / "interfaces" / "archon" / "workflows").glob("*.yaml")):
        files[f"workflows/{f.name}"] = f.read_bytes()
    files["team-rocket/grape-review.sh"] = (ROOT / "interfaces" / "archon" / "grape-review.sh").read_bytes()
    files["config.yaml"] = (ROOT / "interfaces" / "archon" / "config.yaml").read_bytes()
    return files


def current() -> Dict[str, bytes]:
    skip = {"team-rocket/beads-dir"}  # the user's own local pointer, never generated
    return {
        str(p.relative_to(OUT)): p.read_bytes()
        for p in sorted(OUT.rglob("*"))
        if p.is_file() and str(p.relative_to(OUT)) not in skip
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    want = build()
    if ap.parse_args().check:
        have = current()
        bad = sorted(set(want) ^ set(have) | {k for k in want if k in have and want[k] != have[k]})
        for k in bad:
            print(f"drift: .archon/{k}", file=sys.stderr)
        return 1 if bad else 0
    for sub in ("commands", "workflows"):
        shutil.rmtree(OUT / sub, ignore_errors=True)
    for sub in ("roles", "templates"):
        shutil.rmtree(OUT / "team-rocket" / sub, ignore_errors=True)
    for rel, data in want.items():
        p = OUT / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data)
    (OUT / "team-rocket" / "tr.py").chmod(0o755)
    (OUT / "team-rocket" / "grape-review.sh").chmod(0o755)
    print(f"wrote {len(want)} files to .archon/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
