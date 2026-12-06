"""`inspect` with the claude-cli/<model> provider registered first.

    python inspect_cc.py eval tasks.py@steps --model claude-cli/sonnet

The stock `inspect eval` resolves --model before it imports tasks.py, so a provider defined here
has to be imported before the CLI starts. Everything else is Inspect's own CLI.
"""
import sys

import claude_cli  # noqa: F401  (registers claude-cli)
from inspect_ai._cli.main import inspect

if __name__ == "__main__":
    sys.exit(inspect())
