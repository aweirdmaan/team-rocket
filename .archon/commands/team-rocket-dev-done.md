---
description: Check nothing is owed before the story is declared dev done
argument-hint: story id
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Dev done

Input: $ARGUMENTS

```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Run the deterministic gate:

```bash
python3 .archon/team-rocket/tr.py gate dev-done <story-id> --epic "$(python3 .archon/team-rocket/tr.py epic <story-id>)"
```

It fails while any question is unanswered or any grape or review subtask is not closed (a blocked one counts as owed). Report its output verbatim. Do not close, reopen or edit anything to make it pass.

Your LAST action is one of:

```bash
printf 'PASS\n' > "$ARTIFACTS_DIR/dev-done-verdict"
printf 'FAIL\n%s\n' "<what is still owed>" > "$ARTIFACTS_DIR/dev-done-verdict"
```

On PASS also write the story id, alone on one line, to `$ARTIFACTS_DIR/story-id`: the workflow then sets the status `done` itself.

If the story has an external id and the gate passed, sync it: `python3 .archon/team-rocket/tr.py jira comment <KEY> <file>` with the report summary. A missing verdict file fails closed.
