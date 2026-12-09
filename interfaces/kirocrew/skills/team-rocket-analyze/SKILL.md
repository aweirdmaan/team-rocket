---
description: Discover the domain from the repository and sources, then refine the backlog item: scope, questions, risks
always: false
---
<!-- GENERATED from core/steps by scripts/build_kirocrew.py. Do not edit. -->

# Requirements analysis

This node does 2 parts, in order, in this one turn. Finish each part completely, including the files it writes and the
checks it runs, before you start the next. If a part cannot be completed, stop there and say which part and why: do not
start a later one. Each part names its own output files; write every one of them.

---

## Part 1 of 2: discover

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
---

## Part 2 of 2: groom

# Groom (meowth)

Story id: given in your task (`story=<id>`).
Set `BEADS_DIR` as your agent prompt says before any `bd` command.

Read `story.md`, `planning/discovery.md` and `planning/questions.md`. Decide what is in scope and what is not, and write `planning/scope.md` (frontmatter `kind: scope`, `story`, `status: draft`) with:

- `## In scope`: each item names the `AC<n>` ids it delivers. Every acceptance criterion appears at least once; one that does not is a gap you must raise.
- `## Out of scope`: what a reasonable reader might assume is included and is not, each with the reason it is out.
- `## Increments`: the order the work lands in. Each increment is something a reviewer can accept alone, names the `AC<n>` ids it completes, and says what is true of the system after it merges.
- `## Risks`: what could make this larger or harder than it looks, each with the evidence that made you list it.

Check the acceptance criteria themselves: is each one a testable, binary outcome? Two that contradict? One that the discovery shows is already true, or impossible? You do not change `story.md`'s WHAT; the human owns it. Every problem becomes a `## Q<n>` entry in `planning/questions.md` with its evidence trail.

Do not design yet. Run `tr lint <story-id>` and fix what it names.