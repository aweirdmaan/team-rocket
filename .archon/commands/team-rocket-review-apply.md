---
description: Resolve approved review subtasks on the existing PR branch
argument-hint: PR URL, optionally the story id
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Review: apply

Input: $ARGUMENTS

```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Work only on review subtasks that carry an `APPROVED` comment. Skip the rest and say which.

- `fix`: commit on the existing PR branch (one logical change, story id in the message), run the gates, push to the existing PR, reply in the comment's thread with the commit.
- `reply-only`: reply in the thread. Write no code. Commit nothing.
- `decline`: reply in the thread with the reason.

Close each subtask with evidence (`bd close <id> --reason=...`). A subtask whose reality does not match (the code moved, the fix wants a redesign) is set blocked with the reason, not improvised. Finish with `python3 .archon/team-rocket/tr.py gate dev-done <story-id> --epic <epic>` and report its result verbatim.
