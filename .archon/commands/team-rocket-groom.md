---
description: Slice the story into reviewable increments and surface what is unclear
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Groom (meowth)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).
```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Read `story.md` and `discovery.md`. Decide what is in scope and what is not. State the increments the work will land in, in order, each one something a reviewer can accept alone. Anything the acceptance criteria leave open that discovery could not settle becomes a `## Q<n>` entry in `questions.md`.

Write the scope, the out-of-scope list and the increments to `story.md` under a `## Scope` heading. Do not design yet.
