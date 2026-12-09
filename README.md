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
interfaces/kirocrew/         the KiroCrew App Kit app: the Story Board's Timeline screens (ui/src/board), the pipeline engine, routes (backend/engine.py, routes.py, board_api.py)
  skills/ agents/ backend/tr.py backend/pipeline.json   GENERATED from core/ (python3 scripts/build_kirocrew.py)
  ui/                        the Timeline (Vite; dist/ is committed and checked in CI)
interfaces/claude/          the Claude Code plugin: commands (command-src/), hooks (guard.py, review_scope.py), plugin.json
  skills/ agents/ commands/ rules/ bin/   GENERATED from core/ (python3 scripts/build_claude.py)
.archon/                    GENERATED from core/ + interfaces/archon/ (python3 scripts/build_archon.py)
scripts/                    build_archon.py, build_kirocrew.py, build_claude.py (all have --check), validate.sh
evals/                      Inspect AI: step-prompt evals (tasks.py), shared cases, per-interface prompts
tests/                      unit tests for tr.py, plus the deterministic gate cases (test_gate_cases.py)
```

A step's prompt text exists once, in `core/steps/`. `.archon/` is generated and committed (Archon finds it from the repo root; you install by copying it). Edit `core/`, then `python3 scripts/build_archon.py`; `make validate` fails if `.archon/` drifted.

## The flow

```
gather → discover → groom → challenge → reconcile → design → critique → revise → specs → grapes     team-rocket-plan
   you: answer planning/questions.md, then  python3 .archon/team-rocket/tr.py approve <story>
