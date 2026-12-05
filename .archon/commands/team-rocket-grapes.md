---
description: Split the design into grape-sized tasks
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Grapes (meowth)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).

Read `planning/design.md`, `planning/scope.md` and `specs/spec.md`. Write `planning/grapes.md` (frontmatter `kind: grapes`, `story`, `status: draft`; see `.archon/team-rocket/templates/grapes.md`). A grape is a task one implement iteration finishes: one logical change, 1 to 3 small commits. Split until everything is a grape. Each grape is a `## G<n> <title>` entry carrying:

- what to do and how, with file pointers; specific enough that the implementer never has to think about design,
- `- Spec: S1, S2`: the spec rows it pins. Every spec row is pinned by at least one grape, and every grape pins at least one row,
- the verification setup: env, data, commands that prove it at runtime,
- the gates to run before done.

Order grapes by dependency, following the increments in `planning/scope.md`. List any answer from `planning/questions.md` that a grape depends on beside that grape.

Then run `python3 .archon/team-rocket/tr.py gate plan <story-id>`. It runs every machine check on the plan: frontmatter, both reviews' dispositions, and the trace from acceptance criteria through spec rows to grapes. It must print PASS; fix what it names and run it again.

**Do not create beads tasks. Do not assume answers.** The planning workflow ends here: tell the human where `planning/questions.md` and `planning/grapes.md` are, that they answer the questions there, and approve with `python3 .archon/team-rocket/tr.py approve <story-id>`. Approving is the human's act; nothing is built before it.
