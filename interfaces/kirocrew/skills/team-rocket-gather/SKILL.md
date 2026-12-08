---
description: Turn a story idea or Jira key into a work item (story.md, wiki, beads epic) with WHY and WHAT
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Gather (meowth)

Input: the task you were given

Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read `~/.kiro/crew/skills/team-rocket-rules/layout.md` first: it says where everything lives.

1. If the input is an external tracker key (Jira): first search beads for an epic already carrying it (`bd list --all`, `bd search`); if one exists, reuse it, never mirror twice. Otherwise fetch the story with `tr jira get <KEY>`.
2. If the input is a description, write the WHY (one paragraph: why this matters, for whom) and the WHAT (acceptance criteria: testable, binary outcomes).
3. Choose the story id (the Jira key, or a short slug). Scaffold it: `tr init <story-id> --title "<title>" [--project <project>]`. It prints the work item directory. If it says there are several projects or none, stop and report that; do not pick one.
4. Write WHY and WHAT into `story.md`. Every acceptance criterion is its own `- AC<n>: <testable, binary outcome>` line under `## WHAT`, numbered from 1; specs trace back to these ids. Do not reword the tracker's criteria to make them testable: keep them verbatim and raise the problem as a question in `planning/questions.md` during discover.
5. Save what the story links to as wiki pages: the Jira issue itself (`source: jira`), and every Confluence page or other doc you can read with the tools your host gives you, one page per file under `wiki/` following `~/.kiro/crew/skills/team-rocket-rules/templates/wiki.md`. Copy the content, do not paraphrase it. If a linked page is unreachable, say so in `planning/questions.md`; never write a page from memory.
6. Create the beads epic (`bd create --type=epic`) carrying WHY, WHAT and the external id. Record it: `tr set <story-id> beads_epic <epic-id>` and, for a tracker story, `tr set <story-id> external_id <KEY>`. Then `tr set <story-id> status planning`.
7. Run `tr lint <story-id>`; fix what it names. The board already knows the story id; write nothing.

Do not design. HOW belongs to the steps after this one.
