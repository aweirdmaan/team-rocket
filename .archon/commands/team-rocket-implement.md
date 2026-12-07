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
2. Do exactly what it says. Design decisions are already made. Code and tests together, to the task's spec.
3. Commits: one logical change each. Aim for 50 to 150 changed lines; above 300, stop and split (see 6). The message carries the story id, and ends with the trailer `Task: <task id>`. The build gate reads git: a commit with no story id, over 300 lines, or a closed grape no commit names fails the story.
4. Run the gates the task lists. Smoke-run the change if it is runnable.
5. Close the task with evidence: `bd close <id> --reason="..."` where the reason says what you ran and what you saw (at least 20 characters; "done" is refused), and a comment with the same detail.
6. If reality does not match the task (a file is not where it says, the approach cannot work as written, the diff wants to grow past 300 lines): do not improvise. Comment what you found, set the task blocked with the reason (`bd update <id> --status=blocked`), and end the iteration.

A review subtask (label `review`) commits on the existing PR branch. A `reply-only` review subtask means a thread reply and **no code**.

Never write `<promise>ALL_TASKS_COMPLETE</promise>` anywhere except as the final token of a reply that meets its condition, not even negated.
