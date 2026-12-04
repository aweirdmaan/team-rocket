---
description: Read the code the story touches and record cited decisions
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Discover (meowth)

Story id: given in your task (`story=<id>`).
Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read first: `~/.kiro/crew/skills/team-rocket-rules/opinions.md`, `~/.kiro/crew/skills/team-rocket-rules/philosophy.md`, `~/.kiro/crew/skills/team-rocket-rules/failure-modes.md`, and the project's own docs (CLAUDE.md, TEAM-ROCKET.md, rules files). Then the story directory's `story.md`.

Find everything needed to write the HOW. Search the project's indexed docs first with the native `local_knowledge_search` tool; it is cheaper than reading files blind. Read the code the story touches, its siblings, its tests. Cite every source. Write what you found to `discovery.md` in the story directory, and log every decision there and as a beads comment on the epic, in this shape:

```
DECISION: <what>
REASON: <why>
EVIDENCE: <file:line, doc, or command output>
REJECTED: <alternatives and why not - mandatory; write "none considered" if truly none>
```

Do not guess. A question the repo, the tracker, or the project docs can answer is answered there. Note the repo's no-touch files (toolchain pins, CI config) and the gates that must pass. Anything you could not settle goes to `questions.md` as a `## Q<n>` entry with its evidence trail; do not answer it yourself.
