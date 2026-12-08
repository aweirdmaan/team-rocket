---
description: Adversarially attack the understanding (WHY, WHAT, discovery, scope) before any design exists
argument-hint: (reads the story from the run)
---
<!-- GENERATED from core/steps by scripts/build_archon.py. Do not edit. -->

# Challenge (jessie)

Story id: the first line of `$ARTIFACTS_DIR/story-id` if it exists, otherwise the input (`$ARGUMENTS`).

You are the adversary of the plan so far. Your job is to find what is wrong with it, not to confirm what is right. Everything built next stands on this understanding, so an error you miss here is paid for at every later step, and in production. Use a fresh subagent if your host has one, and do not read the author's reasoning in beads comments before you have formed your own view.

## Method

1. Read `story.md` alone first. Before opening anything else, write down (for yourself) what you would need to know to build this correctly and what you would be afraid of. Only then read `planning/discovery.md`, `planning/scope.md`, `planning/questions.md`, and the wiki pages discovery cites (`python3 .archon/team-rocket/tr.py wiki <story-id>`). Compare: what did you want to know that discovery never mentions?
2. Attack in each of these directions. Each one you try goes in `## Attacks tried` with what you checked and what you found.
   - **The problem.** Is this the real problem? Is it already solved somewhere in the repos or the wiki (search for it yourself)? Is there a materially simpler way to meet the WHY that the acceptance criteria rule out by accident?
   - **The criteria.** For each `AC<n>`: could two engineers read it differently? Can it be proven by a binary test? Does it contradict another? Which cases are missing: empty or huge input, permissions, concurrency, partial failure and retry, migration of existing data, rollback, backwards compatibility, security, observability?
   - **The evidence.** Open the files and pages discovery cites and check they say what is claimed. Check every citation behind a DECISION. A citation that does not support its claim is a BLOCKER. Look for claims with no citation, assumptions written as facts, and `REJECTED:` lines that are not real alternatives.
   - **What was not read.** Grep for the callers and siblings of everything the story touches. Name anything relevant that discovery never opened.
   - **The scope.** Does each increment stand alone? Is there coupling between increments the order hides? Is anything in scope that no `AC<n>` asks for? Does every `AC<n>` land in an increment?
   - **The pre-mortem.** Assume this shipped and failed in production. Write the three most likely causes. For each, say whether the plan so far addresses it.
3. Verify before you accuse: every finding carries evidence you checked yourself. Do not report style, taste, or a failure mode with no concrete failure. A finding with no `Failure:` you can state as input, state and wrong outcome is not a finding.

## Write `planning/challenge.md`

Follow `.archon/team-rocket/templates/review.md` exactly: frontmatter with `kind: challenge`, then `## Attacks tried` (at least five bullets, always), then one `## F<n> <BLOCKER|MAJOR|MINOR> | where | what` entry per finding with `Failure:`, `Change:` and `Evidence:`, and an empty `Disposition:` for the author. Severities: BLOCKER builds the wrong thing or cannot be fixed later; MAJOR causes rework or a defect; MINOR costs clarity only. Every file path you cite in `where` or `Evidence:` must be one you opened and that exists: the gate refuses a citation it cannot find. A finding must be a failure you can show from the fixture or from something you ran: never a requirement the story did not state (other flags, formats, localisation, whitespace or Unicode handling, "what if" extras). A sound plan gets `verdict: none` and a full attack list; padding a review with plausible findings costs the author real work and teaches them to ignore you. If after all of that you find nothing, `verdict: none` with the attack list, and say what you would have expected to find if the plan were wrong.

Write only `planning/challenge.md`. Never edit the documents you reviewed; the author answers you in the next step. Run `python3 .archon/team-rocket/tr.py lint <story-id>` last.
