---
description: Judge the plan against the outcome; record what the team learned
argument-hint: (reads the story from the run)
---

# Retro (meowth)

{{STORY_ID_RULE}}
{{BEADS_ENV}}

Read the story directory and `{{ARTIFACTS}}/findings.md`. Answer honestly. Your output is worthless unless it is durable: post the retro as a beads comment on the epic (verify the command succeeded), and record cross-cutting insights through the host's memory ({{MEMORY}}). If a write fails, say so loudly; do not pretend. Cover:

1. Did the plan hold? Was every task a grape? Did any come back blocked because reality disagreed with it? Was the verification setup sufficient, or did jessie improvise?
2. What did verification catch that planning should have? Each is a planning lesson; write it down.
3. What is worth keeping: discoveries, gotchas, decisions future stories on this code need.
4. If the same failure mode appeared more than once, file a proposal to change `{{RULES}}/failure-modes.md` or `opinions.md`: {{PROPOSAL}}

A wrong prediction is the most useful line in the retro. For a trivial story, "plan held; nothing learned" is complete. Human review comments arrive later; the review workflow handles those.
