---
kind: spec
story: {{STORY}}
status: draft
---

# Spec for {{STORY}}

Behaviours and test cases the code and tests implement together. One row per acceptance
criterion and per failure path. `Covers` lists the `AC<n>` ids from story.md the row proves;
a row that covers none is scope creep.

- `Kind`: `example` (the normal case), `boundary` (exactly the limit, and one past it), `failure`
  (dependency down, bad input, partial failure, rerun), `invariant` (always true for any input),
  `nonfunctional` (a measured limit: latency, size, memory).
- `Behaviour`: one testable sentence. EARS: `The <system> shall <response>`, or `When <trigger>, the
  <system> shall <response>`, or `While <state>, ...`, `If <bad condition>, then ...`. Or `Given <state>
  When <action> Then <outcome>`. No "fast", "robust", "appropriate", "etc": give the number or the message.
- `Pinned by test`: `<test name>: <exact values asserted>`. An invariant says `property: for any ...`
  and names a property-based test over generated inputs.
- Anything you would have to guess is a question in `planning/questions.md`, never a guess in a row.

| # | Kind | Behaviour | Covers | Pinned by test |
|---|---|---|---|---|
