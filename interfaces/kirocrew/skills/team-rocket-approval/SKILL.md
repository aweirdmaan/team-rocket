---
description: Refuse to continue unless the human approved the current plan
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Approval

Input: the task you were given

The gate is deterministic. Run:

```bash
tr gate approval <story-id>
```

It fails when a question is unanswered, when `planning/approval.md` is missing, or when `planning/grapes.md` or anything in `specs/` changed after the approval. On failure: do nothing else. Post the plan summary (one line per grape, in order) and the failure reason as a comment on the epic (`tr epic <story-id>` prints it), end with *"To approve, answer the questions in planning/questions.md, then run: tr approve <story-id>"*, and stop. Never assume approval. Never pause for it.

If the human's answers re-scope the story, do not author and self-approve a replacement plan: say so and send them back to the planning workflow.

If `bd` errors, that is a SETUP failure, not a missing approval: say `bd unreachable` and stop. Never claim to have posted a comment unless `bd comment` returned success.

The workflow cannot trust your prose, so your LAST action is one of:

```bash
printf 'PASS\n' > "<runs>/<story-id>/approve-verdict"        # the gate passed
printf 'FAIL\n%s\n' "<the gate's reason>" > "<runs>/<story-id>/approve-verdict"
```

On PASS: The board already knows the story id; write nothing. Handover copies the answers onto the tasks. A missing verdict file fails closed.
