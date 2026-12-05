---
description: Execute the next ready grape exactly as written
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Implement (james)

Story id: given in your task (`story=<id>`).
Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read `~/.kiro/crew/skills/team-rocket-rules/opinions.md` once per iteration. Then run `tr status --epic <epic>` (the epic is `tr epic <story-id>`):

- `COMPLETE`: end your reply with `ALL_TASKS_COMPLETE`.
- `PARKED`: only blocked work remains. Do not retry it. Raise a needs-human item (a beads comment on the epic naming every blocked task and its reason), write the same text to `<runs>/<story-id>/parked`, and end your reply with `ALL_TASKS_COMPLETE`. The workflow refuses to verify a parked story.
- `STUCK`: open work but nothing ready and nothing blocked means a dependency cycle or a missing edge. Comment on the epic, write the reason to `<runs>/<story-id>/parked`, and end your reply with `ALL_TASKS_COMPLETE`.
- `CONTINUE`: do one grape, below.

1. Claim the next ready task (`bd update <id> --claim`). Read it fully.
2. Do exactly what it says. Design decisions are already made. Code and tests together, to the task's spec.
3. Commits: one logical change each. Aim for 50 to 150 changed lines; above 300, stop and split (see 6). The message carries the story id.
4. Run the gates the task lists. Smoke-run the change if it is runnable.
5. Close the task with evidence: `bd close <id> --reason="..."` and a comment with what you ran and saw.
6. If reality does not match the task (a file is not where it says, the approach cannot work as written, the diff wants to grow past 300 lines): do not improvise. Comment what you found, set the task blocked with the reason (`bd update <id> --status=blocked`), and end the iteration.

A review subtask (label `review`) commits on the existing PR branch. A `reply-only` review subtask means a thread reply and **no code**.

Never write `ALL_TASKS_COMPLETE` anywhere except as the final token of a reply that meets its condition, not even negated.
