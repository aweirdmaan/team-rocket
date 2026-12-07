---
description: Answer the three amigos' findings and fix the plan
argument-hint: (reads the story from the run)
---

# Amigos: answer (meowth)

{{STORY_ID_RULE}}

Read `planning/amigo-product.md`, `planning/amigo-dev.md` and `planning/amigo-test.md`. Answer every finding by filling its `Disposition:` line, and nothing else in those files:

- `ACCEPTED: <what changed and where>`: change the plan first (design, specs, grapes, scope), then say where. A new or stronger spec row needs its grape; a split grape needs its spec links. Never weaken a spec row to make a finding go away.
- `REJECTED: <evidence it is wrong>`: only with evidence you ran or opened. A BLOCKER cannot be rejected.
- `ESCALATED: Q<n>`: add the question to `planning/questions.md` with its evidence trail; the human answers it before approval.

When two amigos name the same root cause, fix it once and point both dispositions at it. Then run `{{TR}} gate trace <story-id>` and `{{TR}} lint <story-id>`; fix what they name. The workflow's plan gate re-checks every review and the trace.
