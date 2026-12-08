---
description: Review team-rocket learning proposals; approved ones are saved to auto memory
argument-hint: (no arguments)
---

List the open proposals: `bd list --label proposal --json`. For each, show its title and quoted evidence and ask the human, with the AskUserQuestion tool, to approve or reject it.

- Approve: save it as an auto-memory file (type `feedback`, with `**Why:**` and `**How to apply:**` lines taken from the quoted evidence), add its one-line pointer to `MEMORY.md`, then `bd close <id> --reason="approved"`.
- Reject: `bd close <id> --reason="rejected"`.

Never approve one on the human's behalf.
