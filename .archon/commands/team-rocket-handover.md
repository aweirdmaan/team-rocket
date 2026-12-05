---
description: Persist the approved grapes as beads tasks and sync the original story
argument-hint: story id
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Handover (meowth)

Input: $ARGUMENTS

```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Precondition: `python3 .archon/team-rocket/tr.py gate approval <story-id>` passes. If it does not, stop.

Rerun-safe: check `bd list --parent <epic>` first. Tasks that already exist and match `planning/grapes.md` stay untouched; create only what is missing; close-with-reason any task the answers made obsolete. Never duplicate a task.

Create the missing tasks: `bd create --type=task --parent=<epic>`, real dependency edges, each carrying its spec, file pointers, verification setup and gates from `planning/grapes.md`, plus the answers from `planning/questions.md` that it depends on. Re-read the full list and diff it against `planning/grapes.md`: no duplicated entities, no ordering that lives only in prose.

If the story has an external id, post the approved plan summary there: `python3 .archon/team-rocket/tr.py jira comment <KEY> <file>`.

Write the story id to `$ARTIFACTS_DIR/story-id`.
