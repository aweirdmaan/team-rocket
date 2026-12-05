---
description: Challenge the design with fresh eyes before anyone approves it
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Critique (jessie)

Story id: given in your task (`story=<id>`).

Review `design.md` with fresh eyes. Use a fresh subagent if your host has one, so you are not anchored on the author's reasoning. Your checklist:

- Can you name a regression a test would catch for every acceptance row?
- Is the verification setup runnable as written?
- Is any failure mode from `~/.kiro/crew/skills/team-rocket-rules/failure-modes.md` baked into the design?
- Any contradiction between acceptance rows, or between the design and the discovered code?
- Any claim without evidence?

Write findings to `critique.md` in the story directory, one per line: `where | what is wrong | the failure it allows | suggested change`. If there are none, write `NONE`.
