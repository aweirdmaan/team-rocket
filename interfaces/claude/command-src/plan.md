---
description: Plan a story with the team-rocket crew: gather through the three amigos, ending at the human approval gate
argument-hint: Jira key, story id, or description
---

Plan the story: $ARGUMENTS

You are the lead. Run these team-rocket steps in order. Each step is a skill; run it in a **fresh subagent** of the role named beside it (the Agent tool, `subagent_type` = the role), with the prompt `Follow the skill team-rocket-<step>. story=<id>`, and for `gather` the input instead. A subagent reads the work item, not this conversation, and a reviewer never runs in the subagent that wrote what it reviews.

1. `gather` (meowth). Take the id from the last `STORY_ID=<id>` line of its reply; if it is missing, stop and say so.
2. `discover`, `groom` (meowth).
3. `challenge` (jessie), `reconcile` (meowth), then run `{{TR}} gate review <id> challenge`. On refusal run `reconcile` once more with the refusal text, then gate again; still refused, stop and show it.
4. `design` (meowth), `critique` (jessie), `revise` (meowth), then `{{TR}} gate review <id> critique`, with the same one retry.
5. `specs`, `grapes` (meowth).
6. `amigo-product`, `amigo-dev`, `amigo-test` (jessie): three fresh subagents, dispatched in one message so they run in parallel. Then `amigos-answer` (meowth).
7. Run `{{TR}} gate plan <id>`. On refusal, show the reason and stop.

Stop there. Do not approve. Tell the human: the questions are in `planning/questions.md` of the work item (`{{TR}} path <id> planning` prints the directory); they answer there (or reply here and you record each with `{{TR}} answer <id> <Q> "<text>"`); approval is their act, `{{TR}} approve <id>`, and `/team-rocket:implement <id>` refuses until it exists. Nothing is built before it.

If a step leaves a question you can answer from the code, the tracker or the docs, answer it there instead of asking. Ask the human only what evidence cannot settle, once, as one batch.
