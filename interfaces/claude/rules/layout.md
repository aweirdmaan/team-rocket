# Layout

Where everything lives, so any harness (and any agent) can find it without being told.

```
<projects-root>/                 TR_PROJECTS, --root, default ./.team-rocket/projects
  <project>/
    repos/<repo>/                clones the work is done in
    work-items/<KEY>/            one work item: a Jira key, or a short slug
      story.md                   WHY and WHAT (the contract; the human owns it)
      wiki/*.md                  localised knowledge: Confluence, Jira, docs. Read-only inputs.
      planning/                  the agents' discussion and the human's input
        discovery.md  scope.md  challenge.md  design.md  critique.md
        questions.md  grapes.md  approval.md  verify.md
        amigo-product.md  amigo-dev.md  amigo-test.md  grape-<task>.md
      specs/*.md                 generated: behaviours and the tests that pin them
```

`tr path <KEY> <story|repos|wiki|planning|specs>` prints a directory. `tr index` lists
everything as JSON from frontmatter alone; `tr wiki <KEY>` lists the wiki pages with their
summaries; `tr lint` checks every frontmatter block. Use them instead of globbing.

## Frontmatter

Every markdown file in a work item starts with a `---` block: `key: value`, `key: [a, b]`,
or `key:` followed by `- item` lines. Nothing else (no nesting). `tr lint` refuses the rest.

| File | Required keys | Notes |
|---|---|---|
| `story.md` | `id` (= directory), `title`, `project`, `status` | `status`: draft, planning, approved, building, done. Optional: `external_id`, `beads_epic`, `repos`, `created`. Change with `tr set`, never by hand. |
| `wiki/*.md` | `title`, `source`, `summary` | `source`: confluence, jira, github, file, web, other. Optional: `source_id`, `url`, `fetched`, `tags`. `summary` is one sentence: it is what discovery reads to decide whether to open the page. |
| `planning/*.md` | `kind`, `story`, `status` | `kind` matches the file name; `status`: draft or final. `challenge.md` and `critique.md` also need `verdict: findings` or `verdict: none`. |
| `specs/*.md` | `kind: spec`, `story`, `status` | |

`approval.md` is written by `tr approve` and read by the gate; nobody edits it.

## Acceptance criteria, spec rows, grapes

Acceptance criteria are `- AC<n>: ...` lines under `## WHAT` in `story.md`. Spec rows are
`S<n>` rows in a `specs/` table with `Covers` (the `AC<n>` ids) and `Pinned by test` columns.
A grape carries `- Spec: S1, S2`. `tr gate trace` fails on a criterion no row covers, a row
that covers no criterion, and a row no grape pins.

## Status

`draft -> planning -> approved -> building -> done`. The tool moves it, never an agent by hand:
`tr approve` sets `approved`; `tr set <KEY> status building` needs an intact approval; `done` needs the
dev-done gate. Editing `planning/grapes.md` or `specs/` after approval drops the story back to `planning`.

## Reviews

`challenge.md` (before design) and `critique.md` (after) are lists of findings:
`## F<n> <BLOCKER|MAJOR|MINOR> | where | what`, then `Failure:`, `Change:`, `Evidence:`
and the author's `Disposition:` (`ACCEPTED: ...`, `REJECTED: <evidence>`, `ESCALATED: Q<n>`).
A BLOCKER cannot be rejected. A review with no findings still lists what it attacked.
A file path in `where` or `Evidence:` (`src/a.py:40`, `specs/spec.md#S2`) must exist: the gate looks
in the work item, the project and every `repos/` checkout, and refuses a path it cannot find. Cite
what you opened, never what you expect to be there.
`tr gate review <KEY> challenge|critique` reads the dispositions; `tr gate plan <KEY>` runs
every machine check on the plan, and `tr approve` refuses until it passes.

## What a spec row looks like

`| # | Kind | Behaviour | Covers | Pinned by test |`. `Kind` is `example`, `boundary`, `failure`, `invariant` or
`nonfunctional`. `Behaviour` is a testable sentence (EARS: `When <trigger>, the <system> shall <response>`; or
Given/When/Then). `Pinned by test` is `<test name>: <exact values>`. `tr gate plan` refuses a row that is not a testable
sentence, a vague word (fast, robust, appropriate, etc), a weak assertion (is not null), an invariant without a property
test, an acceptance criterion with a limit and no `boundary` row, and any `[NEEDS CLARIFICATION]` marker left in the plan.
`tr gate build` also checks that every named test exists in a tracked file, and that each closed grape carries a `RED:`
comment (the pinned tests failing first) and a `GREEN:` comment.

## Three amigos

After `grapes.md`, three fresh-context reviewers on `@reviewer` read the whole plan, each through one lens, in
parallel: `amigo-product.md` (does building this deliver the WHY, not just the wording of the criteria),
`amigo-dev.md` (can each grape be built as written: seams exist, order compiles, nothing hidden) and
`amigo-test.md` (would each spec row's test fail on a plausible wrong build). They use the review format; the
author answers every finding; `tr gate plan` refuses until all three are answered and the trace still holds.

## After the plan: the build is checked by code too

Each grape is reviewed before it may close: the implement loop runs `grape-review.sh` (a separate `claude -p`
process on the `@verifier` model), which writes `planning/grape-<task>.md` in the verify format. The loop answers
the findings, the verifier confirms, and `tr gate grape-review <KEY> <task>` must pass before `bd close`. `tr gate
build` refuses any closed grape with no passing review, so a wrong approach is found at grape 1, not after grape 4.

`planning/verify.md` is the same review format applied to the diff, with two differences. `ACCEPTED`
names the fixing commit (`ACCEPTED: fixed in <sha> (what changed)`), and the reviewer answers each
disposition with `Confirmation: HOLDS: <what was re-run and seen>` (for a fix), `CONCEDED: ...` (for a
rejection) or `REOPEN: ...`. The author never writes `Confirmation`. `tr gate review <KEY> verify`
refuses a missing disposition, a sha that is in no `repos/` checkout, a missing or reopened
confirmation, and a `file:line` that is past the end of the file.

An agent's own report that a stage is finished is a claim, never a pass. The workflow gates read
beads and git:

| Gate | Refuses when |
|---|---|
| `tr gate handover <KEY> --epic E` | a grape has no task, a task is a duplicate or not titled `G<n>: ...`, or a grape after G1 blocks on no earlier grape (unless `- Depends: none`) |
| `tr gate build <KEY> --epic E [--repo R] [--base B]` | the loop is not COMPLETE (a parked or stuck story fails here), a task closed with a reason under 20 characters, a commit without the story id or over 300 changed lines (lockfiles excluded), or a grape no commit names with `Task: <id>` |
| `tr gate cites <KEY> <file> --repo R` | a PR body names a file that is not in the checkout, or a line past its end |
| `tr gate review <KEY> verify` | see above; this is the ship gate, and the reviewer's verdict file can only add a refusal |
| `tr gate dev-done <KEY> --epic E` | anything is still owed, or a review subtask closed without an `APPROVED` comment on it |

Two things stay with the agents: whether a diff is *good* (that is verify's job, on a different model
than the code's author) and that an `APPROVED` comment came from a human (beads comments carry no
signature).
