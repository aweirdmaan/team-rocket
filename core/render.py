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
        "LOOP_DONE": "<promise>ALL_TASKS_COMPLETE</promise>",
        "MEMORY": "`bd remember` for cross-cutting insights",
        "PROPOSAL": "a beads issue.",
        "KNOWLEDGE": "",
    },
    # KiroCrew: the app's agents carry the `tr` / BEADS_DIR / <runs> definitions in
    # their own prompt (it is the only place the host fills {APP_ROOT} and {APP_DATA}).
    # Claude Code: a plugin. Skills run in subagents; tr ships in the plugin's bin/.
    "claude": {
        "INPUT": "the task you were given",
        "ARTIFACTS": ".team-rocket/runs/<story-id>",
        "TR": 'python3 "${CLAUDE_PLUGIN_ROOT}/bin/tr.py"',
        "RULES": "${CLAUDE_PLUGIN_ROOT}/rules",
        "BEADS_ENV": "Use the project's own beads database: run `bd` from the repository root.",
        "LOOP_DONE": "ALL_TASKS_COMPLETE",
        "MEMORY": (
            "Claude Code auto memory: one memory file per lasting insight (type `project` or `feedback`, with "
            "`**Why:**` and `**How to apply:**` lines), and its one-line pointer in `MEMORY.md`"
        ),
        "PROPOSAL": (
            "label a beads issue `proposal` (title: the change; body: the quoted evidence). "
            "`/team-rocket:proposals` shows it to the human; an approved one is saved to auto memory."
        ),
        "KNOWLEDGE": "Search with the native tools first (Grep, Glob, and the project's CLAUDE.md and docs); build no index.",
        "STORY_ID_RULE": "Story id: given in your task (`story=<id>`).",
        "STORY_ID_OUT": "End your reply with the line `STORY_ID=<id>` (the orchestrator reads it).",
    },
    "kirocrew": {
        "INPUT": "the task you were given",
        "ARTIFACTS": "<runs>/<story-id>",
        "TR": "tr",
        "RULES": "~/.kiro/crew/skills/team-rocket-rules",
        "BEADS_ENV": "Set `BEADS_DIR` as your agent prompt says before any `bd` command.",
        "LOOP_DONE": "ALL_TASKS_COMPLETE",
        "MEMORY": "the native `learn_add` tool: one lesson per cross-cutting insight, with `repo_scope` set to this repository",
        "PROPOSAL": "label a beads issue `proposal` (title: the change; body: the quoted evidence). The board shows it for the human to approve; an approved proposal becomes a native lesson.",
        "KNOWLEDGE": "Search the project's indexed docs first with the native `local_knowledge_search` tool; it is cheaper than reading files blind.",
        "STORY_ID_RULE": "Story id: given in your task (`story=<id>`).",
        "STORY_ID_OUT": "End your reply with the line `STORY_ID=<id>` (the board reads it).",
    },
}


def render(text: str, host: str) -> str:
    tokens = HOSTS[host]
    # A host may replace a macro by defining a token of the same name.
    macros = {k: tokens.get(k, v) for k, v in MACROS.items()}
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
