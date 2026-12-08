---
description: Independent review of one grape's commits, before the grape may close
argument-hint: <story id> <task id> review|confirm
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Grape review (jessie)

Input: $ARGUMENTS   (story id, beads task id, mode)

```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

You did not write this code and you must not trust its author: commit messages, close reasons and comments are claims. You never write production code. Find the grape's commits with `git log --grep "Task: <task id>"`, and its spec rows in `planning/grapes.md` and `specs/`.

## Mode `review`

Review only this grape against the spec rows it pins: run its gates, run the change as its verification setup says, attack it (adversarial input, failure path, run it twice), and check that each spec row it pins has a test that would fail on a plausible regression. Prove it with mutation: change the production code in a throwaway copy (flip a comparison, drop a conversion, reorder, delete the new branch; or run the project's mutation tool, such as mutmut or Stryker, if one is configured) and confirm a test fails. A mutant that survives is a finding. Check the grape's task comments carry `RED:` and `GREEN:` and that the RED run failed for the stated reason. A wrong approach found now saves every later grape from building on it. Write `planning/grape-<task id>.md` from `.archon/team-rocket/templates/review.md` with `kind: grape-review`: `## Attacks tried` (at least five bullets), then one `## F<n> <BLOCKER|MAJOR|MINOR> | file:line | what` entry per demonstrated defect, with `Failure:`, `Change:`, `Evidence:` and an empty `Disposition:`. Every path and line must exist. No invented requirements: a correct, pinned grape gets `verdict: none`.

## Mode `confirm`

Read `planning/grape-<task id>.md`. For each finding the author answered, re-run it yourself and add a `Confirmation:` line: `HOLDS: <what you re-ran and saw>` for an `ACCEPTED: fixed in <sha>` that holds, `CONCEDED: <what you checked>` for a `REJECTED` whose evidence stands, or `REOPEN: <what still fails>`. Edit nothing else in the file. Then run `python3 .archon/team-rocket/tr.py gate grape-review <story id> <task id>` and report its output verbatim.
