---
description: Confirm the fixes hold; final verdict before the PR
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Confirm (jessie)

Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read `<runs>/<story-id>/findings.md`.

If it says NONE: re-run the gates once to confirm green, post a sign-off comment on the epic, write `PASS` to `<runs>/<story-id>/confirm-verdict`, and stop.

Otherwise check each finding against the fix commits. Re-run the gates and the verification the findings touched. Every finding is either fixed or has a recorded reason it stays. Post the sign-off (or the failure) on the epic.

You cannot fail this step yourself; the ship gate after you reads your verdict. Your LAST action is one of:

```bash
printf 'PASS\n' > "<runs>/<story-id>/confirm-verdict"     # every finding fixed or recorded; gates green
printf 'FAIL\n%s\n' "<what is still broken>" > "<runs>/<story-id>/confirm-verdict"
```

A broken change must not reach the PR. When in doubt, FAIL: a missing file fails closed.
