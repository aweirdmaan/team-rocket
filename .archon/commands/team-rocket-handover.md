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

Rerun-safe, and a replan reconciles instead of rebuilding: check `bd list --parent <epic> --all` first and compare every task with `planning/grapes.md` (the earlier plan is in `planning/history/` when the story was replanned). For each grape: the task matches, so leave it; the grape changed, so `bd update` that task's title and description to the new grape (keep its id, and unblock it if what blocked it was the old plan); the grape is new, so create it; the grape was dropped, so close the task with the reason (never delete finished work). A task that is already closed stays closed. Never duplicate a task, and never leave a task describing work the plan no longer has.

Create the missing tasks: `bd create "G<n>: <grape title>" --type=task --parent=<epic>` (the `G<n>` is the grape's id in `planning/grapes.md`, the title its heading), real dependency edges with `--deps` (every grape after G1 blocks on an earlier one unless its grape says `- Depends: none`), each carrying its spec, file pointers, verification setup and gates from `planning/grapes.md`, plus the answers from `planning/questions.md` that it depends on. Re-read the full list and diff it against `planning/grapes.md`: no duplicated entities, no ordering that lives only in prose.

Then run `python3 .archon/team-rocket/tr.py gate handover <story-id> --epic <epic>`. It fails on a missing or duplicated grape, a task not titled `G<n>: ...`, and an order that lives only in prose. Fix what it names and run it again; do not continue until it passes.

If the story has an external id, post the approved plan summary there: `python3 .archon/team-rocket/tr.py jira comment <KEY> <file>`.

Write the story id, alone on one line, to `$ARTIFACTS_DIR/story-id`.
