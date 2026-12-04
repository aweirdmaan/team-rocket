---
description: Address verification findings
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Fix (james)

```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Read `$ARTIFACTS_DIR/findings.md`. If it says NONE, reply "nothing to fix" and stop.

Otherwise, for each finding: fix it, or state in a beads comment why it should not be fixed. Same commit rules as implementation (one logical change, story id in the message). Re-run the gates after the last fix. List what you changed per finding.
