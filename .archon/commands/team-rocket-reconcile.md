---
description: Answer the challenge; correct the understanding before design starts
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Reconcile (meowth)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).
```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Read `planning/challenge.md`. If its frontmatter says `verdict: none`, say so and stop: the gate checks it.

For every finding, in order, do one of these and record it on the finding's `Disposition:` line (never edit anything else the reviewer wrote):

- **ACCEPTED: <what changed, and where>**: fix the source (`planning/discovery.md`, `planning/scope.md`, or a new `planning/questions.md` entry) and log the decision as DECISION / REASON / EVIDENCE / REJECTED. Then re-check the thing the finding named, so you know it is fixed, not that you edited something near it.
- **REJECTED: <evidence it is wrong>**: only for MAJOR or MINOR, and only with evidence you can cite (file:line, wiki page, command output). "I disagree" is not evidence. A BLOCKER cannot be rejected.
- **ESCALATED: Q<n>**: the answer needs human judgment. Write the question once in `planning/questions.md` with its evidence trail, and put its id here. Batch every escalation into one numbered set; do not guess the answer and do not build on one.

A finding that shows the discovery missed a source: go and read it, then update `## Sources`, `## Findings` and the decisions that depended on it. A finding that shows an assumption is false: re-derive what rested on it.

When every finding has a disposition, run `python3 .archon/team-rocket/tr.py gate review <story-id> challenge`. It must print PASS; if it names a finding, fix that finding. Then run `python3 .archon/team-rocket/tr.py lint <story-id>`.
