"""Claude via the Messages API, configured by environment only.

  ANTHROPIC_API_KEY   required
  TR_EVAL_MODEL       required: the model the evals run against (no default,
                      so a run never silently uses a model nobody chose)
"""
import json
import os
import urllib.request


def _call(messages, system=None, max_tokens=2048):
    key, model = os.environ.get("ANTHROPIC_API_KEY"), os.environ.get("TR_EVAL_MODEL")
    if not key or not model:
        raise RuntimeError("set ANTHROPIC_API_KEY and TR_EVAL_MODEL")
    body = {"model": model, "max_tokens": max_tokens, "messages": messages}
    if system:
        body["system"] = system
    req = urllib.request.Request(
        "https://api.anthropic.com/v1/messages",
        data=json.dumps(body).encode("utf-8"),
        headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=180) as resp:  # noqa: S310 - fixed https endpoint
        data = json.loads(resp.read().decode("utf-8"))
    return "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text")


def call_api(prompt, options, context):
    try:
        msgs = json.loads(prompt)
    except ValueError:
        return {"output": _call([{"role": "user", "content": prompt}])}
    system = "\n\n".join(m["content"] for m in msgs if m["role"] == "system") or None
    rest = [m for m in msgs if m["role"] != "system"]
    return {"output": _call(rest, system)}
