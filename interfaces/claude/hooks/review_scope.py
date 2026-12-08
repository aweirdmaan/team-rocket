#!/usr/bin/env python3
"""Did a reviewer change anything it must not?

A reviewer (jessie) may write only under a work item's `planning/` directory, plus the run notes under
`.team-rocket/runs/` and beads' own export. She runs with Bash and edit rights so she can run the gates
and try mutations, so the lead checks afterwards, from git, what she touched:

  review_scope.py snapshot <file>   record every changed or untracked file and its content hash
  review_scope.py check <file>      exit 1 naming each file that differs since the snapshot and is not allowed

This is a check the lead runs, not a harness permission: Claude Code cannot scope one subagent's writes.
A reviewer that edits code is refused after the fact; a lead that skips the check is not caught.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path
from typing import Dict, List

ALLOWED_PREFIXES = (".team-rocket/runs/", ".beads/")


def allowed(path: str) -> bool:
    return path.startswith(ALLOWED_PREFIXES) or path.startswith("planning/") or "/planning/" in path


def state(repo: str = ".") -> Dict[str, str]:
    """path -> hash of its content (or `gone`), for every file git reports as changed or untracked."""
    out = subprocess.run(
        ["git", "status", "--porcelain", "-z", "--untracked-files=all"], cwd=repo, capture_output=True, check=True
    ).stdout.decode("utf-8", "replace")
    entries = out.split("\0")
    paths: List[str] = []
    i = 0
    while i < len(entries):
        e = entries[i]
        i += 1
        if len(e) < 4:
            continue
        paths.append(e[3:])
        if e[0] in "RC":  # a rename lists its origin as the next entry
            i += 1
    result: Dict[str, str] = {}
    for p in paths:
        f = Path(repo) / p
        result[p] = hashlib.sha1(f.read_bytes()).hexdigest() if f.is_file() else "gone"
    return result


def violations(before: Dict[str, str], after: Dict[str, str]) -> List[str]:
    return sorted(p for p in set(before) | set(after) if before.get(p) != after.get(p) and not allowed(p))


def main(argv: List[str]) -> int:
    if len(argv) != 3 or argv[1] not in ("snapshot", "check"):
        print("usage: review_scope.py snapshot|check <file>", file=sys.stderr)
        return 2
    target = Path(argv[2])
    if argv[1] == "snapshot":
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(state(), sort_keys=True), encoding="utf-8")
        return 0
    before = json.loads(target.read_text(encoding="utf-8"))
    bad = violations(before, state())
    if bad:
        print("the reviewer changed files outside planning/ (a reviewer never edits code):", file=sys.stderr)
        print("\n".join(bad), file=sys.stderr)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
