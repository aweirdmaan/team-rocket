---
description: Turn a PR's human review comments into approvable subtasks, then resolve the approved ones on the existing PR
argument-hint: PR URL, optionally the story id
---

Review round for: $ARGUMENTS

1. `team-rocket-review-collect` (meowth): each comment becomes a beads subtask labelled `review` with a `fix` / `reply-only` / `decline` recommendation. It does not approve anything.
2. Show the human the subtasks and their recommendations. They approve by commenting `APPROVED` on a subtask (`bd comment <id> APPROVED`), or tell you which to approve and you record it for them.
3. `team-rocket-review-apply` (james): approved subtasks only, on the existing PR branch, replying in the comment threads. `reply-only` means no code.

Safe to rerun: collect skips comments that already have a subtask.
