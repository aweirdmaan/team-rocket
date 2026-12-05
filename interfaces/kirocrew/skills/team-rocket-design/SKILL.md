---
description: Draft the HOW with citations
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Design (meowth)

Story id: given in your task (`story=<id>`).
Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read `story.md`, `discovery.md`, `questions.md` and the rules in `~/.kiro/crew/skills/team-rocket-rules`. Draft the HOW: the approach, the files it touches, the seams it uses, each choice with the evidence that supports it. Mirror the closest sibling in the codebase. Bake `failure-modes.md` in: name the smell you are avoiding where the design could drift into it.

Write the draft to `design.md` in the story directory. Log each choice as DECISION / REASON / EVIDENCE / REJECTED. New questions go to `questions.md`. Do not create tasks.
