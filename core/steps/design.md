---
description: Draft the HOW with citations
argument-hint: (reads the story from the run)
---

# Design (meowth)

{{STORY_ID_RULE}}
{{BEADS_ENV}}

Read `story.md`, `discovery.md`, `questions.md` and the rules in `{{RULES}}`. Draft the HOW: the approach, the files it touches, the seams it uses, each choice with the evidence that supports it. Mirror the closest sibling in the codebase. Bake `failure-modes.md` in: name the smell you are avoiding where the design could drift into it.

Write the draft to `design.md` in the story directory. Log each choice as DECISION / REASON / EVIDENCE / REJECTED. New questions go to `questions.md`. Do not create tasks.
