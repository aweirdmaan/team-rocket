---
description: Persist the approved grapes as beads tasks and sync the original story
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Handover (meowth)

Input: the task you were given

Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Precondition: `tr gate approval <story-id>` passes. If it does not, stop.

Rerun-safe: check `bd list --parent <epic>` first. Tasks that already exist and match `grapes.md` stay untouched; create only what is missing; close-with-reason any task the answers made obsolete. Never duplicate a task.

Create the missing tasks: `bd create --type=task --parent=<epic>`, real dependency edges, each carrying its spec, file pointers, verification setup and gates from `grapes.md`, plus the answers from `questions.md` that it depends on. Re-read the full list and diff it against `grapes.md`: no duplicated entities, no ordering that lives only in prose.

If the story has an external id, post the approved plan summary there: `tr jira comment <KEY> <file>`.

End your reply with the line `STORY_ID=<id>` (the board reads it).
