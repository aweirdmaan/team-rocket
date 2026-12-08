---
description: Check nothing is owed before the story is declared dev done
argument-hint: story id
---

# Dev done

Input: {{INPUT}}

{{BEADS_ENV}}

Run the deterministic gate:

```bash
{{TR}} gate dev-done <story-id> --epic "$({{TR}} epic <story-id>)"
```

It fails while any question is unanswered or any grape or review subtask is not closed (a blocked one counts as owed). Report its output verbatim. Do not close, reopen or edit anything to make it pass.

Your LAST action is one of:

```bash
printf 'PASS\n' > "{{ARTIFACTS}}/dev-done-verdict"
printf 'FAIL\n%s\n' "<what is still owed>" > "{{ARTIFACTS}}/dev-done-verdict"
```

On PASS also write the story id, alone on one line, to `{{ARTIFACTS}}/story-id`: the workflow then sets the status `done` itself.

If the story has an external id and the gate passed, sync it: `{{TR}} jira comment <KEY> <file>` with the report summary. A missing verdict file fails closed.
