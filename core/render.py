"""Render a canonical core step for a host.

A step is host-neutral prose with {{TOKENS}}. Each host maps every token to its
own text, so a prompt is written once and an interface only supplies glue.
Unknown or unmapped tokens are an error, never silently left in a prompt.
"""
from __future__ import annotations

import re
from typing import Dict

_TOKEN = re.compile(r"\{\{([A-Z_]+)\}\}")

# Macros expand first (they may contain host tokens), then host tokens.
MACROS: Dict[str, str] = {
    "STORY_ID_RULE": (
        "Story id: the first line of `{{ARTIFACTS}}/story-id` if it exists, otherwise the input (`{{INPUT}}`)."
    ),
    "STORY_ID_OUT": "Write the story id, alone on one line, to `{{ARTIFACTS}}/story-id`.",
}

HOSTS: Dict[str, Dict[str, str]] = {
    "archon": {
        "INPUT": "$ARGUMENTS",
        "ARTIFACTS": "$ARTIFACTS_DIR",
        "TR": "python3 .archon/team-rocket/tr.py",
        "RULES": ".archon/team-rocket",
        "BEADS_ENV": (
            "```bash\n[ -f .archon/team-rocket/beads-dir ] && "
            "export BEADS_DIR=$(cat .archon/team-rocket/beads-dir)\n```"
        ),
        "GRAPE_REVIEW": "sh .archon/team-rocket/grape-review.sh",
        "LOOP_DONE": "<promise>ALL_TASKS_COMPLETE</promise>",
        "MEMORY": "`bd remember` for cross-cutting insights",
        "PROPOSAL": "a beads issue.",
        "KNOWLEDGE": "",
        "GRAPE_REVIEW_ASK": (
            "Run `sh .archon/team-rocket/grape-review.sh <story-id> <task-id> review`; "
            "it writes `planning/grape-<task-id>.md`."
        ),
        "GRAPE_CONFIRM_ASK": "Run `sh .archon/team-rocket/grape-review.sh <story-id> <task-id> confirm`.",
    },
    # The KiroCrew app drives the pipeline from its backend: the story id is given in the task, and
    # a grape review is a turn the backend runs when the iteration asks for one (a skill cannot
    # spawn a second agent, and an agent must not review its own grape).
    "kirocrew": {
        "INPUT": "the task you were given",
        "ARTIFACTS": "<runs>/<story-id>",
        "TR": "tr",
        "RULES": "~/.kiro/crew/skills/team-rocket-rules",
        "BEADS_ENV": "Set `BEADS_DIR` as your agent prompt says before any `bd` command.",
        "LOOP_DONE": "ALL_TASKS_COMPLETE",
        "MEMORY": "the native `learn_add` tool, for cross-cutting insights",
        "PROPOSAL": "label a beads issue `proposal`; the Timeline lists it for the owner to approve into a lesson.",
        "KNOWLEDGE": (
            " Search the project's indexed docs first with the native `local_knowledge_search` tool"
            " before reading the code."
        ),
        "STORY_ID_RULE": "Story id: given in your task (`story=<id>`).",
        "STORY_ID_OUT": "The board already knows the story id; write nothing.",
        "GRAPE_REVIEW_ASK": (
            "End this iteration with the line `GRAPE_REVIEW=<task-id>` instead of closing: the board then runs "
            "the independent review (it writes `planning/grape-<task-id>.md`) and starts a new turn for you "
            "with its findings."
        ),
        "GRAPE_CONFIRM_ASK": (
            "The board runs the reviewer's confirmation after your answers; do not run it, and do not close "
            "the task yet."
        ),
    },
    # The Claude Code plugin: the lead (the main session) runs each step as a skill in a fresh subagent
    # and hands the story id over in the prompt; a subagent cannot spawn another, so a grape review is
    # a subagent the lead dispatches when an iteration asks for one (never the author's own).
    "claude": {
        "INPUT": "the task you were given",
        "ARTIFACTS": ".team-rocket/runs/<story-id>",
        "TR": 'python3 "${CLAUDE_PLUGIN_ROOT}/bin/tr.py"',
        "RULES": "${CLAUDE_PLUGIN_ROOT}/rules",
        "BEADS_ENV": (
            "Use the repository's beads database (`bd`, from the repository root); "
            "`export BEADS_DIR=<dir>` first if the project keeps it elsewhere."
        ),
        "LOOP_DONE": "ALL_TASKS_COMPLETE",
        "MEMORY": "`bd remember` for cross-cutting insights",
        "PROPOSAL": "label a beads issue `proposal`; `/team-rocket:proposals` shows it to the human to approve into memory.",
        "KNOWLEDGE": "",
        "STORY_ID_RULE": "Story id: given in your task (`story=<id>`).",
        "STORY_ID_OUT": "End your reply with the line `STORY_ID=<id>` so the lead can carry it to the next step.",
        "GRAPE_REVIEW_ASK": (
            "End this iteration with the line `GRAPE_REVIEW=<task-id>` instead of closing: the lead then "
            "dispatches jessie, a different agent on a different model, who writes `planning/grape-<task-id>.md`, "
            "and starts a new turn for you with her findings."
        ),
        "GRAPE_CONFIRM_ASK": (
            "The lead runs jessie's confirmation after your answers; do not run it, and do not close "
            "the task yet."
        ),
    },
}


def render(text: str, host: str) -> str:
    tokens = HOSTS[host]
    macros = {k: tokens.get(k, v) for k, v in MACROS.items()}  # a host may restate a macro
    for _ in range(3):  # macros may nest one level; three passes is a hard bound
        text = _TOKEN.sub(lambda m: macros.get(m.group(1), m.group(0)), text)
    missing = set()

    def sub(m: "re.Match[str]") -> str:
        name = m.group(1)
        if name not in tokens:
            missing.add(name)
            return m.group(0)
        return tokens[name]

    out = _TOKEN.sub(sub, text)
    if missing:
        raise KeyError(f"host {host!r} has no value for: {sorted(missing)}")
    return out
