---
description: Push the branch and open the PRs with the story and evidence
argument-hint: story id
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# PR

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).
```bash
[ -f .archon/team-rocket/beads-dir ] && export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)
```

Delivery shape (human decision): one stacked MR/PR per grape, plus one epic roll-up. A review round pushes to the PRs that already exist and replies in their threads; it never opens duplicates.

1. Identify each grape's commits on the current branch (commit messages carry the task ids; `bd show` each task for its close evidence). Never push to a default branch.
2. For each grape, in dependency order, create a branch at that grape's last commit: `<story>-b0`, `<story>-b1`, ... Push them all.
3. Write each PR body to `$ARTIFACTS_DIR/pr-bodies/<branch>.md` first and run `python3 .archon/team-rocket/tr.py gate cites <story-id> <that file> --repo .` on it. It fails on a file the body names that is not in the checkout. Fix the body, then open the stack (`glab` for GitLab, `gh` for GitHub), reusing any MR/PR that already exists for a branch:
   - the first grape targets the default branch; every later grape targets the previous grape's branch.
   - Title: the grape's beads title, verbatim. Body: what the grape does, its spec coverage, and the verification evidence from its beads close reason. The workflow runs the same gate over every body you wrote after you finish.
4. Never write "complete" or claim an acceptance row proven without checking: diff `planning/grapes.md` against the closed beads tasks and claim only what is closed and evidenced. Open the epic roll-up from the full branch to the default branch: story id + "epic roll-up", the WHY, the acceptance criteria, the sign-off evidence, and an index of the grape PRs in merge order.
5. Comment all PR URLs on the epic, stack order stated.
6. If the story has an external id, post the roll-up URL and status with `python3 .archon/team-rocket/tr.py jira comment <KEY> <file>`. If you skip or fail any step, say so in your final message; never announce a step and silently drop it.
