---
description: Answer every verification finding
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Fix (james)

Story id: given in your task (`story=<id>`).
Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read `planning/verify.md` in the story directory. If its frontmatter says `verdict: none`, reply "nothing to fix" and stop.

Otherwise answer every finding by filling its `Disposition:` line, and nothing else in the file:

- `ACCEPTED: fixed in <commit sha> (<what changed and where>)`. Fix it first: same commit rules as implementation (one logical change, story id and task id in the message), then name the commit. The sha must exist.
- `REJECTED: <evidence it is wrong>` with the command or line that shows it. A BLOCKER cannot be rejected.
- `ESCALATED: Q<n>` after adding the question to `planning/questions.md` for the human.

Never write the reviewer's `Confirmation:` line or edit a finding's text: the reviewer re-checks each answer, and a reply that quietly changes the finding is refused. Re-run the gates after the last fix. List what you changed per finding.