approval → handover → implement (loop) → verify → fix → confirm → pr → report → retro    team-rocket-implement
```

- **gather**: Jira key or description in; a work item (`story.md` with numbered acceptance criteria, the linked Jira and Confluence content saved under `wiki/`) and a beads epic out.
- **discover / groom**: meowth finds sources through `tr wiki` and `tr path`, reads the wiki and the code, and writes cited findings, decisions and assumptions, then scope and increments. Every decision is DECISION / REASON / EVIDENCE / REJECTED.
- **challenge / reconcile**: jessie attacks the *understanding* (WHY, WHAT, discovery, scope) before any design exists: she opens every citation, hunts for what was not read, and runs a pre-mortem. meowth answers each finding; a gate reads the answers.
- **design**: meowth drafts the HOW, with each acceptance criterion mapped to the element that delivers it.
- **critique / revise**: the same adversary attacks the design. A review that finds nothing must still list what it attacked.
- **specs / grapes**: behaviours and test cases first (each row covers acceptance criteria); then grape-sized tasks (each pins spec rows). The plan ends here.
- **approval**: a deterministic gate. It fails while a question is unanswered, when nothing is approved, or when `planning/grapes.md` or anything in `specs/` changed after approval. `tr approve` itself refuses until `tr gate plan` passes.

The machine checks on the plan (`tr gate review`, `tr gate trace`, `tr gate plan`) never take an agent's word that it is done:

- every review finding needs a disposition: `ACCEPTED: <what changed>`, `REJECTED: <evidence>` (never for a BLOCKER), or `ESCALATED: Q<n>` to a question the human must answer;
- every acceptance criterion is covered by a spec row, every spec row covers a criterion (else it is scope creep), and every spec row is pinned by a grape.
- **handover**: the approved grapes become beads tasks; the original Jira story is synced.
- **implement**: james does one grape per iteration, fresh context. A grape reality disagrees with is marked **blocked**, not improvised. When only blocked work is left the story **parks** for a human instead of looping. The loop's own "done" token is a claim: `tr gate build` reads beads and git before anything is verified or shipped (see `core/layout.md`).
- **verify / fix / confirm**: jessie proves it, james fixes, jessie confirms. A broken change cannot reach the PR.
- **pr / report / retro**: stacked PRs per grape plus a roll-up, a report of what happened, and what the team learned.

Side workflows: **team-rocket-prove** (opt-in proof of the riskiest assumption), **team-rocket-review** (PR review comments become approvable `R` subtasks; approved ones resolve on the existing PR, `reply-only` means no code), **team-rocket-dev-done** (nothing is owed).

## Layout

```
<projects-root>/
  <project>/
    repos/<repo>/              clones the work is done in
    work-items/<KEY>/
      story.md                 WHY and WHAT (numbered acceptance criteria); frontmatter
      wiki/*.md                localised Confluence / Jira / docs, one page per file, with a summary line
      planning/                discovery, scope, challenge, design, critique, questions, grapes, approval
      specs/*.md               the generated behaviours and tests
```

Every markdown file starts with frontmatter, so a harness can find things without reading them:
`tr index` (JSON of everything), `tr wiki <KEY> [--grep term]`, `tr path <KEY> <part>`, `tr lint`.
The format is in [`core/layout.md`](core/layout.md).

## A grape

A grape is a task one implement iteration finishes: one logical change, 1 to 3 small commits. Planning splits work until everything is a grape.

## Where things live

| What | Where |
|---|---|
| Work items: `story.md`, `wiki/`, `planning/`, `specs/` | `.team-rocket/projects/<project>/work-items/<KEY>/` (root: `TR_PROJECTS` or `--root`) |
| Repos the work happens in | `.team-rocket/projects/<project>/repos/<repo>/` |
| Work state (grapes, review subtasks, blocked, approvals mirrored as comments) | beads |
| The original story | Jira, synced back by `tr.py jira` |

## Install (Archon)

1. Install Archon: `brew install coleam00/archon/archon` and set `CLAUDE_BIN_PATH` to your Claude Code binary. Install [beads](https://github.com/steveyegge/beads).
2. Copy this repo's `.archon/` into your project root.
3. Write the absolute path of your beads database into `.archon/team-rocket/beads-dir` (see `beads-dir.example`).
4. For Jira set `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN`.
5. Check: `archon doctor`, then `archon validate workflows`.
6. Archon writes `.archon/artifacts/` and `.archon/logs/` into the project when a workflow runs, and the work items live in `.team-rocket/`. Decide what to commit: the work items are the audit trail, the Archon run files are not (this repo's `.gitignore` lists all three).

## Run

```bash
archon workflow run team-rocket-plan "PROJ-123"      # plan; ends with planning/questions.md + planning/grapes.md
$EDITOR .team-rocket/projects/<project>/work-items/PROJ-123/planning/questions.md   # your answers
python3 .archon/team-rocket/tr.py approve PROJ-123   # your approval
archon workflow run team-rocket-implement "PROJ-123"
archon workflow run team-rocket-review "<pr-url>"    # after review comments land; rerun after approving R subtasks
archon workflow run team-rocket-dev-done "PROJ-123"
```

## Migrating from v2

v2 kept a story in `<TR_STORIES>/<KEY>/{story,questions,grapes,approval}.md`. v3 uses the work-item layout above, and `TR_STORIES` is gone.

```bash
python3 .archon/team-rocket/tr.py migrate <old-stories-dir> --project <project> --dry-run
python3 .archon/team-rocket/tr.py migrate <old-stories-dir> --project <project>
```

Each story keeps its beads epic, external id, questions and grapes and lands in `planning`. The v2 `approval.md` is dropped because it hashed only `grapes.md`: add `AC` ids, a `specs/spec.md` with a Covers column and `- Spec:` lines on the grapes, then `tr gate plan <KEY>` and `tr approve <KEY>`.

## Story status

`draft -> planning -> approved -> building -> done`, moved only by the tool: `tr approve` sets `approved` (after the plan gate), `tr set <KEY> status building` needs an intact approval, `done` needs the dev-done gate. Editing `grapes.md` or `specs/` after approval makes the next `gate approval` drop the story back to `planning`. The workflows do these steps; agents never hand-edit `status`.

## Reviewer independence

The three amigos (`amigo-product`, `amigo-dev`, `amigo-test`) read the finished plan on `@reviewer`, and every grape is reviewed by `@verifier` before it may close. `verify` and `confirm` review code the same way: they run on `@verifier` (claude/opus), `implement` and `fix` on Archon's `medium` tier, and the same test enforces it. `challenge` and `critique` run in a fresh context, so they never see the author's reasoning, and on the `@reviewer` alias, so not on the author's model. The authors use Archon's `large` tier (claude/opus by default); `.archon/config.yaml` defines `@reviewer` as claude/sonnet. `tests/test_reviewer_independence.py` fails if the two ever resolve to the same model.

A different model version still shares much of its training. For blind spots that differ more, point the alias at another provider: `archon ai alias set @reviewer <provider> <model>`. If your project already has a `.archon/config.yaml`, merge the `aliases:` block into it instead of overwriting.

## How the team learns

`retro` records what the plan got wrong. `review` quotes every human review comment as a subtask and files recurring themes as proposals to change `opinions.md`, `failure-modes.md` or a step. Proposals are reviewed by a human before they land.

## Develop

```bash
make validate                          # drift check, unit tests, YAML, shellcheck, archon validators
python3 scripts/build_archon.py        # regenerate .archon/ after editing core/
python3 -m unittest discover -s tests   # tr.py unit tests + the 16 gate cases on every copy of tr.py (no model, no key)

# Step-prompt evals (Inspect AI, Python 3.10+, a model you choose, your provider's key): see evals/README.md
cd evals && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/inspect eval tasks.py@steps --model <provider/model> [-T step=challenge] [-T split=dev] [-T epochs=3]
.venv/bin/inspect view                 # the local viewer
```

## Requirements

- [Archon](https://github.com/coleam00/Archon) with Claude Code
- [beads](https://github.com/steveyegge/beads) (`bd`)
- `glab` or `gh` for the PR step
- Python 3.9+ for `tr.py` (stdlib only)

## Claude Code plugin

`interfaces/claude/` is a Claude Code plugin over the same core. Try it in place with
`claude --plugin-dir interfaces/claude`; the commands are namespaced `/team-rocket:`.

| Command | What it runs |
|---|---|
| `/team-rocket:plan <key or description>` | gather ... grapes, the three amigos, `tr gate plan`; stops at the human approval gate |
| `/team-rocket:implement <id>` | approval gate, handover, the implement loop with a review per grape, verify, fix, confirm, ship gate, PR, cites gate, report, retro |
| `/team-rocket:dev-done <id>` | the dev-done gate, then `done` |
| `/team-rocket:prove`, `/team-rocket:review`, `/team-rocket:proposals` | the optional proof, the PR review round, learning proposals into memory |

The session is the lead. It runs each step as a skill in a fresh subagent (meowth plans, james builds, jessie reviews)
and runs every gate itself, so it believes an exit code and never a subagent's word.

- Work items live under `.team-rocket/projects/<project>/work-items/<KEY>/` in the repository, `tr` is the plugin's
  `bin/tr.py`, and beads (`bd`) holds the work.
- A subagent cannot spawn one, so the per-grape review is the lead's: an implement iteration ends with
  `GRAPE_REVIEW=<task id>`; the lead dispatches jessie in review mode, james to answer, jessie in confirm mode, then
  `tr gate grape-review`. `hooks/review_scope.py` snapshots git before and checks after, so a reviewer that edited
  anything outside `planning/` is refused. It is a check the lead runs: Claude Code cannot scope one subagent's writes.
- Independence is by pinned model: the agents carry `model: sonnet` (meowth, james) and `model: opus` (jessie), the
  reverse of Archon's plan side and the same as its build side. `tests/test_claude_independence.py` fails if the
  reviewer's model ever equals an author's. Agents pin an alias, never a model id.
- `hooks/guard.py` (a PreToolUse hook) refuses any Bash command that runs `tr approve`: approval is the human's.

## KiroCrew app

`interfaces/kirocrew/` is an App Kit app over the same core. Install it from a local path (`kirocrew app ...`).
One install is one team-rocket project: `<app data>/projects/default/{repos,work-items/<KEY>}`, and a story's clone is
`repos/<KEY>`. `backend/engine.py` runs `backend/pipeline.json`, one agent turn per node, and decides every advance from `tr` gates,
never from what an agent says. That file is `core/pipeline.json` with the steps one agent does back to back folded into
single nodes (`interfaces/kirocrew/compose.json`): `analyze` (discover, groom), `specify` (specs, grapes) and `wrap-up`
(report, retro, dev-done). A review boundary is never folded, so an author never reviews their own work. The parts stay
the source and are tested one by one; `scripts/build_kirocrew.py` composes them into the node's skill. Archon and the
Claude plugin keep the fine-grained steps. The board shows each step by its SDLC name and groups them into stages
(`graph.labels` and `graph.stages` in `core/pipeline.json`).

- A grape review is a turn the engine runs: the implement iteration ends with `GRAPE_REVIEW=<task id>`; the engine runs
  jessie in review mode, an author turn that answers her findings, jessie in confirm mode, then `tr gate grape-review`.
- The agents carry `model: auto`, so the reviewer is a different agent (jessie) from the authors (meowth, james), not a
  different pinned model; `tests/test_kirocrew_independence.py` enforces that and fails if a pinned model ever matches.
- Create a story from the Timeline with a Jira key or a description, plus the repository to clone (a path or URL).
- The Timeline answers questions (`tr answer`), approves the plan (owner only), plays and pauses each story, and decides
  learning proposals into native lessons. Once a story is done it can also process a PR's human review comments
  (review-collect, review-apply, then the dev-done gate), outside the main pipeline.
