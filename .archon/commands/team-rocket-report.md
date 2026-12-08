---
description: Write the run report: what was asked, built, proved, and left open
argument-hint: story id
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Report (meowth)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).
```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Write `report.md` in the story directory from what happened, not from the plan: the WHY and WHAT, the grapes closed with their evidence, findings (`planning/verify.md`) and how each was resolved, blocked work and why, PR links, and anything still owed. Facts only. Post the same to the epic.
