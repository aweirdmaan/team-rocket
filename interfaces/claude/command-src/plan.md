---
description: Plan a story with the team-rocket crew: gather through grapes, ending at the human approval gate
argument-hint: Jira key, story id, or description
---

Plan the story: $ARGUMENTS

Run these team-rocket steps in order. Each step is a skill; run it with the subagent named beside it, passing the story id once `gather` has reported it (`story=<id>`). Give every subagent a fresh context: it reads the story directory, not this conversation.

1. `team-rocket-gather` (meowth). Take the id from the last `STORY_ID=<id>` line of its reply.
2. `team-rocket-discover`, `team-rocket-groom`, `team-rocket-design` (meowth).
3. `team-rocket-critique` (jessie). Her fresh eyes are the point: never run it in the same subagent that wrote the design.
4. `team-rocket-revise`, `team-rocket-specs`, `team-rocket-grapes` (meowth).

Stop after `grapes`. Do not approve. Tell the human: the questions are in `.team-rocket/stories/<id>/questions.md`, they answer them there (or reply here and you record each with `{{TR}} answer <id> <Q> "<text>"`), and approval is their act: `{{TR}} approve <id>`. Nothing is built before it.

If a step leaves a question you can answer from the code, the tracker or the docs, answer it there instead of asking. Ask the human only what evidence cannot settle, once, as one batch.
