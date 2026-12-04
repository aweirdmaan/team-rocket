"""team-rocket's in-gateway routes: the Timeline's data and controls.

Mounted at /api/apps/team-rocket/. Stdlib + aiohttp only; the app imports
nothing from kiro_crew. Every write is owner-gated and fails closed on a host
without the gate. Approval is a person's act: no agent tool reaches `approve`.
"""
from __future__ import annotations

import asyncio
import importlib.util
import json
import re
import secrets
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

from aiohttp import web

_HERE = Path(__file__).resolve().parent


def _sibling(name: str):
    spec = importlib.util.spec_from_file_location(f"team_rocket_{name}", _HERE / f"{name}.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


tr = _sibling("tr")
engine = _sibling("engine")
PIPELINE = json.loads((_HERE / "pipeline.json").read_text(encoding="utf-8"))
JIRA_KEY = re.compile(r"\b[A-Z][A-Z0-9]+-\d+\b")

# Running pipelines and their tasks, keyed by story id. In-process runtime state only;
# everything durable is on disk (story dir, pipeline-state.json) or in beads.
_pipelines: Dict[str, Any] = {}
_tasks: Dict[str, "asyncio.Task[Any]"] = {}


@dataclass(frozen=True)
class Route:
    method: str
    path: str
    handler: Callable[..., Any]


def _paths(ctx):
    data = Path(ctx.data_dir)
    return data / "stories", data / "runs", data / "beads"


def _json(obj: Any, status: int = 200) -> web.Response:
    return web.json_response(obj, status=status)


def _err(code: str, message: str, status: int = 400) -> web.Response:
    return _json({"ok": False, "code": code, "error": message}, status)


async def _owner_only(request: web.Request, ctx: Any, op: str) -> Optional[web.Response]:
    gate = getattr(ctx, "require_owner", None)
    if gate is None:
        return _err("owner_only", "owner authorization required", 403)
    if request.get("app"):
        return _err("owner_only", "an app token is not the owner", 403)
    return await gate(request, op)


def _valid_id(story: str) -> bool:
    return bool(re.fullmatch(r"[A-Za-z0-9._-]{1,64}", story))


def _title(d: Path) -> str:
    f = d / "story.md"
    first = f.read_text(encoding="utf-8").splitlines()[:1] if f.is_file() else []
    return first[0].lstrip("# ").strip() if first else d.name


def summarize(ctx: Any, story: str) -> dict:
    stories, runs, beads = _paths(ctx)
    d = stories / story
    pipe = engine.Pipeline(d, runs / story, _no_turn, tr, PIPELINE).read()
    alive = story in _tasks and not _tasks[story].done()
    if pipe["state"] == "running" and not alive:
        # The gateway restarted (or the task was cancelled) mid-run: play resumes at this step.
        pipe = {**pipe, "state": "paused", "reason": "interrupted; play resumes at this step"}
    q = tr.parse_questions((d / "questions.md").read_text(encoding="utf-8")) if (d / "questions.md").is_file() else []
    try:
        tr.gate_approval(d)
        approved = True
    except tr.GateFailure:
        approved = False
    return {
        "id": story,
        "title": _title(d),
        "pipeline": {**pipe, "running": alive},
        "questions": {"total": len(q), "open": [e["id"] for e in q if not str(e["answer"]).strip()]},
        "approved": approved,
    }


async def _no_turn(key: str, text: str, agent: str) -> str:  # read-only Pipelines never run a turn
    raise RuntimeError("read-only pipeline")


async def list_stories(request: web.Request, ctx: Any) -> web.Response:
    stories, _, _ = _paths(ctx)
    ids = sorted(p.name for p in stories.iterdir() if p.is_dir()) if stories.is_dir() else []
    return _json({"stories": [summarize(ctx, s) for s in ids]})


async def get_story(request: web.Request, ctx: Any) -> web.Response:
    story = request.match_info["story"]
    stories, _, _ = _paths(ctx)
    if not _valid_id(story) or not (stories / story).is_dir():
        return _err("not_found", "no such story", 404)
    d = stories / story
    files = {
        n: (d / n).read_text(encoding="utf-8")
        for n in ("story.md", "discovery.md", "design.md", "critique.md", "spec.md", "grapes.md", "report.md")
        if (d / n).is_file()
    }
    qf = d / "questions.md"
    questions = tr.parse_questions(qf.read_text(encoding="utf-8")) if qf.is_file() else []
    return _json({**summarize(ctx, story), "files": files, "questionList": questions})


async def answer(request: web.Request, ctx: Any) -> web.Response:
    denied = await _owner_only(request, ctx, "answer")
    if denied is not None:
        return denied
    story = request.match_info["story"]
    stories, _, _ = _paths(ctx)
    body = await _body(request)
    if not _valid_id(story) or not isinstance(body.get("question"), str) or not isinstance(body.get("answer"), str):
        return _err("bad_request", "question and answer are required")
    try:
        tr.set_answer(stories / story, body["question"], body["answer"].strip())
    except tr.GateFailure as exc:
        return _err("no_question", str(exc), 404)
    return _json({"ok": True})


async def approve(request: web.Request, ctx: Any) -> web.Response:
    denied = await _owner_only(request, ctx, "approve")
    if denied is not None:
        return denied
    story = request.match_info["story"]
    stories, _, _ = _paths(ctx)
    if not _valid_id(story):
        return _err("bad_request", "invalid story id")
    try:
        tr.approve(stories / story, "owner")
    except tr.GateFailure as exc:
        return _err("not_approvable", str(exc), 409)
    return _json({"ok": True})


async def create_story(request: web.Request, ctx: Any) -> web.Response:
    """Start a story from a Jira key or a description; gather picks it up."""
    denied = await _owner_only(request, ctx, "create_story")
    if denied is not None:
        return denied
    text = (await _body(request)).get("text")
    if not isinstance(text, str) or not text.strip():
        return _err("bad_request", "text is required")
    m = JIRA_KEY.search(text)
    story = m.group(0) if m else "story-" + secrets.token_hex(3)
    stories, _, _ = _paths(ctx)
    title = " ".join(text.strip().splitlines()[0].replace(story, "", 1).split())[:80]
    d = tr.init_story(stories, story, title)
    (d / "input.md").write_text(text.strip() + "\n", encoding="utf-8")
    return _json({"ok": True, "story": story})


async def pipeline_control(request: web.Request, ctx: Any) -> web.Response:
    denied = await _owner_only(request, ctx, "pipeline")
    if denied is not None:
        return denied
    story = request.match_info["story"]
    stories, runs, beads = _paths(ctx)
    action = (await _body(request)).get("action")
    if not _valid_id(story) or not (stories / story).is_dir() or action not in ("play", "pause"):
        return _err("bad_request", "a known story and action play|pause are required")
    if action == "pause":
        if story in _pipelines:
            _pipelines[story].pause()
        return _json({"ok": True})
    turns = getattr(ctx, "turns", None)
    if turns is None:
        return _err("no_turns", "this host cannot run agent turns (permissions.agentTurns)", 501)
    if story in _tasks and not _tasks[story].done():
        return _json({"ok": True, "already": True})

    work = Path(ctx.data_dir) / "work" / story
    pool_factory = getattr(turns, "pool", None)

    async def run_turn(step: str, text: str, agent: str) -> str:
        # One fresh session per step in the story's clone (the pool confines work_dir to the app's data dir).
        if pool_factory is not None and work.is_dir():
            done = await pool_factory().run(text, agent=agent, label=step[:32], work_dir=work)
            return done.reply
        return await turns.run(f"team-rocket-{story}-{agent}", text, agent=agent)

    beads.mkdir(parents=True, exist_ok=True)
    pipe = engine.Pipeline(
        stories / story, runs / story, run_turn, tr, PIPELINE, bd=tr.make_bd_runner(str(beads)), work_dir=work
    )
    _pipelines[story] = pipe
    _tasks[story] = asyncio.ensure_future(pipe.play())
    return _json({"ok": True})


async def list_proposals(request: web.Request, ctx: Any) -> web.Response:
    _, _, beads = _paths(ctx)
    try:
        raw = tr.make_bd_runner(str(beads))(["list", "--label", "proposal", "--json", "--limit", "0"])
        items = tr._issues(raw)
    except tr.GateFailure as exc:
        return _err("tracker", str(exc), 502)
    return _json({"proposals": [i for i in items if str(i.get("status", "")).lower() != "closed"]})


async def decide_proposal(request: web.Request, ctx: Any) -> web.Response:
    denied = await _owner_only(request, ctx, "decide_proposal")
    if denied is not None:
        return denied
    pid = request.match_info["proposal"]
    verdict = request.match_info["verdict"]
    if not re.fullmatch(r"[A-Za-z0-9._-]{1,64}", pid) or verdict not in ("approve", "reject"):
        return _err("bad_request", "bad proposal id or verdict")
    _, _, beads = _paths(ctx)
    bd = tr.make_bd_runner(str(beads))
    try:
        items = tr._issues(bd(["list", "--label", "proposal", "--all", "--json", "--limit", "0"]))
        item = next((i for i in items if str(i.get("id")) == pid), None)
        if item is None:
            return _err("not_found", "no such proposal", 404)
        if verdict == "approve":
            await apply_lesson(ctx, str(item.get("title", "")), str(item.get("description", "")))
        bd(["close", pid, "--reason=" + {"approve": "approved", "reject": "rejected"}[verdict] + " by owner"])
    except tr.GateFailure as exc:
        return _err("tracker", str(exc), 502)
    except OSError as exc:
        return _err("lessons", f"could not save the lesson: {exc}", 502)
    return _json({"ok": True})


async def apply_lesson(ctx: Any, title: str, body: str) -> None:
    """An approved proposal becomes a native KiroCrew lesson (POST /api/lessons)."""
    origin = ctx.gateway_origin()
    if not origin:
        raise OSError("the gateway gives no loopback origin")
    token = await ctx.app_token()
    port = origin.rsplit(":", 1)[-1].strip("/")
    payload = json.dumps({"rule": title[:500], "category": "knowledge"}).encode("utf-8")
    req = urllib.request.Request(
        origin.rstrip("/") + "/api/lessons",
        data=payload,
        method="POST",
        headers={"Content-Type": "application/json", "Cookie": f"mc_token_{port}={token}"},
    )
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(None, lambda: urllib.request.urlopen(req, timeout=30).read())  # noqa: S310


async def _body(request: web.Request) -> dict:
    try:
        data = await request.json()
    except ValueError:
        return {}
    return data if isinstance(data, dict) else {}


def register_routes(ctx: Any) -> List[Route]:
    return [
        Route("GET", "/stories", list_stories),
        Route("POST", "/stories", create_story),
        Route("GET", "/stories/{story}", get_story),
        Route("POST", "/stories/{story}/answers", answer),
        Route("POST", "/stories/{story}/approve", approve),
        Route("POST", "/stories/{story}/pipeline", pipeline_control),
        Route("GET", "/proposals", list_proposals),
        Route("POST", "/proposals/{proposal}/{verdict}", decide_proposal),
    ]
