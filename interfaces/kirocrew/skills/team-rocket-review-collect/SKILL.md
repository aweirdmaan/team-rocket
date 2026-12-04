---
description: Turn each human PR review comment into an approvable review subtask
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Review: collect

Input: the task you were given

Set `BEADS_DIR` as your agent prompt says before any `bd` command.

1. Read every human comment on the PR (`glab mr note list` / `gh pr view --comments`, plus inline discussion threads). The PR may belong to a story no `grapes.md` lists; then the PR itself is the source and the story is found from its title.
Rerun-safe: a comment that already has a subtask (match on the quoted text) gets none.
2. For each remaining comment create a beads subtask under the epic, label `review`, titled `R<n>: <what is asked>`. Its body quotes the comment verbatim, names the file and line it targets, and ends with a recommendation line:
   `RECOMMENDATION: fix | reply-only | decline - <one sentence why>`
3. Each subtask is approvable like any grape: it waits for the human to approve it before the apply step touches it. Mark approval with a beads comment `APPROVED` on the subtask.
4. A theme that appears more than once, or generalises beyond this story, is a proposal to change `~/.kiro/crew/skills/team-rocket-rules/opinions.md`, `failure-modes.md` or a step: label a beads issue `proposal` (title: the change; body: the quoted evidence). The board shows it for the human to approve; an approved proposal becomes a native lesson. Quote the source comments; do not summarise away the why.

Reply with the number of subtasks created and the proposals filed.
