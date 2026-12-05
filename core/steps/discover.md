---
description: Read the code the story touches and record cited decisions
argument-hint: (reads the story from the run)
---

# Discover (meowth)

{{STORY_ID_RULE}}
{{BEADS_ENV}}

Read first: `{{RULES}}/opinions.md`, `{{RULES}}/philosophy.md`, `{{RULES}}/failure-modes.md`, and the project's own docs (CLAUDE.md, TEAM-ROCKET.md, rules files). Then the story directory's `story.md`.

Find everything needed to write the HOW. {{KNOWLEDGE}} Read the code the story touches, its siblings, its tests. Cite every source. Write what you found to `discovery.md` in the story directory, and log every decision there and as a beads comment on the epic, in this shape:

```
DECISION: <what>
REASON: <why>
EVIDENCE: <file:line, doc, or command output>
REJECTED: <alternatives and why not - mandatory; write "none considered" if truly none>
```

Do not guess. A question the repo, the tracker, or the project docs can answer is answered there. Note the repo's no-touch files (toolchain pins, CI config) and the gates that must pass. Anything you could not settle goes to `questions.md` as a `## Q<n>` entry with its evidence trail; do not answer it yourself.
