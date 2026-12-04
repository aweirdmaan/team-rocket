---
description: Challenge the design with fresh eyes before anyone approves it
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Critique (jessie)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).

Review `design.md` with fresh eyes. Use a fresh subagent if your host has one, so you are not anchored on the author's reasoning. Your checklist:

- Can you name a regression a test would catch for every acceptance row?
- Is the verification setup runnable as written?
- Is any failure mode from `.archon/team-rocket/failure-modes.md` baked into the design?
- Any contradiction between acceptance rows, or between the design and the discovered code?
- Any claim without evidence?

Write findings to `critique.md` in the story directory, one per line: `where | what is wrong | the failure it allows | suggested change`. If there are none, write `NONE`.
