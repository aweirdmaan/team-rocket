# Team Rocket

> *Prepare for trouble — and make it double-tested.*

A development process for AI coding. Plan with citations, build in grape-sized tasks, prove the result survives production. One core, three independent interfaces: [Archon](https://github.com/coleam00/Archon) workflows, a KiroCrew app, a Claude Code plugin. Planning documents live in a story directory; beads holds the work.

## The team

| Role | Job | Model |
|---|---|---|
| **Meowth** | Plans and discovers. Given WHY and WHAT, he digs through the code, drafts the HOW, cites every source, and logs every decision in beads. | opus |
| **Jessie** | Challenges the plan, then proves the built thing works: runs it, attacks it, checks nothing regressed. Test probes only, never production code. | opus |
| **James** | Executes. The task tells him what and how. If reality disagrees with the task, he stops and returns it. | sonnet |

The human is in two places: answering the one batch of questions during planning, and approving the plan. Everything else runs on its own.

## Layout

```
core/                       the process. Interfaces only add glue.
  philosophy.md opinions.md failure-modes.md
  roles/                    meowth, jessie, james
  steps/                    one canonical prompt per step, with {{TOKENS}}
  templates/                story, questions, grapes, spec
  tr/tr.py                  the deterministic half: gates, approval, Jira, loop status
  render.py                 fills a step's tokens for a host
interfaces/archon/          workflows (the Archon glue)
interfaces/claude/          Claude Code plugin: skills, subagents, commands, hook (generated except hooks/ and command-src/)
interfaces/kirocrew/        App Kit app: manifest, agents, skills (generated), backend (engine + routes), ui/
.archon/                    GENERATED from core/ + interfaces/archon/ (python3 scripts/build_archon.py)
evals/                      promptfoo: shared cases, per-interface configs
tests/                      unit tests for tr.py
```

A step's prompt text exists once, in `core/steps/`. `.archon/` is generated and committed (Archon finds it from the repo root; you install by copying it). Edit `core/`, then `python3 scripts/build_archon.py`; `make validate` fails if `.archon/` drifted.

## The flow

```
gather → discover → groom → design → critique → revise → specs → grapes     team-rocket-plan
   you: answer questions.md, then  python3 .archon/team-rocket/tr.py approve <story>
approval → handover → implement (loop) → verify → fix → confirm → pr → report → retro    team-rocket-implement
```

- **gather**: Jira key or description in; a story directory and a beads epic with WHY and WHAT out.
- **discover / groom / design**: meowth reads the code, scopes, drafts the HOW. Every decision is DECISION / REASON / EVIDENCE / REJECTED.
- **critique / revise**: jessie challenges the design with fresh eyes before the human sees it.
- **specs / grapes**: behaviours and test cases first; then grape-sized tasks. The plan ends here with `questions.md` and `grapes.md`.
- **approval**: a deterministic gate. It fails while a question is unanswered, when nothing is approved, or when `grapes.md` changed after approval.
- **handover**: the approved grapes become beads tasks; the original Jira story is synced.
- **implement**: james does one grape per iteration, fresh context. A grape reality disagrees with is marked **blocked**, not improvised. When only blocked work is left the story **parks** for a human instead of looping.
- **verify / fix / confirm**: jessie proves it, james fixes, jessie confirms. A broken change cannot reach the PR.
- **pr / report / retro**: stacked PRs per grape plus a roll-up, a report of what happened, and what the team learned.

Side workflows: **team-rocket-prove** (opt-in proof of the riskiest assumption), **team-rocket-review** (PR review comments become approvable `R` subtasks; approved ones resolve on the existing PR, `reply-only` means no code), **team-rocket-dev-done** (nothing is owed).

## KiroCrew app

`interfaces/kirocrew/` is a [KiroCrew](https://kiro.dev/crew/) App Kit app: 22 skills (one per step, generated from `core/steps`), three agents (Meowth, Jessie, James), a Timeline page, and in-gateway routes. It runs on its own: no Archon, no beads server, no code from KiroCrew core.

```bash
make build                                  # regenerate skills/agents and build the UI (dist is committed)
kirocrew app install "$PWD/interfaces/kirocrew"   # no registry needed: a local path
kirocrew app enable team-rocket             # a third-party app needs trusting in the dashboard's App Store
```

What the Timeline does: start a story from a Jira key or a description; one pipeline per story with play, pause and resume at the step it stopped on; answer the planning questions inline; approve the current plan (owner only); stories that park on blocked work show why; recurring review themes appear as learning proposals to approve or reject.

Native KiroCrew features it reuses, and the one it does not:

| Need | Used |
|---|---|
| Codebase and doc search | `local_knowledge_search` (the embeddings knowledge layer), named in `discover` |
| Lessons | `learn_add` from `retro`; an approved proposal is saved through `POST /api/lessons` |
| Crew | the three agents, run through `ctx.turns` under the host's tool gate, admission and approvals |
| Jira credentials | **not native**: KiroCrew has no Jira connector (`connections/vendors` has github, microsoft, zoom), so `tr.py jira` reads `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN` |
| Auto-improvement | not used: it is a repo metric loop and is leaving core; learning goes through lessons instead |

Agents work in a clone under the app's data directory (`{APP_DATA}/work/<story>`), because App Kit confines an app's agent turns to its own data directory.

## Claude Code plugin

`interfaces/claude/` is a Claude Code plugin: 22 skills (generated from `core/steps`), the three roles as subagents (`meowth` and `jessie` on `opus`, `james` on `sonnet`), six slash commands, and a hook. It needs nothing from Archon or KiroCrew.

```bash
make build
claude --plugin-dir interfaces/claude          # or install it from a marketplace
```

| Command | Does |
|---|---|
| `/team-rocket:plan <story>` | gather through grapes; stops at the approval gate |
| `/team-rocket:implement <id>` | approval gate, handover, build loop, verify, fix, confirm, PRs, report, retro |
| `/team-rocket:review <pr>` | review comments become approvable subtasks; approved ones resolve on the PR |
| `/team-rocket:prove`, `/team-rocket:dev-done` | the opt-in proof and the nothing-owed check |
| `/team-rocket:proposals` | approve or reject learning proposals; approved ones are saved to auto memory |

Native Claude Code features it reuses: subagents with a fresh context per step (jessie's critique never runs in the author's context), agent teams for the build loop when `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` (experimental, interactive sessions only), auto memory for approved lessons, `bin/` on PATH for `tr.py`, and the project's own `gh`/Jira MCP for tracker access. A `PreToolUse` hook denies any Bash command that runs `tr.py approve`: approval stays the human's act. The hook is a tripwire for the honest mistake; the real guarantee is that the approval gate hashes the plan.

## A grape

A grape is a task one implement iteration finishes: one logical change, 1 to 3 small commits. Planning splits work until everything is a grape.

## Where things live

| What | Where |
|---|---|
| Planning docs (story, discovery, design, critique, spec, questions, grapes, approval, report) | `.team-rocket/stories/<story>/` in your project |
| Work state (grapes, review subtasks, blocked, approvals mirrored as comments) | beads |
| The original story | Jira, synced back by `tr.py jira` |

## Install (Archon)

1. Install Archon: `brew install coleam00/archon/archon` and set `CLAUDE_BIN_PATH` to your Claude Code binary. Install [beads](https://github.com/steveyegge/beads).
2. Copy this repo's `.archon/` into your project root.
3. Write the absolute path of your beads database into `.archon/team-rocket/beads-dir` (see `beads-dir.example`).
4. For Jira set `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN`.
5. Check: `archon doctor`, then `archon validate workflows`.

## Run

```bash
archon workflow run team-rocket-plan "PROJ-123"      # plan; ends with questions.md + grapes.md
$EDITOR .team-rocket/stories/PROJ-123/questions.md   # your answers
python3 .archon/team-rocket/tr.py approve PROJ-123   # your approval
archon workflow run team-rocket-implement "PROJ-123"
archon workflow run team-rocket-review "<pr-url>"    # after review comments land; rerun after approving R subtasks
archon workflow run team-rocket-dev-done "PROJ-123"
```

## How the team learns

`retro` records what the plan got wrong. `review` quotes every human review comment as a subtask and files recurring themes as proposals to change `opinions.md`, `failure-modes.md` or a step. Proposals are reviewed by a human before they land.

## Develop

```bash
make validate                          # drift check, unit tests, YAML, shellcheck, archon validators
make build                             # regenerate .archon/ and interfaces/kirocrew/, rebuild the UI
cd evals && npm install
npm run eval:gates                     # deterministic, no key
ANTHROPIC_API_KEY=... TR_EVAL_MODEL=... npm run eval:archon   # LLM-judged steps
```

## Requirements

- [Archon](https://github.com/coleam00/Archon) with Claude Code
- [beads](https://github.com/steveyegge/beads) (`bd`)
- `glab` or `gh` for the PR step
- Python 3.9+ for `tr.py` (stdlib only)
