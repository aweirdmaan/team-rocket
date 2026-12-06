"""Inspect model provider that talks to the local `claude` CLI, so evals run on a Claude subscription.

    inspect eval tasks.py@steps --model claude-cli/sonnet

The model name is whatever `claude --model` accepts (an alias like `sonnet`/`opus`, or a full id).
Text in, text out: tools are disabled, so this serves the `steps` and `calibration` tasks. The
`agents` task needs real tool calls and runs on an API model (anthropic/<model>).

Each call is a fresh, isolated `claude -p`: the default system prompt is replaced by the eval's
own, no tools, no session kept, no settings or CLAUDE.md from the caller's project (the call runs in
an empty temp directory). Token counts and cost come from the CLI's own report.
"""
from __future__ import annotations

import asyncio
import json
import os
import shutil
import tempfile
from typing import List

from inspect_ai.model import (
    ChatMessage,
    ChatMessageSystem,
    GenerateConfig,
    ModelAPI,
    ModelOutput,
    ModelUsage,
    modelapi,
)
from inspect_ai.tool import ToolChoice, ToolInfo


def _render(messages: List[ChatMessage]) -> tuple:
    system = "\n\n".join(m.text for m in messages if isinstance(m, ChatMessageSystem))
    rest = [m for m in messages if not isinstance(m, ChatMessageSystem)]
    if len(rest) == 1:
        return system, rest[0].text
    return system, "\n\n".join(f"[{m.role}]\n{m.text}" for m in rest)  # a multi-turn transcript


@modelapi(name="claude-cli")
class ClaudeCli(ModelAPI):
    def __init__(self, model_name: str, base_url=None, api_key=None, config: GenerateConfig = GenerateConfig(), **kw) -> None:
        super().__init__(model_name, base_url, api_key, [], config)
        self.exe = os.environ.get("CLAUDE_BIN_PATH") or shutil.which("claude") or "claude"

    def max_tokens(self) -> int:
        return 32000

    async def generate(self, input: List[ChatMessage], tools: List[ToolInfo], tool_choice: ToolChoice, config: GenerateConfig) -> ModelOutput:
        if tools:
            raise RuntimeError("claude-cli serves text-only tasks; run tool-using tasks on an API model")
        system, prompt = _render(input)
        argv = [
            self.exe, "-p", "--model", self.model_name, "--output-format", "json",
            "--tools", "", "--no-session-persistence", "--setting-sources", "",
            "--disable-slash-commands",
        ]
        if system:
            argv += ["--system-prompt", system]
        with tempfile.TemporaryDirectory() as empty:
            proc = await asyncio.create_subprocess_exec(
                *argv, stdin=asyncio.subprocess.PIPE, stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE, cwd=empty,
            )
            out, err = await asyncio.wait_for(proc.communicate(prompt.encode()), timeout=600)
        if proc.returncode != 0:
            raise RuntimeError(f"claude -p failed ({proc.returncode}): {err.decode()[:500] or out.decode()[:500]}")
        data = json.loads(out.decode())
        if data.get("is_error"):
            raise RuntimeError(f"claude -p error: {str(data.get('result'))[:500]}")
        u = data.get("usage") or {}
        i = int(u.get("input_tokens", 0)) + int(u.get("cache_creation_input_tokens", 0)) + int(u.get("cache_read_input_tokens", 0))
        o = int(u.get("output_tokens", 0))
        result = ModelOutput.from_content(self.model_name, str(data.get("result", "")))
        result.usage = ModelUsage(input_tokens=i, output_tokens=o, total_tokens=i + o)
        return result
