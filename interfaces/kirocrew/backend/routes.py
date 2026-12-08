"""team-rocket's in-gateway routes: the Timeline's data and controls.

Mounted at /api/apps/team-rocket/. Stdlib + aiohttp only; the app imports
nothing from kiro_crew. Every write is owner-gated and fails closed on a host
without the gate. Approval is a person's act: no agent tool reaches `approve`.
"""
from __future__ import annotations

import asyncio
import importlib.util
import json
import os
import re
import secrets
import subprocess
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from types import SimpleNamespace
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
board_api = _sibling("board_api")
PIPELINE = json.loads((_HERE / "pipeline.json").read_text(encoding="utf-8"))
JIRA_KEY = re.compile(r"\b[A-Z][A-Z0-9]+-\d+\b")
# One KiroCrew install is one team-rocket project: <data>/projects/default/{repos,work-items}. A story
# is a work item in it, the story's clone is repos/<story>, and `tr` is aimed there by the agents'
# conventions (--root <data>/projects --project default).
PROJECT = "default"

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
    return data / "projects", data / "runs", data / "beads"


def turn_context(d: Path, root: Path, beads: Path, work: Optional[Path] = None) -> str:
    """What an agent turn needs spelled out: its session starts in an empty scratch dir with a bare shell."""
    trpy = Path(tr.__file__).resolve()
    cmd = f"python3 {trpy} --root {root} --project {PROJECT}"
    old = tr.latest_archived_plan(d)
    replan = (
        f"- This is a REPLAN. The earlier plan is archived in {old} (planning/ and specs/ as they were). Amend the current files "
        "instead of rewriting them from scratch: keep what the human's new answers and notes (questions.md, the epic's comments) "
        "do not affect, change what they do, and keep grape ids stable (G<n> keeps meaning the same work).\n"
    ) if old else ""
    return (
        "Environment for this turn (use these exact values):\n"
        + replan +
        f"- The work item directory is {d} (story.md, input.md, wiki/, planning/ are in it). It already exists: the board created it, so skip `tr init`.\n"
        f"- `tr` in the skill means this command, never the bare `tr` (that is the Unix character tool): {cmd} <subcommand>\n"
        f"- Before any `bd` command run: export BEADS_DIR={beads}\n"
        f"- Run notes and verdict files go in the runs directory {root.parent / 'runs'}/{d.name}/\n"
        f"- Scope: this story's workspace is {work or 'its repository clone'}. Read, search (glob, grep, ls) and edit only there, "
        f"in the work item directory, in the runs directory and in {beads}. Do not look anywhere else on this machine."
    )


def ensure_beads(beads: Path) -> None:
    """Create the app's beads database on first use. `bd create` refuses an uninitialised dir."""
    if (beads / "metadata.json").exists():
        return
    beads.mkdir(parents=True, exist_ok=True)
    beads.chmod(0o700)
    env = {**os.environ, "BEADS_DIR": str(beads)}
    try:
        done = subprocess.run(
            ["bd", "init", "--non-interactive", "--quiet", "--prefix", "tr", "--role", "maintainer",
             "--skip-agents", "--skip-hooks"],
            cwd=str(beads.parent), env=env, capture_output=True, text=True, timeout=120,
        )
    except FileNotFoundError:
        return  # bd is not installed: the steps that need it fail with their own message, and tests need no tracker
    if done.returncode != 0 and not (beads / "metadata.json").exists():
        raise RuntimeError(f"bd init failed: {(done.stderr or done.stdout).strip()[:300]}")


def _item(ctx, story: str) -> Optional[Path]:
    """The story's work item directory, or None for an invalid id or a story that does not exist."""
    root, _, _ = _paths(ctx)
    try:
        d = tr.story_dir(root, story, PROJECT)
    except tr.GateFailure:
        return None
    return d if d.is_dir() else None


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


def _title(d: Path) -> str:
    try:
        return str(tr.story_meta(d).get("title") or d.name)
    except tr.GateFailure:
        return d.name


