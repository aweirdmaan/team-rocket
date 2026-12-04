---
description: Resolve approved review subtasks on the existing PR branch
argument-hint: PR URL, optionally the story id
---

# Review: apply

Input: {{INPUT}}

{{BEADS_ENV}}

Work only on review subtasks that carry an `APPROVED` comment. Skip the rest and say which.

- `fix`: commit on the existing PR branch (one logical change, story id in the message), run the gates, push to the existing PR, reply in the comment's thread with the commit.
- `reply-only`: reply in the thread. Write no code. Commit nothing.
- `decline`: reply in the thread with the reason.

Close each subtask with evidence (`bd close <id> --reason=...`). A subtask whose reality does not match (the code moved, the fix wants a redesign) is set blocked with the reason, not improvised. Finish with `{{TR}} gate dev-done <story-id> --epic <epic>` and report its result verbatim.
