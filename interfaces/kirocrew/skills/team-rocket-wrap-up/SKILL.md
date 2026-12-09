---
description: Write the delivery report and the retrospective, then check the definition of done
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Delivery wrap-up

This node does 3 parts, in order, in this one turn. Finish each part completely, including the files it writes and the
checks it runs, before you start the next. If a part cannot be completed, stop there and say which part and why: do not
start a later one. Each part names its own output files; write every one of them.

---

## Part 1 of 3: report

# Report (meowth)

Story id: given in your task (`story=<id>`).
Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Write `report.md` in the story directory from what happened, not from the plan: the WHY and WHAT, the grapes closed with their evidence, findings (`planning/verify.md`) and how each was resolved, blocked work and why, PR links, and anything still owed. Facts only. Post the same to the epic.
---

## Part 2 of 3: retro

# Retro (meowth)

Story id: given in your task (`story=<id>`).
Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read the story directory and `planning/verify.md`. Answer honestly. Your output is worthless unless it is durable: post the retro as a beads comment on the epic (verify the command succeeded), and record cross-cutting insights through the host's memory (the native `learn_add` tool, for cross-cutting insights). If a write fails, say so loudly; do not pretend. Cover:

1. Did the plan hold? Was every task a grape? Did any come back blocked because reality disagreed with it? Was the verification setup sufficient, or did jessie improvise?
2. What did verification catch that planning should have? Each is a planning lesson; write it down.
3. What is worth keeping: discoveries, gotchas, decisions future stories on this code need.
4. If the same failure mode appeared more than once, file a proposal to change `~/.kiro/crew/skills/team-rocket-rules/failure-modes.md` or `opinions.md`: label a beads issue `proposal`; the Timeline lists it for the owner to approve into a lesson.

A wrong prediction is the most useful line in the retro. For a trivial story, "plan held; nothing learned" is complete. Human review comments arrive later; the review workflow handles those.
---

## Part 3 of 3: dev-done

# Dev done

Input: the task you were given

Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Run the deterministic gate:

```bash
tr gate dev-done <story-id> --epic "$(tr epic <story-id>)"
```

It fails while any question is unanswered or any grape or review subtask is not closed (a blocked one counts as owed). Report its output verbatim. Do not close, reopen or edit anything to make it pass.

Your LAST action is one of:

```bash
printf 'PASS\n' > "<runs>/<story-id>/dev-done-verdict"
printf 'FAIL\n%s\n' "<what is still owed>" > "<runs>/<story-id>/dev-done-verdict"
```

On PASS: The board already knows the story id; write nothing. The workflow then sets the status `done` itself.

If the story has an external id and the gate passed, sync it: `tr jira comment <KEY> <file>` with the report summary. A missing verdict file fails closed.