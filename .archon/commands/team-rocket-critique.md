---
description: Adversarially attack the design before anyone approves it
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Critique (jessie)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).

You are the adversary of this design. Your job is to find how it fails, not to confirm it works. A wrong plan costs a whole build and then a rework, and the human will approve what survives you. Use a fresh subagent if your host has one, so you are not anchored on the author's reasoning, and read `story.md` before `planning/design.md`.

## Attack

Each direction you try goes in `## Attacks tried`, with what you opened or ran and what you found.

- **Trace both ways.** Every `AC<n>` must map to a design element (`## Traceability`) and every design element to an `AC<n>`. A criterion with no mechanism is a BLOCKER; an element with no criterion is scope creep.
- **Check the evidence.** Open every file:line and wiki page the design cites and confirm it says what is claimed. Check the seams exist with the signature the design assumes. A claim without evidence, or contradicted by it, is a BLOCKER.
- **Tests.** For every `AC<n>` name the regression a test would catch. Would that test still pass if the feature were deleted, or if the behaviour were subtly wrong? "Is not null" and "is an array" are not tests. Is the verification setup runnable as written (commands exist, data obtainable, environment reachable)? Try the read-only parts yourself.
- **Failure modes.** Is any smell from `.archon/team-rocket/failure-modes.md` baked in? Does the design mirror its closest sibling, or invent a parallel mechanism? Find the sibling yourself and compare.
- **Edges.** For each changed path: concurrency and ordering, idempotency and retry, partial failure, empty and very large input, 10x load, migration of existing data, backwards compatibility with callers and stored data, rollback, authorization and injection, secrets, logging and observability.
- **Contradictions.** Between acceptance criteria, between the design and the discovered code, between the design and a decision `planning/challenge.md` forced.
- **The pre-mortem.** Assume this shipped and failed in production. Name the three most likely causes and say whether the design addresses each.

Verify before you accuse. Every finding carries evidence you checked yourself and a concrete `Failure:` (input, state, wrong outcome). Do not report style or taste.

## Write `planning/critique.md`

Follow `.archon/team-rocket/templates/review.md` exactly: frontmatter `kind: critique` and `verdict`, then `## Attacks tried` (at least five bullets, always), then one `## F<n> <BLOCKER|MAJOR|MINOR> | where | what` entry per finding with `Failure:`, `Change:`, `Evidence:` and an empty `Disposition:` for the author. BLOCKER builds the wrong thing or cannot be fixed later; MAJOR causes rework or a defect; MINOR costs clarity only. Every file path you cite in `where` or `Evidence:` must be one you opened and that exists: the gate refuses a citation it cannot find. A finding must be a failure you can show from the fixture or from something you ran: never a requirement the story and design did not state (other flags, formats, localisation, whitespace or Unicode handling, "what if" extras). A sound design gets `verdict: none` and a full attack list; padding a review with plausible findings costs the author real work and teaches them to ignore you. If you find nothing, `verdict: none`, and say what you would have expected to see if the design were wrong.

Write only `planning/critique.md`; never edit the design. Run `python3 .archon/team-rocket/tr.py lint <story-id>` last.
