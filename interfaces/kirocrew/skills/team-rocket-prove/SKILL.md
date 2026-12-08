---
description: Opt-in proof of concept: show the riskiest assumption holds before the build
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Prove (jessie)

Input: the task you were given

Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Optional. Run only when the human asked for it. Read `planning/design.md` and pick the one assumption that, if false, sinks the plan. Build the smallest throwaway that tests it, in a scratch location, never in the project's production code. Run it. Record what you observed, not what you expected, in `proof.md` in the story directory, and post the verdict on the epic. If the assumption fails, say which grape it invalidates and stop: scope changes re-enter planning.
