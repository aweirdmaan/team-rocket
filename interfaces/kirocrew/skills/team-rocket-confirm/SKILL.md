---
description: Re-check every answer to a finding; final verdict before the PR
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Confirm (jessie)

Story id: given in your task (`story=<id>`).
Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read `planning/verify.md` in the story directory.

If its frontmatter says `verdict: none`: re-run the gates once to confirm green, post a sign-off comment on the epic, write `PASS` to `<runs>/<story-id>/confirm-verdict`, and stop.

Otherwise re-check each finding against what the author answered, by running things, not by reading the author's reply:

- `ACCEPTED`: check out the named commit, re-run the verification the finding touched and the gates. If it holds, add under the finding `Confirmation: HOLDS: <what you re-ran and saw>`. If not, `Confirmation: REOPEN: <what still fails>`.
- `REJECTED`: if the evidence stands, `Confirmation: CONCEDED: <what you checked>`. If it does not, `Confirmation: REOPEN: <why>`.
- `ESCALATED`: no confirmation; the question stands for the human.

Then run `tr gate review <story-id> verify` and report its output verbatim. Post the sign-off (or the failure) on the epic.

The ship gate recomputes this: it runs the same gate and refuses on any REOPEN or missing Confirmation, so your verdict can only add a refusal, never a pass. Your LAST action is one of:

```bash
printf 'PASS\n' > "<runs>/<story-id>/confirm-verdict"     # every finding fixed or conceded; gates green
printf 'FAIL\n%s\n' "<what is still broken>" > "<runs>/<story-id>/confirm-verdict"
```

A broken change must not reach the PR. When in doubt, FAIL: a missing file fails closed.
