---
description: Answer every verification finding
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Fix (james)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).
```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Read `planning/verify.md` in the story directory. If its frontmatter says `verdict: none`, reply "nothing to fix" and stop.

Otherwise answer every finding by filling its `Disposition:` line, and nothing else in the file:

- `ACCEPTED: fixed in <commit sha> (<what changed and where>)`. Fix it first: same commit rules as implementation (one logical change, story id and task id in the message), then name the commit. The sha must exist.
- `REJECTED: <evidence it is wrong>` with the command or line that shows it. A BLOCKER cannot be rejected.
- `ESCALATED: Q<n>` after adding the question to `planning/questions.md` for the human.

Never write the reviewer's `Confirmation:` line or edit a finding's text: the reviewer re-checks each answer, and a reply that quietly changes the finding is refused. Re-run the gates after the last fix. List what you changed per finding.
