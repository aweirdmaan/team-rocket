---
description: Write the behaviours and test cases the code will pin
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Specs (meowth)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).

Read `story.md` and `planning/design.md`. Write `specs/spec.md` (frontmatter `kind: spec`, `story`, `status: draft`), following `.archon/team-rocket/templates/spec.md`: a table of behaviours with the columns `# | Kind | Behaviour | Covers | Pinned by test`.

- One row per acceptance criterion and one per failure path in the design. Row ids are `S1`, `S2`, ... and never reused.
- `Kind` is `example`, `boundary`, `failure`, `invariant` or `nonfunctional`. An acceptance criterion that states a limit ("more than 10,000", "at most 3", "exactly 2 decimals") gets a `boundary` row for exactly the limit and one past it. Think of the failure paths first: dependency down, empty and huge input, partial failure, a rerun.
- `Behaviour` is one testable sentence in EARS (`When <trigger>, the <system> shall <response>`) or `Given ... When ... Then ...`. No "fast", "robust", "appropriate", "etc", "properly": the number, the value or the message.
- `Covers` lists the `AC<n>` ids from `story.md` the row proves. Every `AC<n>` is covered by at least one row; a row that covers none is scope creep and must go.
- `Pinned by test` reads `<test name>: <exact values asserted>`: input, expected output, exit code, message. "Is not null" and "is an array" are not behaviours. A thing that must hold for any input (a sum, an ordering, idempotency, round-trip) is an `invariant` row pinned by a property test: `property: for any ...`.
- Never guess. If a row depends on something the story and the wiki do not say, write `[NEEDS CLARIFICATION: <question>]` while drafting, then move it to `planning/questions.md` with its evidence trail. The plan gate refuses a leftover marker.
- The spec is written before any code exists; code and tests implement it together.

Then run `python3 .archon/team-rocket/tr.py gate trace <story-id> --upto specs`. It must print PASS. The plan gate also refuses a row that is not a testable sentence, a vague word, a test with no values, an invariant with no property test, and a limit with no boundary row; if it names a criterion or a row, fix that. Run `python3 .archon/team-rocket/tr.py lint <story-id>`.
