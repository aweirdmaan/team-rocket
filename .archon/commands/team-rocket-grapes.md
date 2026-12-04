---
description: Split the design into grape-sized tasks
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Grapes (meowth)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).

Read `design.md` and `spec.md`. Write `grapes.md` in the story directory. A grape is a task one implement iteration finishes: one logical change, 1 to 3 small commits. Split until everything is a grape. Each grape carries:

- what to do and how, with file pointers; specific enough that the implementer never has to think about design,
- the behaviours and test cases it pins (rows from `spec.md`),
- the verification setup: env, data, commands that prove it at runtime,
- the gates to run before done.

Order grapes by dependency. List any answer from `questions.md` that a grape depends on beside that grape.

**Do not create beads tasks. Do not assume answers.** The planning workflow ends here: tell the human where `questions.md` and `grapes.md` are, that they answer the questions there, and approve with `python3 .archon/team-rocket/tr.py approve <story-id>`. Approving is the human's act; nothing is built before it.
