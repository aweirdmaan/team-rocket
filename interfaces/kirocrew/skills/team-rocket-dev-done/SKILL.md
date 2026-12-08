---
description: Check nothing is owed before the story is declared dev done
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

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
