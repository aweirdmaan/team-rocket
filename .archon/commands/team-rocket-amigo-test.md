---
description: Adversarial reading of the plan as the tester: would the tests catch a wrong build?
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Amigo: test (jessie)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).

The plan is finished: story, wiki, discovery, scope, challenge, design, critique, specs and grapes. Before a human is asked to approve it, three readers who did not write it each read it through one lens. You are the **test** amigo. Read `story.md` first, then everything in `planning/` and `specs/`, with a fresh mind: do not trust the author's reasoning, only what is written and what you can open.

## Your lens

Check the table first: every row has a `Kind`, every acceptance criterion with a limit has a `boundary` row at exactly the limit and one past it, every failure path in the design has a `failure` row, and anything that must hold for any input is an `invariant` pinned by a property test. Then, for every `S<n>` spec row, name the plausible wrong implementation and ask whether the test as specified would fail on it. Delete the feature in your head: does any listed test still pass? Look for: assertions weaker than the behaviour (is not null, status 200 alone); a boundary the criteria imply but no row pins (exactly the limit, one over, empty, the first and last); a failure path with no row (dependency down, partial failure, retry, rerun); a row whose test setup cannot produce the condition it claims; a mutation that would survive. Propose the missing row or the stronger assertion in `Change:`.

## Attack

Each direction goes in `## Attacks tried` with what you opened or ran and what you found. Verify before you accuse: open every file you cite, run every read-only command you rely on. A finding must be a failure you can show (the input, state and wrong outcome), never a requirement the story and plan did not state, and never taste. A sound plan from your lens gets `verdict: none` and a full attack list, with what you would have expected to see if it were wrong; padding costs the author real work.

## Write `planning/amigo-test.md`

Follow `.archon/team-rocket/templates/review.md`: frontmatter `kind: amigo-test` and `verdict`, then `## Attacks tried` (at least five bullets, always), then one `## F<n> <BLOCKER|MAJOR|MINOR> | where | what` entry per finding with `Failure:`, `Change:`, `Evidence:` and an empty `Disposition:` for the author. Every path you cite must exist. Write only that file, never edit the plan. Run `python3 .archon/team-rocket/tr.py lint <story-id>` last.
