---
description: Resolve approved review subtasks on the existing PR branch
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Review: apply

Input: the task you were given

Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Work only on review subtasks that carry an `APPROVED` comment. Skip the rest and say which.

- `fix`: commit on the existing PR branch (one logical change, story id in the message), run the gates, push to the existing PR, reply in the comment's thread with the commit.
- `reply-only`: reply in the thread. Write no code. Commit nothing.
- `decline`: reply in the thread with the reason.

Close each subtask with evidence (`bd close <id> --reason=...`). A subtask whose reality does not match (the code moved, the fix wants a redesign) is set blocked with the reason, not improvised. Finish with `tr gate dev-done <story-id> --epic <epic>` and report its result verbatim.
