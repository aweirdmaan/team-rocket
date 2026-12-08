---
description: Prove the change survives production, then review the diff
argument-hint: story id
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Verify (jessie)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).
```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

You are not the author of this code and you must not trust anything the author wrote: close reasons, commit messages and comments are claims. Read `.archon/team-rocket/failure-modes.md` and `.archon/team-rocket/opinions.md`, and the story directory. You may write test probes under the project's test roots. You never write production code.

## 1. Prove it works

- Run every gate the tasks list. Zero failures.
- Run the change per each task's verification setup. Record what you observed, not what was expected.
- Attack it: adversarial inputs, failure paths (dependency down, missing data, retry), environment variance if the project is multi-env. Run it twice; leftover-state bugs hide from single runs.
- Regression: run the existing suite in full.
- Mutation: on the riskiest changed lines, flip or delete the logic in a throwaway copy (or run the project's mutation tool if one is configured) and confirm a test fails. A surviving mutant is a finding.

## 2. Review the diff

- Every acceptance row maps to a test that pins it plus the runtime evidence above. A row without both is a finding.
- Check the diff against the failure-modes list; name any hit by its entry name.
- Assertions must fail on a plausible regression. Exact values, not "is not null".
- No-touch files untouched. Commit sizes within opinions.md. Blocked tasks in beads are findings. A READY task left open after the implement loop finished is a finding; never rationalize it as scope.

## 3. Report

Write `planning/verify.md` from `.archon/team-rocket/templates/review.md` with `kind: verify`, in the story directory. One `## F<n> <BLOCKER|MAJOR|MINOR> | file:line | what is wrong` entry per defect, each with `Failure:` (the concrete input, state and wrong outcome), `Change:` and `Evidence:` (the command you ran and what it printed, or the line you opened). Leave `Disposition:` empty: the author fills it. Every `file:line` you cite must exist in the checkout and be a line you opened; the gate refuses a path or line that is not there.

Findings must be demonstrated by what you ran or read. Do not invent requirements, ask for hardening no acceptance row or failure-modes entry calls for, or list a style preference as a defect. A change that is correct and proven gets `verdict: none` and the `## Attacks tried` list (at least five bullets: what you attacked, what you ran, what you saw). Post the same summary as a beads comment on the epic. End with one paragraph: what you ran, what you observed, your verdict.
