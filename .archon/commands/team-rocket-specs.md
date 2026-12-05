---
description: Write the behaviours and test cases the code will pin
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Specs (meowth)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).

Read `story.md` and `planning/design.md`. Write `specs/spec.md` (frontmatter `kind: spec`, `story`, `status: draft`), following `.archon/team-rocket/templates/spec.md`: a table of behaviours with the columns `# | Behaviour | Covers | Pinned by test`.

- One row per acceptance criterion and one per failure path in the design. Row ids are `S1`, `S2`, ... and never reused.
- `Covers` lists the `AC<n>` ids from `story.md` the row proves. Every `AC<n>` is covered by at least one row; a row that covers none is scope creep and must go.
- `Pinned by test` names the test and the exact values it asserts: input, expected output, exit code, message. "Is not null" and "is an array" are not behaviours.
- The spec is written before any code exists; code and tests implement it together.

Then run `python3 .archon/team-rocket/tr.py gate trace <story-id> --upto specs`. It must print PASS; if it names a criterion or a row, fix that. Run `python3 .archon/team-rocket/tr.py lint <story-id>`.
