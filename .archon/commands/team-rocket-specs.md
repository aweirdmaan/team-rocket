---
description: Write the behaviours and test cases the code will pin
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Specs (meowth)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).

Read `story.md` and `design.md`. Write `spec.md` in the story directory: a table of behaviours, one row per acceptance criterion and per failure path, each with the test that pins it. Exact values, not "is not null". The spec is written before any code exists; code and tests implement it together.
