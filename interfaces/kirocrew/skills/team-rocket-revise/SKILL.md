---
description: Answer the critique; converge before the human sees it
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Revise (meowth)

Story id: given in your task (`story=<id>`).
Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read `planning/critique.md`. If its frontmatter says `verdict: none`, say so and stop: the gate checks it.

For every finding, in order, record the outcome on its `Disposition:` line (never edit anything else the reviewer wrote):

- **ACCEPTED: <what changed, and where>**: change `planning/design.md` and log the decision as DECISION / REASON / EVIDENCE / REJECTED. Re-check the thing the finding named so you know it is fixed.
- **REJECTED: <evidence it is wrong>**: only for MAJOR or MINOR, and only with evidence you can cite. A BLOCKER cannot be rejected.
- **ESCALATED: Q<n>**: the answer needs human judgment. Write the question once in `planning/questions.md` with its evidence trail, as part of one numbered batch. Do not guess, and do not build the design on an unanswered question.

When a change touches the design, re-read `## Traceability` and `## Failure paths`: a fix that breaks another criterion is a new finding against yourself. If you accepted any BLOCKER, ask a fresh subagent to attack just that fix and confirm it holds, and record what it said under the finding as `Verified: <result>`.

When every finding has a disposition, run `tr gate review <story-id> critique`. It must print PASS; if it names a finding, fix that finding. Then run `tr lint <story-id>`.