def summarize(ctx: Any, story: str) -> dict:
    _, runs, _ = _paths(ctx)
    d = tr.story_dir(_paths(ctx)[0], story, PROJECT)
    pipe = engine.Pipeline(d, runs / story, _no_turn, tr, PIPELINE).read()
    alive = story in _tasks and not _tasks[story].done()
    if pipe["state"] == "running" and not alive:
        # The gateway restarted (or the task was cancelled) mid-run: play resumes at this step.
        pipe = {**pipe, "state": "paused", "reason": "interrupted; play resumes at this step"}
    qf = tr.planning_file(d, "questions.md")
    q = tr.parse_questions(qf.read_text(encoding="utf-8")) if qf.is_file() else []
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
    root, _, _ = _paths(ctx)
    items = root / PROJECT / "work-items"
    ids = sorted(p.name for p in items.iterdir() if p.is_dir()) if items.is_dir() else []
    return _json({"stories": [summarize(ctx, s) for s in ids]})


async def get_story(request: web.Request, ctx: Any) -> web.Response:
    story = request.match_info["story"]
    d = _item(ctx, story)
    if d is None:
        return _err("not_found", "no such story", 404)
    names = ["story.md"] + [f"{sub}/{p.name}" for sub in ("planning", "specs") for p in sorted((d / sub).glob("*.md"))]
    files = {n: (d / n).read_text(encoding="utf-8") for n in names if (d / n).is_file()}
    qf = tr.planning_file(d, "questions.md")
    questions = tr.parse_questions(qf.read_text(encoding="utf-8")) if qf.is_file() else []
    rs = d / "review-state.json"
    try:
        review = json.loads(rs.read_text(encoding="utf-8")) if rs.is_file() else None
    except ValueError:
        review = None
    return _json({**summarize(ctx, story), "files": files, "questionList": questions, "reviewRound": review})


async def answer(request: web.Request, ctx: Any) -> web.Response:
    denied = await _owner_only(request, ctx, "answer")
    if denied is not None:
        return denied
    d = _item(ctx, request.match_info["story"])
    body = await _body(request)
    if d is None or not isinstance(body.get("question"), str) or not isinstance(body.get("answer"), str):
        return _err("bad_request", "a known story, a question and an answer are required")
    try:
        tr.set_answer(d, body["question"], body["answer"].strip())
    except tr.GateFailure as exc:
        return _err("no_question", str(exc), 404)
    return _json({"ok": True})


async def approve(request: web.Request, ctx: Any) -> web.Response:
    denied = await _owner_only(request, ctx, "approve")
    if denied is not None:
        return denied
    d = _item(ctx, request.match_info["story"])
    if d is None:
        return _err("bad_request", "no such story")
    try:
        tr.approve(d, "owner")
    except tr.GateFailure as exc:
        return _err("not_approvable", str(exc), 409)
    return _json({"ok": True})


async def create_story(request: web.Request, ctx: Any) -> web.Response:
    """Start a story from a Jira key or a description; gather picks it up."""
    denied = await _owner_only(request, ctx, "create_story")
    if denied is not None:
        return denied
    body = await _body(request)
    text, repo, workspace = body.get("text"), body.get("repo"), body.get("workspace")
    if not isinstance(text, str) or not text.strip():
        return _err("bad_request", "text is required")
    if repo is not None and not isinstance(repo, str):
        return _err("bad_request", "repo must be a path or clone URL")
    if workspace is not None and (not isinstance(workspace, str) or not re.fullmatch(r"[\w .-]{1,64}", workspace)):
        return _err("bad_request", "workspace must be a name")
    m = JIRA_KEY.search(text)
    story = m.group(0) if m else "story-" + secrets.token_hex(3)
    if _item(ctx, story) is not None:
        return _err("exists", f"{story} already exists", 409)
    root, _, _ = _paths(ctx)
    title = " ".join(text.strip().splitlines()[0].replace(story, "", 1).split())[:80]
    d = tr.init_story(root, story, title, PROJECT, [story])
    (d / "input.md").write_text(text.strip() + "\n", encoding="utf-8")
    if workspace and workspace.strip():
        (d / engine.WORKSPACE_FILE).write_text(workspace.strip() + "\n", encoding="utf-8")
    if repo and repo.strip():
        (d / engine.REPO_SOURCE).write_text(os.path.expanduser(repo.strip()) + "\n", encoding="utf-8")  # git does not expand ~
    return _json({"ok": True, "story": story})


