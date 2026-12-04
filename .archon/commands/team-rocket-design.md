---
description: Draft the HOW with citations
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Design (meowth)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).
```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Read `story.md`, `discovery.md`, `questions.md` and the rules in `.archon/team-rocket`. Draft the HOW: the approach, the files it touches, the seams it uses, each choice with the evidence that supports it. Mirror the closest sibling in the codebase. Bake `failure-modes.md` in: name the smell you are avoiding where the design could drift into it.

Write the draft to `design.md` in the story directory. Log each choice as DECISION / REASON / EVIDENCE / REJECTED. New questions go to `questions.md`. Do not create tasks.
