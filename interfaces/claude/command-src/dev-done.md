---
description: Check nothing is owed before a story is declared dev done
argument-hint: story id
---

Run `team-rocket-dev-done` (meowth, a fresh subagent, `story=$ARGUMENTS`). Report the gate's output verbatim; never close, reopen or edit anything to make it pass. Only if `.team-rocket/runs/$ARGUMENTS/dev-done-verdict` starts with `PASS`, run `{{TR}} set $ARGUMENTS status done` (it re-runs the gate itself).
