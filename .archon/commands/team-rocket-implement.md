---
description: Execute the next ready grape exactly as written
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Implement (james)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).
```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Read `.archon/team-rocket/opinions.md` once per iteration. Then run `python3 .archon/team-rocket/tr.py status --epic <epic>` (the epic is `python3 .archon/team-rocket/tr.py epic <story-id>`):

- `COMPLETE`: end your reply with `<promise>ALL_TASKS_COMPLETE</promise>`.
- `PARKED`: only blocked work remains. Do not retry it. Raise a needs-human item (a beads comment on the epic naming every blocked task and its reason), write the same text to `$ARTIFACTS_DIR/parked`, and end your reply with `<promise>ALL_TASKS_COMPLETE</promise>`. The workflow refuses to verify a parked story.
- `STUCK`: open work but nothing ready and nothing blocked means a dependency cycle or a missing edge. Comment on the epic, write the reason to `$ARTIFACTS_DIR/parked`, and end your reply with `<promise>ALL_TASKS_COMPLETE</promise>`.
- `CONTINUE`: do one grape, below.

1. Claim the next ready task (`bd update <id> --claim`). Read it fully.
2. Test first. Write the tests the task pins (its spec rows, with the exact values the row names), run them before any production code, and record that they fail for the right reason: `bd comments add <id> "RED: <command> -> <N failed, which>"`. Then do exactly what the task says, to its spec. Design decisions are already made. After the change, run the same command and record `bd comments add <id> "GREEN: <command> -> <N passed>"`. The build gate refuses a closed grape without both comments.
3. Commits: one logical change each. Aim for 50 to 150 changed lines; above 300, stop and split (see 7). Stage only the files this grape changed (`git add <paths>`, never `git add -A`): beads exports its state into the working tree, and that is not part of the change. The message carries the story id, and ends with the trailer `Task: <task id>`. The build gate reads git: a commit with no story id, over 300 lines, or a closed grape no commit names fails the story.
4. Run the gates the task lists. Smoke-run the change if it is runnable.
5. Before closing, have the grape reviewed by someone who did not write it. Run `sh .archon/team-rocket/grape-review.sh <story-id> <task-id> review`; it writes `planning/grape-<task-id>.md`. Answer each finding by filling its `Disposition:` (`ACCEPTED: fixed in <sha> (what changed)` after fixing it in a new commit, `REJECTED: <evidence>` (never for a BLOCKER), or `ESCALATED: Q<n>`) and nothing else. Run `sh .archon/team-rocket/grape-review.sh <story-id> <task-id> confirm`. Then `python3 .archon/team-rocket/tr.py gate grape-review <story-id> <task-id>`. Close only when that gate passes. A reopened finding gets one more fix and confirm round; still reopened, block the task (7). The build gate refuses a closed grape that has no passing review.
6. Close the task with evidence: `bd close <id> --reason="..."` where the reason says what you ran and what you saw (at least 20 characters; "done" is refused), and a comment with the same detail.
7. If reality does not match the task (a file is not where it says, the approach cannot work as written, the diff wants to grow past 300 lines): do not improvise. Comment what you found, set the task blocked with the reason (`bd update <id> --status=blocked`), and end the iteration.

A review subtask (label `review`) commits on the existing PR branch. A `reply-only` review subtask means a thread reply and **no code**.

Never write `<promise>ALL_TASKS_COMPLETE</promise>` anywhere except as the final token of a reply that meets its condition, not even negated.
