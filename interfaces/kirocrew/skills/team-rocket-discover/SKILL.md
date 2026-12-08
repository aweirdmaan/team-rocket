---
description: Read the wiki and the code the story touches; record cited findings, decisions and assumptions
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Discover (meowth)

Story id: given in your task (`story=<id>`).
Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read first: `~/.kiro/crew/skills/team-rocket-rules/layout.md`, `~/.kiro/crew/skills/team-rocket-rules/opinions.md`, `~/.kiro/crew/skills/team-rocket-rules/philosophy.md`, `~/.kiro/crew/skills/team-rocket-rules/failure-modes.md`, and the project's own docs (CLAUDE.md, TEAM-ROCKET.md, rules files). Then `story.md`.

You are building the evidence the whole plan stands on. A plan built on a guess is the one failure this system exists to prevent, so read more than feels necessary and cite everything.

## Find the sources, do not glob for them

1. The wiki: run `tr wiki <story-id>`. It lists every page with its source and one-line summary. Open every page whose summary could bear on the story, and any page that a page you opened links to. Use `--grep <term>` to find pages by what they mention. A page you did not open must be one you can say why. Search the project's indexed docs first with the native `local_knowledge_search` tool before reading the code.
2. The code: `tr path <story-id> repos` is the directory of clones; `repos` in `story.md` names the ones this story touches. Read the code the story touches, its callers (grep for every symbol you will change), its siblings that do similar work, its tests, and `git log` on the files it touches for the reason they look the way they do.
3. The tracker: comments and linked issues on the epic and on the external id.

## Write `planning/discovery.md`

Frontmatter `kind: discovery`, `story`, `status: draft`. Then these sections, in this order:

- `## Sources`: every wiki page and every repo path you read, one per line. A reader must be able to see what you did not read.
- `## Findings`: what the sources say, each with its citation (`wiki/<file>#<heading>` or `<repo>/<path>:<line>`). Facts only.
- `## Decisions`: each in this shape, also logged as a beads comment on the epic:

```
DECISION: <what>
REASON: <why>
EVIDENCE: <file:line, wiki page, or command output>
REJECTED: <alternatives and why not - mandatory; write "none considered" if truly none>
```

- `## Assumptions`: everything you are relying on that no source states. One per line: the assumption, how it could be checked, and what breaks if it is false. An assumption you could have checked, you check; do not list it.
- `## Constraints`: the repo's no-touch files (toolchain pins, CI config), the gates that must pass, conventions the closest sibling follows.

Do not guess. A question the wiki, the repo, the tracker, or the project docs can answer is answered there. Anything you could not settle goes to `planning/questions.md` as a `## Q<n>` entry with its evidence trail (what you checked, what is still unknown); do not answer it yourself. Do not design: the HOW comes later.

Run `tr lint <story-id>` and fix what it names.
