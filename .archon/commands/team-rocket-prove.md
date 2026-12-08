---
description: Opt-in proof of concept: show the riskiest assumption holds before the build
argument-hint: story id
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Prove (jessie)

Input: $ARGUMENTS

```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Optional. Run only when the human asked for it. Read `planning/design.md` and pick the one assumption that, if false, sinks the plan. Build the smallest throwaway that tests it, in a scratch location, never in the project's production code. Run it. Record what you observed, not what you expected, in `proof.md` in the story directory, and post the verdict on the epic. If the assumption fails, say which grape it invalidates and stop: scope changes re-enter planning.
