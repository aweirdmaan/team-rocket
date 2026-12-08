#!/usr/bin/env python3
"""PreToolUse hook: an agent never runs `tr approve`.

Approval is the human's act and the only thing that lets a plan be built. The gate cannot tell who ran
the command, so the plugin refuses the spelling an agent would use before it runs. This is a guard
against the model, not a sandbox: a human types the command in their own terminal, which no hook sees.
Reads the hook JSON on stdin; exit 2 with the reason on stderr denies the call, anything else allows it.
"""
import json
import re
import sys

# `approve` as the subcommand of tr.py / tr, after any global flags with a value, in any shell position.
APPROVE = re.compile(r"(?:^|[\s;&|(/\"'`])(?:tr(?:\.py)?)(?:\s+--[\w-]+(?:[= ]\S+)?)*\s+approve(?:\s|$|[\"'`;&|)])")
MESSAGE = "`tr approve` is the human's act: ask the human to run it themselves. Never approve a plan on their behalf."


def decide(event: dict) -> str:
    """The refusal reason for this tool call, or '' to allow it."""
    if event.get("tool_name") != "Bash":
        return ""
    command = (event.get("tool_input") or {}).get("command", "")
    return MESSAGE if isinstance(command, str) and APPROVE.search(command) else ""


def main() -> int:
    try:
        event = json.load(sys.stdin)
    except ValueError:
        return 0
    reason = decide(event if isinstance(event, dict) else {})
    if reason:
        print(reason, file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
