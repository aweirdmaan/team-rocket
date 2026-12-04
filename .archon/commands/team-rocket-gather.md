---
description: Turn a story idea or Jira key into a story directory and a beads epic with WHY and WHAT
argument-hint: story id, Jira key, or description
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Gather (meowth)

Input: $ARGUMENTS

```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

1. If the input is an external tracker key (Jira): first search beads for an epic already carrying it (`bd list --all`, `bd search`); if one exists, reuse it, never mirror twice. Otherwise fetch the story with `python3 .archon/team-rocket/tr.py jira get <KEY>`.
2. If the input is a description, write the WHY (one paragraph: why this matters, for whom) and the WHAT (acceptance criteria: testable, binary outcomes).
3. Choose the story id (the Jira key, or a short slug). Scaffold: `python3 .archon/team-rocket/tr.py init <story-id> --title "<title>"`. It prints the story directory.
4. Create the beads epic (`bd create --type=epic`) carrying WHY, WHAT and the external id. Write the epic id on the `- Beads epic:` line of `story.md`, the external id on the `- External id:` line, the repository (a local path or clone URL; ask the human if the story does not say) on the `- Repo:` line, then WHY and WHAT under their headings.
5. Write the story id, alone on one line, to `$ARTIFACTS_DIR/story-id`.

Do not design. HOW belongs to the steps after this one.
