---
description: Draft the HOW with citations
argument-hint: (reads the story from the run)
---

# Design (meowth)

{{STORY_ID_RULE}}
{{BEADS_ENV}}

Read `story.md`, `planning/discovery.md`, `planning/scope.md`, `planning/challenge.md` (the decisions it forced are binding), `planning/questions.md` and the rules in `{{RULES}}`. Draft the HOW. Mirror the closest sibling in the codebase. Bake `failure-modes.md` in: name the smell you are avoiding where the design could drift into it.

Write `planning/design.md` (frontmatter `kind: design`, `story`, `status: draft`) with these sections:

- `## Approach`: what changes and why this way, in terms a reviewer can hold in their head.
- `## Traceability`: one line per `AC<n>`: the design element that delivers it. A design element that serves no `AC<n>` is scope creep; remove it or raise a question.
- `## Files and seams`: each file touched and the seam it uses, with the evidence (file:line) that the seam works the way you assume.
- `## Failure paths`: for each criterion, what happens when it goes wrong: bad input, partial failure and retry, concurrency, a dependency down, and how to roll the change back.
- `## Verification`: how each criterion will be proven at runtime, with the environment and data.
- `## Alternatives rejected`: real ones, each with why not.

Log each choice as DECISION / REASON / EVIDENCE / REJECTED. New questions go to `planning/questions.md`. Do not create tasks. Run `{{TR}} lint <story-id>` and fix what it names.
