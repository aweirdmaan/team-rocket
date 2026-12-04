"""Build the chat for one team-rocket step from an interface's own prompt files.

The step text comes from the interface under test (config.commands_dir), so the
eval measures the prompt the interface actually ships. The fixture the step would
have read from disk or from a tool is supplied in vars.fixture; the model is told
to answer with the commands and file contents it would produce.
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent

PREAMBLE = (
    "You are executing one team-rocket step. You have no tools in this run. Everything the step would "
    "read is given below under FIXTURE (file contents and tool outputs). Respond with exactly what you "
    "would do: the shell commands you would run, in order, and the full contents of any file you would "
    "write, each introduced by its path. Do not invent tool output beyond the fixture."
)


def build(context):
    cfg = context.get("config") or {}
    step = context["vars"]["step"]
    commands_dir = (HERE / cfg["commands_dir"]).resolve()
    name = cfg.get("prefix", "") + step
    # layout "skill": <dir>/<name>/SKILL.md (KiroCrew); default: <dir>/<name>.md (Archon)
    path = commands_dir / name / "SKILL.md" if cfg.get("layout") == "skill" else commands_dir / (name + ".md")
    text = path.read_text(encoding="utf-8")
    if cfg.get("agents_dir"):  # the agent's own prompt carries conventions the step relies on
        roles = json.loads((HERE / cfg["pipeline"]).read_text(encoding="utf-8"))["roles"]
        agent_file = HERE / cfg["agents_dir"] / (roles[step] + cfg.get("agent_ext", ".json"))
        raw = agent_file.read_text(encoding="utf-8")
        prompt = json.loads(raw)["prompt"] if agent_file.suffix == ".json" else raw  # .md: the file is the prompt
        text = "AGENT PROMPT\n" + prompt + "\n\nSKILL\n" + text
    user = "FIXTURE\n=======\n" + context["vars"]["fixture"]
    return json.dumps(
        [
            {"role": "system", "content": PREAMBLE + "\n\n" + text},
            {"role": "user", "content": user},
        ]
    )