async def pipeline_control(request: web.Request, ctx: Any) -> web.Response:
    denied = await _owner_only(request, ctx, "pipeline")
    if denied is not None:
        return denied
    return await control(ctx, request.match_info["story"], (await _body(request)).get("action"))


async def control(ctx: Any, story: str, action: Any) -> web.Response:
    """Play or pause a story's pipeline (the caller has already passed the owner gate)."""
    root, runs, beads = _paths(ctx)
    d = _item(ctx, story)
    if d is None or action not in ("play", "pause"):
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

    work = tr.path_of(d, "repos") / story
    pool_factory = getattr(turns, "pool", None)

    async def run_turn(step: str, text: str, agent: str) -> str:
        # One fresh session per step in the story's clone (the pool confines work_dir to the app's data dir).
        if pool_factory is not None and work.is_dir():
            done = await pool_factory().run(text, agent=agent, label=step[:32], work_dir=work)
            return done.reply
        return await turns.run(f"team-rocket-{story}-{step}", text, agent=agent)

    ensure_beads(beads)
    pipe = engine.Pipeline(d, runs / story, run_turn, tr, PIPELINE, bd=tr.make_bd_runner(str(beads)), work_dir=work,
                           context=turn_context(d, root, beads, work))
    _pipelines[story] = pipe
    _tasks[story] = asyncio.ensure_future(pipe.play())
    return _json({"ok": True})


async def review_round(request: web.Request, ctx: Any) -> web.Response:
    """Process a PR's human review comments for a story (review-collect, then review-apply)."""
    denied = await _owner_only(request, ctx, "review_round")
    if denied is not None:
        return denied
    story = request.match_info["story"]
    root, runs, beads = _paths(ctx)
    d = _item(ctx, story)
    pr = (await _body(request)).get("pr")
    if d is None or not isinstance(pr, str) or not pr.strip():
        return _err("bad_request", "a known story and a pr (URL) are required")
    turns = getattr(ctx, "turns", None)
    if turns is None:
        return _err("no_turns", "this host cannot run agent turns (permissions.agentTurns)", 501)
    if any(k in _tasks and not _tasks[k].done() for k in (story, story + "#review")):
        return _json({"ok": True, "already": True})
    work = tr.path_of(d, "repos") / story

    async def run_turn(step: str, text: str, agent: str) -> str:
        pool_factory = getattr(turns, "pool", None)
        if pool_factory is not None and work.is_dir():
            return (await pool_factory().run(text, agent=agent, label=step[:32], work_dir=work)).reply
        return await turns.run(f"team-rocket-{story}-{step}", text, agent=agent)

    ensure_beads(beads)
    pipe = engine.Pipeline(d, runs / story, run_turn, tr, PIPELINE, bd=tr.make_bd_runner(str(beads)), work_dir=work,
                           context=turn_context(d, root, beads, work))
    _tasks[story + "#review"] = asyncio.ensure_future(pipe.review_round(pr.strip()))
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
    host = SimpleNamespace(
        tr=tr, pipeline=PIPELINE, project=PROJECT, summarize=summarize, item=_item, paths=_paths, owner_only=_owner_only,
        json=_json, err=_err, body=_body, control=control, create_story=create_story,
        running=lambda story: story in _tasks and not _tasks[story].done(),
    )
    return [
        *board_api.routes(host, Route),
        Route("GET", "/stories", list_stories),
        Route("POST", "/stories", create_story),
        Route("GET", "/stories/{story}", get_story),
        Route("POST", "/stories/{story}/answers", answer),
        Route("POST", "/stories/{story}/approve", approve),
        Route("POST", "/stories/{story}/pipeline", pipeline_control),
        Route("POST", "/stories/{story}/reviews", review_round),
        Route("GET", "/proposals", list_proposals),
        Route("POST", "/proposals/{proposal}/{verdict}", decide_proposal),
    ]
