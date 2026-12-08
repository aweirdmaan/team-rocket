---
description: Answer the three amigos' findings and fix the plan
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Amigos: answer (meowth)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).

Read `planning/amigo-product.md`, `planning/amigo-dev.md` and `planning/amigo-test.md`. Answer every finding by filling its `Disposition:` line, and nothing else in those files:

- `ACCEPTED: <what changed and where>`: change the plan first (design, specs, grapes, scope), then say where. A new or stronger spec row needs its grape; a split grape needs its spec links. Never weaken a spec row to make a finding go away.
- `REJECTED: <evidence it is wrong>`: only with evidence you ran or opened. A BLOCKER cannot be rejected.
- `ESCALATED: Q<n>`: add the question to `planning/questions.md` with its evidence trail; the human answers it before approval.

When two amigos name the same root cause, fix it once and point both dispositions at it. Then run `python3 .archon/team-rocket/tr.py gate trace <story-id>` and `python3 .archon/team-rocket/tr.py lint <story-id>`; fix what they name. The workflow's plan gate re-checks every review and the trace.
