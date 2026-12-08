---
description: Build an approved team-rocket story: approval gate, handover, implement loop with a review per grape, verify, fix, confirm, PR, report, retro
argument-hint: story id
---

Build the story: $ARGUMENTS

You are the lead. Run each step as a skill in a **fresh subagent** of the role named beside it (the Agent tool, `subagent_type` = the role), prompt `Follow the skill team-rocket-<step>. story=<id>`. Every gate below is a command you run yourself: believe its exit code, never a subagent's word.

1. **Approval.** `{{TR}} gate approval <id>`. If it fails, run `team-rocket-approval` (meowth) so the plan summary is posted, show the reason, and stop: never approve it yourself and never build against an unapproved plan. If it passes: `{{TR}} set <id> status building`.
2. **Handover.** `team-rocket-handover` (meowth), then `{{TR}} gate handover <id> --epic "$({{TR}} epic <id>)"`. Refused: stop and show it.
3. **Implement loop** (at most 25 iterations). Run `team-rocket-implement` (james, `story=<id> epic=<epic>`), one fresh subagent per iteration. For every `GRAPE_REVIEW=<task>` line in its reply, run the grape review below before the next iteration, and start that iteration with `Grape <task> passed its review: close it with evidence.` After each iteration run `{{TR}} status --epic <epic>`: `COMPLETE` ends the loop; on `PARKED` or `STUCK` stop and tell the human which grapes are blocked and why. Then `{{TR}} gate build <id> --epic <epic> --repo .`; refused, stop.
4. **Verify, fix, confirm.** `team-rocket-verify` (jessie), `team-rocket-fix` (james), `team-rocket-confirm` (jessie, a fresh subagent). Then the ship gate, all three must pass: `{{TR}} gate review <id> verify`, `{{TR}} gate build <id> --epic <epic> --repo .`, and the first line of `.team-rocket/runs/<id>/confirm-verdict` is `PASS`. Her verdict can only add a refusal, never lift one.
5. **PR.** `team-rocket-pr` (james). It writes each PR body to `.team-rocket/runs/<id>/pr-bodies/*.md` before opening the PR: at least one must exist, and `{{TR}} gate cites <id> <body> --repo .` must pass for every one.
6. `team-rocket-report`, `team-rocket-retro` (meowth). Then tell the human the story is ready for `/team-rocket:dev-done <id>`.

## Grape review

A grape is reviewed by jessie, never by the agent that built it, and only the gate lets it close. For grape `<task>`:

1. `python3 "${CLAUDE_PLUGIN_ROOT}/hooks/review_scope.py" snapshot .team-rocket/runs/<id>/scope.json`, then dispatch jessie: `Follow the skill team-rocket-grape-review. <id> <task> review`. Then `python3 "${CLAUDE_PLUGIN_ROOT}/hooks/review_scope.py" check .team-rocket/runs/<id>/scope.json`: it exits 1 naming any file she changed outside a `planning/` directory. Never proceed past that; stop and show it.
2. Dispatch james, fresh: `Answer the findings in planning/grape-<task>.md as step 5 of team-rocket-implement says: fix first and cite the commit for ACCEPTED, fill each Disposition, edit nothing else, do not close the task.`
3. Snapshot again, dispatch jessie `<id> <task> confirm`, check again.
4. `{{TR}} gate grape-review <id> <task>`. Refused: repeat 2 to 4 once with the refusal text given to james; refused again, stop and tell the human which grape and why.

Do not skip a review because the grape is small: the build gate refuses a closed grape without a passing one.
