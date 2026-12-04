---
description: Address verification findings
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Fix (james)

Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read `<runs>/<story-id>/findings.md`. If it says NONE, reply "nothing to fix" and stop.

Otherwise, for each finding: fix it, or state in a beads comment why it should not be fixed. Same commit rules as implementation (one logical change, story id in the message). Re-run the gates after the last fix. List what you changed per finding.
