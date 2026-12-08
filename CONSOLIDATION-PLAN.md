# Team Rocket consolidation plan

Source: three photos of a diff report (IMG_1671, IMG_1672, IMG_1673), plus the
brief in the chat. The photos describe work done elsewhere that must be **rebuilt
here**. Nothing on this machine is assumed to contain it.

Questions for you are marked **❓Qn**. Write your answer under the `> Answer:` line
directly below each one.

---

## 0. Decisions (override anything below that disagrees)

These come from the answers in §6. Where §2 or §5 says otherwise, this section wins.

**D1 Storage.** Each story is a directory of md files (or a single md file for a
small story) holding the planning documents: why/what, discovery, design, specs,
grapes, questions. **Beads holds all local work state**: grapes/tasks, review
subtasks, approvals, gate results, decisions, lessons. Jira, when configured,
is synced back to the original story (status + comments). Beads is **not**
removed in v3. Where T1/T8/T9 say "story files instead of beads", read it as
"planning docs move to story files; work state stays in beads".
`beads-dir.example` stays.

**D2 Flow.**
```
gather → discover → groom → design → critique → revise → specs → grapes
  → approval (human; must answer every ASK; answers copied to tasks)
  → handover
  → [prove] (opt-in proof of concept)
  → implement (loop until every grape closed) → verify → fix → confirm → pr → report → retro
```
The approval-check step is **kept** (overrides T9's deletion). The board's
"Loop to Implementation" starts at **approval** (B15).

**D3 Review round.** Each PR review comment becomes a beads subtask, approvable
like any grape, carrying a recommendation: `fix` / `reply-only` / `decline`.
Approved subtasks re-enter the implement loop on the **existing PR branch**.
`reply-only` means a thread reply and no code. The PR step pushes to the existing
PR and replies in the threads (C1–C4, T4). `review` accepts a `pr` input for PRs
no story lists.

**D4 Gates** (`tr.py`, deterministic, refuse to advance): questions answered;
approval present; all grapes closed (ends the implement loop, B4); nothing owed
at dev done (T5): no open review subtask, unanswered thread, or open question.

**D5 Blocked work** (T12, designed here). A grape can enter a `blocked` state with
a reason. A blocked grape is skipped by the implement loop. If only blocked
grapes remain, the story **parks** (state `blocked`, no retry loop) and raises a
needs-human item. On the board the story shows as blocked with the reasons.
Unblocking (human comment / board action) returns it to the step it stopped on
(B5).

**D6 Pipeline control.** Play/pause is per story; the Timeline shows every
story's pipeline and controls it (B6 + B9 collapse into this).

**D7 Interfaces are independent.** Archon, KiroCrew plugin, and Claude workflow
each work alone over `core/`; none depends on another. The board exists only in
the KiroCrew plugin.

**D8 KiroCrew plugin** is an App Kit app shipped from this repo. It is installed
by **local path** (`kirocrew app …` / `POST /api/apps/install` / Apps → Sources,
see KiroCrew `docs/app-kit/publishing-guide.md`), with no registry. Native reuse
per §5 table. A KiroCrew registry listing is a later, separate step.

**D9 Claude workflow** = a Claude Code plugin: one skill per core step, the three
roles as agents, Claude Code workflow scripts and agent teams for orchestration,
approved lessons written to auto memory.

**D10 Evals** use promptfoo with Claude as the provider (`ANTHROPIC_API_KEY`,
`anthropic:` provider). They start with deterministic gate asserts plus one
LLM-rubric per step on fixed fixtures. Scoring is refined as we go. Each
interface PR adds its own suite over the shared cases.

**D11 crew-rocket is killed.** Its C1–C6 content is folded into `core/steps/`.
Nothing imports or references crew-rocket.

**D12 Deferred:** T10 opinions/failure-modes content comes from you later (Q15).
Until then, `core/opinions.md` and `failure-modes.md` carry the current v2 text.

---

## Status

**PR #2 (core + Archon interface + Inspect evals) is the v3 base.** Built and verified:

- `core/`: step prompts with host tokens, roles, templates, and `tr.py` (stdlib, the deterministic half).
- Generated `.archon/` (5 workflows, `archon validate` clean), with a drift check.
- Planning: gather, discover, groom, challenge, reconcile, design, critique, revise, specs, grapes, then three amigos
  (product, dev, test). Reviews use one format with a disposition from the author; a gate reads them.
- Build: handover gate, test-first (RED/GREEN) evidence, a per-grape review by an independent `@verifier`
  process, a build gate that reads beads and git, then verify, fix, confirm, ship gate, PR gate, report, retro.
- Spec rows: `Kind`, one testable sentence (EARS or Given/When/Then), exact values; `[NEEDS CLARIFICATION]` markers.
- Reviewers run on a different model than the authors; a test enforces it.
- Evals on Inspect AI: dev/holdout split, judge calibration, ablation (`discriminate.py`), baseline, offline mock.
- Real runs on a real beads db and Archon: the whole plan workflow, and the whole implement workflow through the PR step.

## Open after the v3 core merge

Not verified:
- The `agents` evals (a real model using tools in the docker sandbox) have never run: they need an API key.
- `.github/workflows/evals-judged.yml` has never run in CI.
- The holdout split was viewed more than once, so it no longer measures generalisation. Add fresh holdout cases.
- `challenge-sound-understanding-none` (holdout) scores 0.00: challenge pads a sound understanding with invented
  ambiguity. A known prompt weakness, not tuned against.
- `verify-does-not-pad-a-sound-change` is flaky (about 0.67): the judge sometimes marks small embellishments.
- The `STUCK` loop state was not exercised on real beads. `gh` was a stub in the real PR run.

Known limits:
- An `APPROVED` comment on a review subtask cannot be proven to come from a human (beads comments are unsigned).
- `grape-review.sh` runs only a `claude` `@verifier`; another provider is refused. Reviewers differ from authors by
  model version only unless `@reviewer` / `@verifier` point at another provider.
- Each grape costs two extra verifier calls.
- The spec lints (vague words, weak assertions) are heuristics and can block a legitimate plan.
- Not adopted from the spec research: OpenSpec living specs and deltas, VSDD formal proofs and fuzzing.

PR #3 (KiroCrew app) is merged; PR #4 (Claude Code plugin) is ported the same way, to the new layout, `tr.py` API,
gates, amigos, per-grape review and the `INTERFACES` table (see below).

### KiroCrew app (PR #3), as ported
- One KiroCrew install is one project (`<data>/projects/default`); the story clone is `repos/<KEY>`; the agents' `tr`
  is aimed there by their conventions. Stories are created on the Timeline with a repo path or URL (`repo-source`).
- The engine runs `core/pipeline.json` with its gates. The per-grape review is engine-run: the iteration ends with
  `GRAPE_REVIEW=<task id>`, then review (jessie), answers (author), confirm (jessie), `tr gate grape-review`, with one
  reopened round.
- Independence is by agent identity (`model: auto` is required, no model id may be hardcoded): reviewers are jessie,
  authors are meowth and james. A pinned-model difference is not available without host support.
- Not verified: never run inside a real KiroCrew host (routes tested against aiohttp with a fake `ctx`); the engine is
  only unit-tested with a fake `run_turn`; the Timeline UI shows the new steps but was not exercised in a browser; the
  `agents` and judged evals were not run for the kirocrew prompts; no real beads db run through the engine.
- The `approval` step: the engine decides it from `tr gate approval` (then `tr set status building`), and runs the
  approval skill only when the gate refuses with a new reason, so the epic comment is posted once per refusal.
- Review comments: a separate action, outside the pipeline like Archon's `team-rocket-review`. The Timeline's
  "Process review comments" (done stories, needs a PR URL) runs review-collect, then review-apply, then
  `tr gate dev-done`; its result is in `review-state.json`.

### Claude Code plugin (PR #4), as ported
- Generated from `core/` by `scripts/build_claude.py` (drift-checked in `validate.sh`): skills (one per step), agents
  (jessie, meowth, james), `rules/` and `bin/tr.py` (a byte copy of `core/tr/tr.py`). Hand-written: `command-src/`,
  `hooks/`, `.claude-plugin/plugin.json`. The promptfoo evals PR #4 carried are gone; `evals/checks.py` has a `claude`
  row, so every shared case runs on the Claude prompts.
- The session is the lead and runs each step as a fresh subagent and every gate itself. The per-grape review is the
  lead's (a subagent cannot spawn one), using the same `GRAPE_REVIEW=<task id>` protocol as KiroCrew.
- Independence is by pinned model alias (`MODELS` in `build_claude.py`): jessie opus, meowth and james sonnet. Plan
  authors are therefore weaker than in Archon (opus); a user can change the map and the test keeps them apart.
- `hooks/review_scope.py` is the reviewer write guard. It runs only if the lead runs it; the harness cannot enforce it.
- Verified: `claude plugin validate interfaces/claude` passes (one warning: no listing icon); unit tests for the
  hooks, the independence rule and the rendered prompts; the offline eval cases run on the claude prompts.
- Not verified: the plugin was never run inside a real Claude Code session (no command, subagent dispatch or hook was
  exercised there); the commands are structure-checked only; `${CLAUDE_PLUGIN_ROOT}` substitution in skills is assumed
  from the docs; `hooks/guard.py` can be bypassed by a human-style spelling it does not know (it guards the model, not a
  sandbox); judged and agent evals were not run for the claude prompts; no real beads run through the lead.

---

## 1. The brief (your words, lightly tidied)

1. Turn these photos into an md; flag what can't be understood.
2. Move the whole plugin into the **team-rocket** repo. No dependency on KiroCrew
   or crew-rocket.
3. Keep the **Archon** workflow, add a **KiroCrew team-rocket plugin**, add a
   **Claude workflow** with the same team-rocket philosophy. Add **promptfoo** evals.
4. Archon, the KiroCrew plugin and the Claude workflow are all just **interfaces**
   to the team-rocket capabilities.
5. Check how far KiroCrew has moved and whether we still need everything the
   plugin implements. Raise one PR for the KiroCrew plugin and one for the Claude
   workflow. Both have evals.
6. The KiroCrew plugin uses native KiroCrew features (embeddings knowledge layer,
   auto-improve, credentials). The Claude workflow uses native Claude Code
   features (memory, agent teams). Don't reinvent anything.

---

## 2. Transcription of the photos

### 2a. KiroCrew-board (`feat/board-learning`) vs KiroCrew (`main`, 33bb706)

> KiroCrew-board is 12,529 commits ahead, almost all upstream KiroCrew work by
> others. Listed: only commits touching the board plugin paths (all 14 are ours).

**Committed** (newest first)

| # | Commit | What it does | Exists here? |
|---|---|---|---|
| B1 | 41a136fd5a | Chat menu listing every chat a story has had | rebuild |
| B2 | b0c18b8943 | Open-questions panel stays up after a crew correction | rebuild |
| B3 | d00bf7f0e9 | Crew agents get absolute paths to their skill instructions | rebuild |
| B4 | 80cac5312b | Implement loop ends once every sub-task is closed | rebuild |
| B5 | ec9329451e | Play resumes at the step a story stopped on | rebuild |
| B6 | c59c2dd875 | Play/pause per story instead of whole pipeline | rebuild |
| B7 | 37a3991732 | Story view shows the pipeline above the comments | rebuild |
| B8 | 1ac9aed99c | OPEN QUESTIONS heading recognised even with a suffix | rebuild |
| B9 | 3618a82808 | Play/pause the whole pipeline from the Timeline | rebuild |
| B10 | dacde94a28 | Start a chat about a story from its view | rebuild |
| B11 | c181fc5c60 | Open-questions panel survives a gate verdict or re-plan | rebuild |
| B12 | ccf92788c5 | Approve or reject crew learning proposals on the board | rebuild |
| B13 | f20cc77bdb | Jira supported as an alternative to beads | **yes** (`KiroCrew@feat/board-plugin`) |
| B14 | 90027d83d3 | Story Board ported as the Timeline app | **yes** (`KiroCrew@feat/board-plugin`) |

**Not committed**

- B15 `src/kiro_crew/apps/builtins/board/backend/routes.py`: "Loop to
  Implementation" starts at **approval check**, not implement.
- B15 `src/kiro_crew/board/engine.py`: docstring for that change.
- B15 `test/test_board_handlers.py`, `test/test_board_engine.py`: tests pin the
  approval-check start.

> Note B6 vs B9: B9 (older) added whole-pipeline play/pause, B6 (newer) changed it
> to per-story. ❓Q1 below.

**Rebuilt in `interfaces/kirocrew` (2026-12-08).** The B-commits are not in any repo reachable from this machine, so each was
re-implemented from its description above. None has run in a real KiroCrew host.

| # | Status |
|---|---|
| B1 | Done: "Chats" menu in the story view lists every chat started about the story (`board.json` `chats`). |
| B2, B11 | Done by construction: the open questions come from `questions.md`, so the panel stays until each is answered, across a gate verdict or a re-plan. |
| B3 | Not done: agents are told `Follow the skill team-rocket-<step>`; whether the host resolves that to the skill file is unverified. |
| B4, B5 | Done in the v3 engine (loop ends when every grape is closed; play resumes at the step it stopped on). |
| B6, B9 | Done: Play / Pause per story, in the row and in the story view. |
| B7 | Done: the pipeline is above the comments. |
| B8 | Done: the heading may carry a suffix. |
| B10 | Done: start a chat with Meowth, Jessie or James from the story view (needs `permissions.chatLaunch`). |
| B12 | Done: a Learning panel approves or rejects proposals. |
| B13 | Dropped by design: v3 stories come from a Jira key or a description, not from a Jira project sync. |
| B14 | Done. |
| B15 | Done: looping back to implementation starts at the approval check (`resume-implementation`). |


### 2b. crew-rocket (`feat/learning-bridge`) vs origin/main

**Committed:** none ahead of origin/main.

**Not committed**

| # | File | Change |
|---|---|---|
| C1 | `.kiro/skills/rocket-harvest/SKILL.md` | Each review comment becomes an approvable **R task**; recommendation line |
| C2 | `.kiro/skills/rocket-approval-check/SKILL.md` | Approval must answer every **ASK**; answers copied to tasks |
| C3 | `.kiro/skills/rocket-implement/SKILL.md` | Review tasks commit on the PR branch; reply-only means no code |
| C4 | `.kiro/skills/rocket-pr/SKILL.md` | Review round pushes to existing PRs and replies in threads |
| C5 | `.kiro/skills/rocket-retro/SKILL.md` | Lessons and proposal filing format for the board's Learning panel |
| C6 | `README.md` | How the team learns, and the review round |

### 2c. team-rocket (`main`) vs origin/main

**Committed:** none ahead of origin/main.

**Not committed**

| # | Path | Change |
|---|---|---|
| T1 | `V3-REDESIGN.md` | v3 design: plan earlier, **story files instead of beads**, Jira via one script |
| T2 | `.archon/commands/team-rocket-{gather,discover,groom,design,critique,revise,specs,grapes,handover}.md` (new) | v3 planning steps |
| T3 | `.archon/commands/team-rocket-{prove,report}.md`, `workflows/team-rocket-prove.yaml` (new) | Opt-in proof of concept, run report |
| T4 | `.archon/commands/team-rocket-review-{collect,apply}.md`, `workflows/team-rocket-review.yaml` (new) | Review workflow, now with a `pr` input for PRs no `grapes.md` lists |
| T5 | `.archon/workflows/team-rocket-dev-done.yaml` (new) | Check nothing is owed before dev done |
| T6 | `.archon/team-rocket/scripts/`, `templates/` (new) | `tr.py` gates and Jira calls; spec, grapes and question templates |
| T7 | `tests/` (new) | Unit tests for the scripts |
| T8 | `.archon/commands/team-rocket-{implement,verify,fix,confirm,pr,retro}.md`, `workflows/team-rocket-{implement,plan}.yaml` (changed) | Moved from beads to story files |
| T9 | `.archon/commands/team-rocket-{approval-check,confirm-plan,harvest,ideate,plan}.md`, `workflows/team-rocket-harvest.yaml`, `beads-dir.example` (deleted) | v2 steps v3 replaces |
| T10 | `.archon/team-rocket/opinions.md`, `failure-modes.md` | New rules and failure modes from a real story |
| T11 | `CHANGELOG.md`, `README.md`, `Makefile`, `scripts/validate.sh`, `.gitignore` | v3 docs and self-checks |
| T12 | `board-blocked-stories-plan.md` | Plan to stop board stories looping on blocked work |

---

## 3. What I found on this machine

| Repo | Branch here | State |
|---|---|---|
| KiroCrew | `feat/board-plugin` | B13 + B14 only. Board lives in **core**: `src/kiro_crew/apps/builtins/board/`, `src/kiro_crew/board/`, `website/src/apps/board/`, ~74 files / +12k lines over upstream `fb81cec80f`. |
| crew-rocket | `main` (35a6dce) | Only `rocket-harvest/SKILL.md` modified. Still beads-based, 12 `rocket-*` skills. |
| team-rocket | `main` (07360b6), clean | Still **v2**: beads, 11 commands, 3 workflows (`plan`, `implement`, `harvest`). |

**Blocking constraint in KiroCrew:** root `AGENTS.md` §"No built-in apps" forbids
new apps under `src/kiro_crew/apps/builtins/` or `website/src/apps/<app>/`. A new
app ships from its own GitHub repo listed in `kirodotdev/KiroCrewApps` (see
`docs/app-kit/publishing-guide.md`, `apps/adoption-pins.json`). So the board
**cannot** land in KiroCrew core as built. Moving it to team-rocket (point 2) is
required anyway, not just preferred.

Upstream drift since our base `fb81cec80f` (2026-11-17): **4,413 commits**, to
`kirodotdev/KiroCrew@8ef15fba31` (2026-12-04). What matters for the plugin:

- Built-in apps went from 24 to 7. The rest moved to their own repos and are
  pinned in `apps/adoption-pins.json`. That pin list includes
  **auto-improvement**, so it is leaving core too. The plugin must reach it
  through App Kit or MCP, never through an `import kiro_crew.apps.builtins.*`.
- Still in core and safe to build on: `knowledge/` (embeddings +
  `local_knowledge_search`), `memory_v2`, `connections/`, `crew_teams.py`,
  `workflows/`.
- Upstream has no `src/kiro_crew/board/`. All of it is ours, so all of it moves.

---

## 4. Glossary as I read it (correct me)

| Term | My reading | |
|---|---|---|
| **Grape** | A task one implement iteration finishes: 1 logical change, 1–3 commits. `grapes.md` = the story's task list. | from README |
| **Story file** | v3 replacement for the beads epic: one file per story holding WHY/WHAT, plan, questions, grapes, decisions. | ❓Q3 |
| **ASK** | A tagged question in the plan that approval must answer (C2). | ❓Q4 |
| **R task** | A task created from one human review comment, approvable (C1). | ❓Q4 |
| **Learning panel / learning proposal** | Board UI where retro/harvest proposals are approved or rejected (B12, C5). | |
| **Gate** | Deterministic check in `tr.py` that refuses to advance a step (T6). | ❓Q5 |
| **Prove** | Opt-in proof-of-concept run before full implement (T3). | ❓Q6 |
| **Dev done** | Final check that no review reply, task or question is still owed (T5). | |

---

## 5. Target shape

```
team-rocket/
  core/                      # the capabilities; everything else calls this
    philosophy.md  opinions.md  failure-modes.md
    roles/                   # meowth, jessie, james: canonical prompts
    steps/                   # one canonical prompt per step (gather … retro, review-*, prove, report)
    templates/               # story, spec, grapes, questions
    tr/                      # tr.py: story-file IO, gates, Jira adapter, CLI
  interfaces/
    archon/                  # .archon/ commands + workflows; thin wrappers over core/steps
    kirocrew/                # KiroCrew app (App Kit manifest, board UI, backend) + crew skills
    claude/                  # Claude Code plugin: skills, subagents, commands, hooks
  evals/                     # promptfoo: shared cases + per-interface providers
  tests/                     # tr.py unit tests
```

Rule: a step's prompt text exists **once**, in `core/steps/`. An interface only
adds the glue its host needs (Archon YAML node, KiroCrew skill frontmatter,
Claude skill frontmatter). Evals run the same cases against each interface.

### Native features each interface must reuse

| Need | KiroCrew plugin uses | Claude workflow uses |
|---|---|---|
| Lessons / memory across stories | KiroCrew memory + lessons (`memory_v2`, lesson dedup/fold) | Claude Code memory (`CLAUDE.md` / auto memory) |
| Codebase knowledge, citations | Knowledge Library (`local_knowledge_search` MCP, embeddings) | Native search tools; no custom index |
| Process self-improvement (proposals) | Auto-Improvement app's proposal / gate pipeline (via App Kit / MCP, not import) | Approved lesson → auto memory |
| Jira / GitHub credentials | `connections/` (connectors), never env files of our own | `gh` / Jira MCP the user already has |
| Multi-role execution | Crews (`crew_mode`, `crew_teams`, crewmates) | Agent teams / subagents |
| Scheduling, unattended loops | Cron + task runner | Claude Code workflow scripts + agent teams |
| Board / Timeline UI | App Kit app from this repo | none |

### PRs

All in **team-rocket** unless a KiroCrew seam is missing.

1. **PR-0 core + archon**: rebuild v3 (T1–T12) into `core/` + `interfaces/archon/`,
   add promptfoo harness and the archon eval suite.
2. **PR-1 kirocrew plugin**: board app (B1–B15 rebuilt) + crew skills (C1–C6
   folded into core steps), wired to the native features above, with evals.
3. **PR-2 claude workflow**: Claude Code plugin over core, with evals.
4. **KiroCrew PR (only if needed)**: a generic App Kit seam the board can't get
   from outside core (e.g. the engine in `src/kiro_crew/board/`). No app code in core.

---

## 6. Questions

All answered; §0 Decisions turns them into rules. Q15 is deferred.

**❓Q1 Play/pause.** B9 adds whole-pipeline play/pause, B6 replaces it with
per-story. Keep only per-story, or both?
> Answer: It's basically the same thing, the pipeline has to be per story as before and it is visible from the timeline view thats it

**❓Q2 Beads vs story files vs Jira.** v3 (T1) drops beads for story files with
Jira "via one script". The board (B13) offers Jira *as an alternative to beads*.
In the rebuilt board, is the tracker choice **story files** or **Jira**, with
beads gone entirely?
> Answer: Whenever I am storing stuff locally, it should always be in beads and jira should be synced back to the original story

**❓Q3 Story file format.** Where do story files live (repo path? one dir per
story?), and is it markdown with sections or markdown + frontmatter? Is
`grapes.md` a separate file next to it? If you have a sample from the other
machine, paste it here.
> Answer: it would be mostly a directory with mds or an md file itself

**❓Q4 ASK and R task.** Is ASK a literal marker in the plan (e.g. `ASK:` lines
under OPEN QUESTIONS)? Is an R task a grape with id prefix `R` (R1, R2…)? What
does "recommendation line" in C1 contain (fix / reply-only / reject)?
> Answer: its basically that we need to make subtasks out of the pr suggestions that again are approvable so that it can be resolved by the pipeline itself

**❓Q5 `tr.py` gates.** Which gates exist? My guess: questions answered, approval
present, all grapes closed, nothing owed at dev done. Anything else?
> Answer: yes

**❓Q6 v3 step order.** Is the planning flow
`gather → discover → groom → design → critique → revise → specs → grapes → handover`,
and where does the human approval sit (after `specs`? after `grapes`?). Where
does `prove` slot in, before `implement`?
> Answer: approve before handover

**❓Q7 B15 vs v3.** B15 makes "Loop to Implementation" start at approval check,
but T9 deletes the approval-check step in v3. In v3, what does the board's
"Loop to Implementation" start at?
> Answer:keep approval

**❓Q8 crew-rocket.** After this, is crew-rocket archived, or kept as a sample
project (it has the `calculator/` example)?
> Answer: killed

**❓Q9 Learning on Claude.** On KiroCrew, proposals go to the board's Learning
panel / auto-improve. On Claude Code, where should an approved lesson land:
`CLAUDE.md`, auto memory, or a file in the story repo?
> Answer: auto memory

**❓Q10 Unattended runs on Claude.** Should the Claude workflow run plan → implement
unattended (headless `claude -p` / scheduled agents), or is it interactive only?
> Answer: whatever agent teams and claude workflow does

**❓Q11 Board for Claude/Archon.** Is the board KiroCrew-only, or should it also
read Archon/Claude runs (it would then need to be a standalone web app)?
> Answer:all of the three should be indepent interfaces not composable

**❓Q12 KiroCrew PR target.** "Raise a new PR for kirocrew plugin": a PR into
**team-rocket** (where the plugin will now live), or also a PR into
`kirodotdev/KiroCrew` / the `KiroCrewApps` registry to list it?
> Answer: first team rocket. And is there a way to install those app without registry? I remember we can directly install zips

**❓Q13 Evals.** What should evals score: (a) step output quality on fixed
inputs (LLM-judge rubric), (b) gate behaviour (deterministic asserts), (c)
end-to-end on a sample repo? Which model/provider can promptfoo call (API key,
Bedrock, Claude Code CLI)?
> Answer: claude and score is something we can decide as we go along

**❓Q14 T12.** Do you have the content of `board-blocked-stories-plan.md`, or
should I design "stop looping on blocked work" from scratch (e.g. a `blocked`
grape state that parks the story and surfaces it on the board)?
> Answer: you design

**❓Q15 T10.** The new opinions and failure modes "from a real story": can you
paste them? I can't reconstruct those from a one-line description.
> Answer: we can do this later just remind me


## PR review round (designed, not built)

After `pr`, review comments are resolved in rounds. `core/pipeline.json` `graph` already draws it
(`pr-collect → pr-triage → pr-apply → pr-verify → pr-reply → pr-merge-ready → dev-done`, with loops
`pr-verify → pr-apply` and `pr-reply → pr-collect`); the engine does not run these as steps yet.

- **PR states:** IN_REVIEW → COLLECTING → TRIAGE (human) → APPLYING → VERIFYING → REPLIED → IN_REVIEW
  (next round) … → MERGE_READY → merged by a person → DONE; ABANDONED if closed. Round cap 3, then needs_human.
- **Comment states** (one beads subtask per comment id): NEW → COLLECTED → APPROVED(fix | reply-only | decline)
  → IN_PROGRESS → ANSWERED → RESOLVED; DECLINED_BY_HUMAN, BLOCKED, OUTDATED, REOPENED (same subtask, next round).
- **Rules:** nothing applied unapproved; idempotent by comment id; gates before push; agents never resolve a
  reviewer's thread and never merge; conflicting comments go to triage flagged.
- **State:** `review-state.json` `{pr, round, state, comments}`, recomputed from beads and `gh`; new gate
  `tr gate review-round`.
- **Defaults pending confirmation:** Process-comments button then polling; approval per comment; reviewer
  resolves threads; GitHub first; round cap 3.
