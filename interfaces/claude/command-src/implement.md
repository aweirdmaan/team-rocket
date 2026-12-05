---
description: Build an approved team-rocket story: approval gate, handover, implement loop, verify, fix, confirm, PR, report, retro
argument-hint: story id
---

Build the story: $ARGUMENTS

1. Run `{{TR}} gate approval <id>`. If it fails, stop and show the reason: do not approve it yourself, do not build against an unapproved plan.
2. `team-rocket-handover` (meowth).
3. Implement loop: repeat `team-rocket-implement` (james), one fresh subagent per grape, until it reports `ALL_TASKS_COMPLETE`. After the loop run `{{TR}} status --epic <epic>`: on `PARKED` or `STUCK`, stop and tell the human which grapes are blocked and why. Do not verify or ship a parked story.
4. `team-rocket-verify` (jessie), then `team-rocket-fix` (james), then `team-rocket-confirm` (jessie, a fresh subagent). Read `.team-rocket/runs/<id>/confirm-verdict`: anything but `PASS` on its first line stops here.
5. `team-rocket-pr` (james), `team-rocket-report` and `team-rocket-retro` (meowth).

Agent teams: if they are enabled, make james and jessie teammates on one team for steps 3 and 4 so jessie can check each grape as james closes it; the gates above still apply unchanged.
