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
    },
}


def render(text: str, host: str) -> str:
    tokens = HOSTS[host]
    for _ in range(3):  # macros may nest one level; three passes is a hard bound
        text = _TOKEN.sub(lambda m: MACROS.get(m.group(1), m.group(0)), text)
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
