---
description: Write the specification by example, then break it into grapes (vertical slices) that each pin spec rows
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Specification and work breakdown

This node does 2 parts, in order, in this one turn. Finish each part completely, including the files it writes and the
checks it runs, before you start the next. If a part cannot be completed, stop there and say which part and why: do not
start a later one. Each part names its own output files; write every one of them.

---

## Part 1 of 2: specs

# Specs (meowth)

Story id: given in your task (`story=<id>`).

Read `story.md` and `planning/design.md`. Write `specs/spec.md` (frontmatter `kind: spec`, `story`, `status: draft`), following `~/.kiro/crew/skills/team-rocket-rules/templates/spec.md`: a table of behaviours with the columns `# | Kind | Behaviour | Covers | Pinned by test`.

- One row per acceptance criterion and one per failure path in the design. Row ids are `S1`, `S2`, ... and never reused.
- `Kind` is `example`, `boundary`, `failure`, `invariant` or `nonfunctional`. An acceptance criterion that states a limit ("more than 10,000", "at most 3", "exactly 2 decimals") gets a `boundary` row for exactly the limit and one past it. Think of the failure paths first: dependency down, empty and huge input, partial failure, a rerun.
- `Behaviour` is one testable sentence in EARS (`When <trigger>, the <system> shall <response>`) or `Given ... When ... Then ...`. No "fast", "robust", "appropriate", "etc", "properly": the number, the value or the message.
- `Covers` lists the `AC<n>` ids from `story.md` the row proves. Every `AC<n>` is covered by at least one row; a row that covers none is scope creep and must go.
- `Pinned by test` reads `<test name>: <exact values asserted>`: input, expected output, exit code, message. "Is not null" and "is an array" are not behaviours. A thing that must hold for any input (a sum, an ordering, idempotency, round-trip) is an `invariant` row pinned by a property test: `property: for any ...`.
- Never guess. If a row depends on something the story and the wiki do not say, write `[NEEDS CLARIFICATION: <question>]` while drafting, then move it to `planning/questions.md` with its evidence trail. The plan gate refuses a leftover marker.
- The spec is written before any code exists; code and tests implement it together.

Then run `tr gate trace <story-id> --upto specs`. It must print PASS. The plan gate also refuses a row that is not a testable sentence, a vague word, a test with no values, an invariant with no property test, and a limit with no boundary row; if it names a criterion or a row, fix that. Run `tr lint <story-id>`.
---

## Part 2 of 2: grapes

# Grapes (meowth)

Story id: given in your task (`story=<id>`).

Read `planning/design.md`, `planning/scope.md` and `specs/spec.md`. Write `planning/grapes.md` (frontmatter `kind: grapes`, `story`, `status: draft`; see `~/.kiro/crew/skills/team-rocket-rules/templates/grapes.md`). A grape is a task one implement iteration finishes: one logical change, 1 to 3 small commits. Split until everything is a grape. Each grape is a `## G<n> <title>` entry carrying:

- what to do and how, with file pointers; specific enough that the implementer never has to think about design,
- `- Spec: S1, S2`: the spec rows it pins. Every spec row is pinned by at least one grape, and every grape pins at least one row,
- the verification setup: env, data, commands that prove it at runtime,
- the gates to run before done.

Order grapes by dependency, following the increments in `planning/scope.md`. List any answer from `planning/questions.md` that a grape depends on beside that grape.

Then run `tr gate plan <story-id>`. It runs every machine check on the plan: frontmatter, both reviews' dispositions, and the trace from acceptance criteria through spec rows to grapes. It must print PASS; fix what it names and run it again.

**Do not create beads tasks. Do not assume answers.** The planning workflow ends here: tell the human where `planning/questions.md` and `planning/grapes.md` are, that they answer the questions there, and approve with `tr approve <story-id>`. Approving is the human's act; nothing is built before it.