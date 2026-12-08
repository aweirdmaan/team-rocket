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

Read `story.md`, `planning/discovery.md` and `planning/questions.md`. Decide what is in scope and what is not, and write `planning/scope.md` (frontmatter `kind: scope`, `story`, `status: draft`) with:

- `## In scope`: each item names the `AC<n>` ids it delivers. Every acceptance criterion appears at least once; one that does not is a gap you must raise.
- `## Out of scope`: what a reasonable reader might assume is included and is not, each with the reason it is out.
- `## Increments`: the order the work lands in. Each increment is something a reviewer can accept alone, names the `AC<n>` ids it completes, and says what is true of the system after it merges.
- `## Risks`: what could make this larger or harder than it looks, each with the evidence that made you list it.

Check the acceptance criteria themselves: is each one a testable, binary outcome? Two that contradict? One that the discovery shows is already true, or impossible? You do not change `story.md`'s WHAT; the human owns it. Every problem becomes a `## Q<n>` entry in `planning/questions.md` with its evidence trail.

Do not design yet. Run `python3 .archon/team-rocket/tr.py lint <story-id>` and fix what it names.
