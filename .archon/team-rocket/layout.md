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
        questions.md  grapes.md  approval.md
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
