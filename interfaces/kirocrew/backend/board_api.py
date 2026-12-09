"""The Timeline screens' API, served from team-rocket's own stories and pipeline.

The screens were written against a beads board (stories with dates, ranks and dependencies, a quick-answer form
for a posted "OPEN QUESTIONS" comment). This module answers them from a team-rocket story instead: a story is a
work item, the DAG is `core/pipeline.json`, and the person's answers and approval go through the same calls as
`routes.py`. Mounted under /api/apps/team-rocket/board.

Things the screens show that a work item has no field for (dates, rank, points, priority, dependencies, an edited
title or description) live in `board.json` beside `story.md`. Dependencies are drawn on the timeline; they do not
hold the pipeline back.
"""
from __future__ import annotations

import json
import os
import tempfile
import re
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

from aiohttp import web

BOARD_FILE = "board.json"
OVERRIDES = ("title", "description", "start_date", "due_date", "rank", "story_points", "priority")
QUESTIONS_REASON_TEXT = "answer the open questions"
ANSWERS_HEAD = "Answers to the open questions:"
APPROVAL_QUESTION = "The plan is ready. Type APPROVE to approve it and start building."
# Pipeline state -> the run status the screens colour a step by.
RUN_STATUS = {"running": "running", "paused": "paused", "awaiting_approval": "paused", "needs_human": "gate_failed", "failed": "gate_failed"}


def _read_line(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8").strip()
    except OSError:
        return ""


def _read_overrides(d: Path) -> Dict[str, Any]:
    try:
        data = json.loads((d / BOARD_FILE).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return data if isinstance(data, dict) else {}


def _write_overrides(d: Path, data: Dict[str, Any]) -> None:
    (d / BOARD_FILE).write_text(json.dumps(data, indent=1, sort_keys=True) + "\n", encoding="utf-8")


def _iso(path: Path) -> str:
    try:
        return datetime.fromtimestamp(path.stat().st_mtime, tz=timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    except OSError:
        return ""


def _questions(host: Any, d: Path) -> List[Dict[str, Any]]:
    qf = host.tr.planning_file(d, "questions.md")
    return host.tr.parse_questions(qf.read_text(encoding="utf-8")) if qf.is_file() else []


def _open_questions(host: Any, d: Path) -> List[Dict[str, Any]]:
    return [q for q in _questions(host, d) if not str(q["answer"]).strip()]


def _awaiting_approval(summary: dict) -> bool:
    return summary["pipeline"]["state"] == "awaiting_approval" and not summary["approved"]


def phases(host: Any) -> dict:
    steps = host.pipeline["plan"] + host.pipeline["build"]
    return {"phases": [
        {"key": "pipeline", "label": "Pipeline", "tasks": steps, "manual": False, "graph": host.pipeline.get("graph")},
        {"key": "review", "label": "Review", "tasks": [], "manual": True},
        {"key": "done", "label": "Done", "tasks": [], "manual": True},
    ]}


ARTIFACT_ROOTS = ("planning", "specs", "wiki")
ARTIFACT_TOP = ("story.md", "input.md")
ARTIFACT_ORDER = ("story", "input", "discovery", "scope", "questions", "challenge", "design", "critique", "spec", "grapes",
                  "amigo-product", "amigo-dev", "amigo-test")
ARTIFACT_MAX = 400_000


def list_artifacts(d: Path) -> List[dict]:
    """The work item's documents a person reads: story, planning/, specs/, wiki/ (markdown only), in reading order."""
    found: List[Path] = [d / n for n in ARTIFACT_TOP]
    for root in ARTIFACT_ROOTS:
        found += sorted((d / root).glob("*.md")) if (d / root).is_dir() else []
    found += sorted((d / "planning" / "history").glob("*/*/*.md"))  # earlier plans, newest last
    out = []
    for p in found:
        if not p.is_file():
            continue
        rel = p.relative_to(d).as_posix()
        out.append({"path": rel, "name": p.stem, "group": "history" if rel.startswith("planning/history/") else rel.split("/")[0] if "/" in rel else "story",
                    "size": p.stat().st_size, "updated_at": _iso(p)})
    rank = {n: i for i, n in enumerate(ARTIFACT_ORDER)}
    return sorted(out, key=lambda a: (a["group"] in ("wiki", "history"), a["group"] == "history", rank.get(a["name"], len(rank)), a["path"]))


def read_artifact(d: Path, rel: str) -> Optional[str]:
    """The text of one document, or None when the path is not one of the work item's documents."""
    parts = Path(rel).parts
    ok = rel in ARTIFACT_TOP or (len(parts) == 2 and parts[0] in ARTIFACT_ROOTS and rel.endswith(".md") and ".." not in parts) or (
        len(parts) == 5 and parts[:2] == ("planning", "history") and parts[3] in ("planning", "specs") and rel.endswith(".md") and ".." not in parts)
    if not ok:
        return None
    p = (d / rel).resolve()
    if d.resolve() not in p.parents or not p.is_file():
        return None
    return p.read_text(encoding="utf-8", errors="replace")[:ARTIFACT_MAX]


def read_turns(run_dir: Path) -> List[dict]:
    """The engine's turns.jsonl folded to one record per turn: step, status, started, finished, reply/error."""
    out: List[dict] = []
    try:
        lines = (run_dir / "turns.jsonl").read_text(encoding="utf-8").splitlines()
    except OSError:
        return []
    for line in lines:
        try:
            r = json.loads(line)
            n = int(r["n"])
        except (ValueError, KeyError, TypeError):
            continue
        if r.get("event") == "start":
            # Every start is a new turn: the counter restarted whenever the pipeline was replayed, so n repeats.
            out.append({"n": n, "step": r.get("step", ""), "status": "running", "started": r.get("at"),
                        "finished": None, "agent": r.get("agent", ""), "reply": "", "error": ""})
            continue
        t = next((x for x in reversed(out) if x["n"] == n and x["step"] == r.get("step", "") and x["finished"] is None), None)
        if t is None:  # an end with no start (an older log): its own record
            t = {"n": n, "step": r.get("step", ""), "status": "running", "started": r.get("at"), "finished": None,
                 "agent": "", "reply": "", "error": ""}
            out.append(t)
        t.update(status=r.get("status", "completed"), finished=r.get("at"), reply=r.get("reply", ""), error=r.get("error", ""))
    return out


def _events_from_turns(run_dir: Path) -> List[str]:
    """Leveled events (as jsonl lines) rebuilt from turns.jsonl: what an older run recorded."""
    seen: Dict[str, int] = {}
    tries: Dict[int, int] = {}
    out: List[str] = []
    try:
        raw = (run_dir / "turns.jsonl").read_text(encoding="utf-8").splitlines()
    except OSError:
        return []
    for line in raw:
        try:
            r = json.loads(line)
            n = int(r["n"])
        except (ValueError, KeyError, TypeError):
            continue
        step = r.get("step", "")
        if r.get("event") == "start":
            tries[n] = seen[step] = seen.get(step, -1) + 1
            ev = {"level": "info", "msg": f"{r.get('agent') or 'agent'} started turn {n}"}
        elif r.get("status") == "failed":
            ev = {"level": "error", "msg": f"turn {n} failed: {r.get('error', '')}"}
        elif (r.get("reply") or "").strip():
            ev = {"level": "info", "msg": f"replied:\n{r['reply'].strip()}"}
        else:
            ev = {"level": "warn", "msg": f"turn {n} finished with no output"}
        out.append(json.dumps({"at": r.get("at", ""), "step": step, "try": tries.get(n), **ev}))
    return out


def _when(stamp: Any) -> Optional[datetime]:
    try:
        return datetime.fromisoformat(str(stamp))
    except ValueError:
        return None


def read_events(run_dir: Path, step: str = "", try_: Optional[int] = None, limit: int = 3000) -> List[dict]:
    """The engine's leveled events, oldest first. A line belongs to the try (turn) of its step that was current when it was
    written: judged by time against the turn log, so logs written before the engine numbered its tries still sort right."""
    try:
        lines = (run_dir / "log.jsonl").read_text(encoding="utf-8").splitlines()
    except OSError:
        lines = _events_from_turns(run_dir)  # a run made before the leveled log existed
    starts: Dict[str, List[datetime]] = {}
    for t in read_turns(run_dir):
        when = _when(t["started"])
        if when is not None:
            starts.setdefault(t["step"], []).append(when)
    out: List[dict] = []
    for line in lines[-limit:]:
        try:
            e = json.loads(line)
        except ValueError:
            continue
        if not isinstance(e, dict) or not e.get("msg"):
            continue
        if step and e.get("step") != step:
            continue
        mine, when = starts.get(e.get("step", "")), _when(e.get("at"))
        which = e.get("try")  # a line with no usable time keeps the try the engine stamped on it
        if mine and when is not None:
            which = max(0, sum(1 for st in mine if st <= when) - 1)  # before the first turn: with the first
        if try_ is not None and which not in (None, try_):
            continue
        out.append({"at": e.get("at", ""), "level": e.get("level", "info"), "step": e.get("step", ""), "try": which, "msg": e["msg"]})
    return out


def _runs(host: Any, d: Path, pipe: dict, run_dir: Optional[Path] = None) -> List[dict]:
    """One record per step already reached; a step an agent worked on has one per attempt (its turns)."""
    steps = host.pipeline["plan"] + host.pipeline["build"]
    state = pipe["state"]
    if state == "idle":
        return []
    stamp = _iso(d / "pipeline-state.json")
    reached = len(steps) if state == "done" else (steps.index(pipe["step"]) if pipe["step"] in steps else 0) + 1
    turns = read_turns(run_dir) if run_dir else []
    out = []
    for i, step in enumerate(steps[:reached]):
        last = i == reached - 1 and state != "done"
        mine = [t for t in turns if t["step"] == step]
        if not mine:
            out.append({"phase": "pipeline", "task_key": step, "iteration": 0, "task_id": f"{step}:-",
                        "status": RUN_STATUS.get(state, "running") if last else "completed",
                        "started_at": stamp, "finished_at": None if last else stamp})
            continue
        events = read_events(run_dir, step) if run_dir else []
        for k, t in enumerate(mine):
            status = t["status"]
            if status == "completed":
                # The agent finished its turn, but the step can still have stopped on it: read how this try ended.
                stops = [e["msg"] for e in events if e["try"] == k and re.match(r"(needs_human|failed)\b", e["msg"])]
                if stops:
                    status = "failed" if stops[-1].startswith("failed") else "gate_failed"
            if status == "running" and state != "running":
                status = "failed"  # the turn never finished and nothing is running it now
            elif status == "completed" and last and k == len(mine) - 1:
                status = RUN_STATUS.get(state, "running") if state != "running" else "running"
            out.append({"phase": "pipeline", "task_key": step, "iteration": k, "task_id": f"{step}:{k}",
                        "status": status, "started_at": t["started"] or stamp, "finished_at": t["finished"]})
    return out


def board_story(host: Any, ctx: Any, story: str) -> dict:
    s = host.summarize(ctx, story)
    d = host.item(ctx, story)
    ov = _read_overrides(d)
    runs = _runs(host, d, s["pipeline"], host.paths(ctx)[1] / story)
    done = s["pipeline"]["state"] == "done"
    title = ov.get("title") or s["title"]
    return {
        "id": story, "workspace": _read_line(d / "workspace"), "title": title, "status": "closed" if done else "open",
        "epic_id": story, "epic_title": title, "project_path": "default",
        "phase": "done" if done else "pipeline", "phase_label": "Done" if done else "Pipeline",
        "current_run": None if done or not runs else runs[-1],
        "priority": ov.get("priority"), "owner": "", "pending_open_questions": bool(s["questions"]["open"]) or _awaiting_approval(s),
        "recommendation": None, "start_date": ov.get("start_date"), "due_date": ov.get("due_date"),
        "rank": ov.get("rank"), "story_points": ov.get("story_points"), "depends_on": list(ov.get("depends_on") or []),
    }


def _comments(host: Any, d: Path, summary: dict) -> List[dict]:
    """The thread the screens read: answers so far, why the pipeline stopped, and the question waiting on a person."""
    stamp = _iso(d / "pipeline-state.json") or _iso(d)
    out: List[dict] = []

    def add(text: str) -> None:
        out.append({"id": f"c{len(out) + 1}", "author": "team-rocket", "text": text, "created_at": stamp})

    answered = [q for q in _questions(host, d) if str(q["answer"]).strip()]
    if answered:
        add("Answered so far:\n\n" + "\n".join(f"- {q['id']}: {q['text']}\n  Answer: {q['answer']}" for q in answered))
    pipe = summary["pipeline"]
    if pipe["state"] in ("needs_human", "failed") and pipe.get("reason"):
        add(f"The pipeline stopped at {pipe['step']}: {pipe['reason']}")
    open_q = _open_questions(host, d)
    if open_q:
        add("## OPEN QUESTIONS\n" + "\n".join(f"{i}. {q['id']}: {q['text']}" for i, q in enumerate(open_q, 1)) + "\n\n---\nAnswer each question below.")
    elif _awaiting_approval(summary):
        add("## OPEN QUESTIONS\n1. " + APPROVAL_QUESTION + "\n\n---\nType APPROVE below.")
    return out


OWNER_AUTHOR = "owner"  # who a note posted from the board is attributed to on the epic


def epic_notes(host: Any, ctx: Any, d: Path) -> tuple:
    """(epic id, [comments]) from the story's beads epic; ('', []) when there is no epic or the tracker has nothing."""
    try:
        epic = host.tr.story_epic(d)
        raw = host.tr.make_bd_runner(str(host.paths(ctx)[2]))(["comments", epic, "--json"])
        items = json.loads(raw) if raw.strip() else []
    except (host.tr.GateFailure, ValueError):
        return "", []
    return epic, [c for c in items if isinstance(c, dict)]


def story_detail(host: Any, ctx: Any, story: str) -> dict:
    s = host.summarize(ctx, story)
    d = host.item(ctx, story)
    ov = _read_overrides(d)
    input_md = d / "input.md"
    description = ov.get("description")
    if description is None:
        description = input_md.read_text(encoding="utf-8") if input_md.is_file() else ""
    return {
        "id": story, "title": ov.get("title") or s["title"], "description": description,
        "status": "closed" if s["pipeline"]["state"] == "done" else "open", "issue_type": "story",
        "priority": ov.get("priority"), "owner": "", "created_at": _iso(d / "story.md"), "updated_at": _iso(d / "pipeline-state.json") or _iso(d / "story.md"),
        "comments": [{"id": "n" + str(c.get("id", "")), "author": OWNER_AUTHOR, "text": str(c.get("text", "")),
                      "created_at": str(c.get("created_at", ""))} for c in epic_notes(host, ctx, d)[1]
                     if c.get("author") == OWNER_AUTHOR] + _comments(host, d, s), "start_date": ov.get("start_date"), "due_date": ov.get("due_date"),
        "rank": ov.get("rank"), "story_points": ov.get("story_points"), "depends_on": list(ov.get("depends_on") or []),
        "chats": list(ov.get("chats") or []),
    }


def _restart_at(host: Any, d: Path, step: str, reason: str) -> None:
    """Point the stored pipeline state at `step`, so the next play starts there."""
    (d / "pipeline-state.json").write_text(json.dumps({"state": "paused", "step": step, "reason": reason}), encoding="utf-8")


def parse_answers(text: str) -> Dict[int, str]:
    """`1. answer` lines from the screens' answer form; an unnumbered line continues the answer before it."""
    out: Dict[int, str] = {}
    cur: Optional[int] = None
    for line in text.splitlines():
        m = re.match(r"^\s*(\d+)\.\s*(.*)$", line)
        if m:
            cur = int(m.group(1))
            out[cur] = m.group(2)
        elif cur is not None and line.strip():
            out[cur] += "\n" + line.strip()
    return out


def routes(host: Any, Route: Callable[..., Any]) -> List[Any]:
    """`host` carries what routes.py owns: tr, pipeline, summarize, item, paths, owner_only, json, err, body, control, create_story."""

    def story_or_404(ctx: Any, request: web.Request):
        d = host.item(ctx, request.match_info["story"])
        return d

    async def get_phases(request: web.Request, ctx: Any) -> web.Response:
        return host.json(phases(host))

    async def list_stories(request: web.Request, ctx: Any) -> web.Response:
        root, _, _ = host.paths(ctx)
        items = root / host.project / "work-items"
        ids = sorted(p.name for p in items.iterdir() if p.is_dir()) if items.is_dir() else []
        return host.json({"stories": [board_story(host, ctx, s) for s in ids], "project_paths": [host.project]})

    async def history(request: web.Request, ctx: Any) -> web.Response:
        story = request.match_info["story"]
        d = host.item(ctx, story)
        if d is None:
            return host.err("not_found", "no such story", 404)
        runs = _runs(host, d, host.summarize(ctx, story)["pipeline"], host.paths(ctx)[1] / story)
        current = runs[-1] if runs and host.summarize(ctx, story)["pipeline"]["state"] != "done" else None
        return host.json({"current_run": current, "history": runs[:-1] if current else runs})  # the screen adds current_run itself

    async def log(request: web.Request, ctx: Any) -> web.Response:
        """The text of one attempt (task_id = "<step>:<n>"): what the agent said, or why the turn failed."""
        story = request.match_info["story"]
        if host.item(ctx, story) is None:
            return host.err("not_found", "no such story", 404)
        step, _, k = request.query.get("task_id", "").partition(":")
        mine = [t for t in read_turns(host.paths(ctx)[1] / story) if t["step"] == step]
        if step in host.pipeline["plan"] + host.pipeline["build"] and (k == "-" or not mine):
            # No agent turn for this step: say what the engine did instead of showing nothing.
            pipe = host.summarize(ctx, story)["pipeline"]
            if pipe["step"] == step and pipe["state"] not in ("running", "idle", "done") and pipe.get("reason"):
                text = f"No agent ran for {step}.\n\nThe pipeline stopped here: {pipe['reason']}"
            elif pipe["step"] == step and pipe["state"] == "running":
                text = f"{step} is starting: no agent turn has begun yet."
            else:
                text = f"{step}: the engine checked this step; no agent turn was needed."
            return host.json({"running": False, "text": text})
        if not k.isdigit() or int(k) >= len(mine):
            return host.json({"running": False, "text": ""})
        t = mine[int(k)]
        running = t["status"] == "running" and host.running(story)
        head = f"{t['agent'] or 'agent'} · {step} · started {t['started']}"
        body = t["error"] and f"FAILED: {t['error']}" or t["reply"] or ("(working: nothing reported yet)" if running else "(no output)")
        return host.json({"running": running, "text": f"{head}\n\n{body}"})

    async def logs(request: web.Request, ctx: Any) -> web.Response:
        """The story's leveled log (optionally one step, one try); the viewer filters by level and text."""
        story = request.match_info["story"]
        if host.item(ctx, story) is None:
            return host.err("not_found", "no such story", 404)
        k = request.query.get("try", "")
        entries = read_events(host.paths(ctx)[1] / story, request.query.get("step", ""), int(k) if k.isdigit() else None)
        return host.json({"entries": entries, "running": host.running(story)})

    async def artifacts(request: web.Request, ctx: Any) -> web.Response:
        d = host.item(ctx, request.match_info["story"])
        if d is None:
            return host.err("not_found", "no such story", 404)
        return host.json({"artifacts": list_artifacts(d)})

    async def artifact(request: web.Request, ctx: Any) -> web.Response:
        d = host.item(ctx, request.match_info["story"])
        if d is None:
            return host.err("not_found", "no such story", 404)
        rel = request.query.get("path", "")
        text = read_artifact(d, rel)
        if text is None:
            return host.err("not_found", "no such document", 404)
        return host.json({"path": rel, "text": text})

    async def notes(request: web.Request, ctx: Any) -> web.Response:
        """What the agents logged on the story's beads epic (decisions, reasons, evidence)."""
        d = host.item(ctx, request.match_info["story"])
        if d is None:
            return host.err("not_found", "no such story", 404)
        epic, items = epic_notes(host, ctx, d)
        if not epic:
            return host.json({"epic": "", "notes": []})
        return host.json({"epic": epic, "notes": [
            {"id": str(c.get("id", "")), "author": str(c.get("author", "")), "text": str(c.get("text", "")),
             "created_at": str(c.get("created_at", ""))} for c in items if isinstance(c, dict)]})

    async def detail(request: web.Request, ctx: Any) -> web.Response:
        if story_or_404(ctx, request) is None:
            return host.err("not_found", "no such story", 404)
        return host.json(story_detail(host, ctx, request.match_info["story"]))

    def owner(op: str, then: Callable[..., Any]):
        async def run(request: web.Request, ctx: Any) -> web.StreamResponse:
            denied = await host.owner_only(request, ctx, op)
            if denied is not None:
                return denied
            return await then(request, ctx)
        return run

    async def run_pipeline(request: web.Request, ctx: Any) -> web.StreamResponse:
        story = request.match_info["story"]
        resp = await host.control(ctx, story, "play")
        if resp.status >= 400:
            return resp
        return host.json({"ok": True, "task_id": story})

    async def pause(request: web.Request, ctx: Any) -> web.StreamResponse:
        resp = await host.control(ctx, request.match_info["story"], "pause")
        return resp

    async def restart_at(request: web.Request, ctx: Any, step: str, reason: str) -> web.StreamResponse:
        story = request.match_info["story"]
        d = host.item(ctx, story)
        if d is None:
            return host.err("not_found", "no such story", 404)
        if host.running(story):
            return host.err("running", "pause the pipeline first", 409)
        _restart_at(host, d, step, reason)
        return await run_pipeline(request, ctx)

    async def resume_implementation(request: web.Request, ctx: Any) -> web.StreamResponse:
        # After a review asks for changes, building starts again at the approval check, not at implement.
        return await restart_at(request, ctx, "approval", "looped back to implementation by a person")

    async def resume_planning(request: web.Request, ctx: Any) -> web.StreamResponse:
        # A re-scope keeps the earlier plan: archived, then amended by the planning steps; handover reconciles the tasks.
        d = host.item(ctx, request.match_info["story"])
        if d is not None and not host.running(request.match_info["story"]):
            host.tr.archive_plan(d, datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ"))
            # The approval was of the old plan's hashes; a re-scoped plan has to be approved again.
            (d / "planning" / "approval.md").unlink(missing_ok=True)
        return await restart_at(request, ctx, "analyze", "looped back to planning by a person")

    async def record_chat(request: web.Request, ctx: Any) -> web.StreamResponse:
        d = host.item(ctx, request.match_info["story"])
        body = await host.body(request)
        key, agent = body.get("slot_key"), body.get("agent")
        if d is None or not isinstance(key, str) or not re.fullmatch(r"[A-Za-z0-9._-]{1,160}", key) or not isinstance(agent, str):
            return host.err("bad_request", "a known story, a chat key and an agent are required")
        ov = _read_overrides(d)
        chats = [c for c in ov.get("chats") or [] if c.get("slot_key") != key]
        chats.append({"slot_key": key, "agent": agent, "title": str(body.get("title") or key)[:120], "created_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")})
        ov["chats"] = chats
        _write_overrides(d, ov)
        return host.json({"ok": True})

    async def advance(request: web.Request, ctx: Any) -> web.StreamResponse:
        return host.err("unsupported", "a story finishes when the pipeline reaches its wrap-up; there is no separate review step here", 400)

    async def comment(request: web.Request, ctx: Any) -> web.StreamResponse:
        story = request.match_info["story"]
        d = host.item(ctx, story)
        text = str((await host.body(request)).get("text") or "").strip()
        if d is None or not text:
            return host.err("bad_request", "a known story and some text are required")
        if not text.startswith(ANSWERS_HEAD):
            # A note from the owner: lands on the story's epic, which every agent reads (discover looks at the epic's comments).
            try:
                epic = host.tr.story_epic(d)
                with tempfile.NamedTemporaryFile("w", suffix=".txt", encoding="utf-8", delete=False) as f:
                    f.write(text)
                try:
                    host.tr.make_bd_runner(str(host.paths(ctx)[2]))(["comments", "add", epic, "-f", f.name, "-a", "owner"])
                finally:
                    os.unlink(f.name)
            except host.tr.GateFailure as exc:
                return host.err("no_epic", f"cannot attach the note: {exc}", 409)
            return host.json({"ok": True})
        answers = parse_answers(text)
        open_q = _open_questions(host, d)
        if open_q:
            for number, answer in answers.items():
                if not 1 <= number <= len(open_q):
                    return host.err("no_question", f"there is no question {number}", 404)
                host.tr.set_answer(d, open_q[number - 1]["id"], answer.strip())
            pipe = host.summarize(ctx, story)["pipeline"]
            if (pipe["state"] == "needs_human"
                    and str(pipe.get("reason", "")).startswith(QUESTIONS_REASON_TEXT) and not _open_questions(host, d)):
                await host.control(ctx, story, "play")  # the plan was waiting for exactly these answers
            return host.json({"ok": True})
        if _awaiting_approval(host.summarize(ctx, story)):
            if answers.get(1, "").strip().upper().startswith("APPROVE"):
                try:
                    host.tr.approve(d, "owner")
                except host.tr.GateFailure as exc:
                    return host.err("not_approvable", str(exc), 409)
                return host.json({"ok": True})
            return host.err("not_approved", "type APPROVE to approve the plan; to change it, answer the questions again", 400)
        return host.err("no_question", "there is no open question on this story", 404)

    async def update(request: web.Request, ctx: Any) -> web.StreamResponse:
        d = host.item(ctx, request.match_info["story"])
        body = await host.body(request)
        if d is None:
            return host.err("bad_request", "no such story")
        ov = _read_overrides(d)
        for key in OVERRIDES:
            if key in body:
                ov[key] = body[key]
        _write_overrides(d, ov)
        return host.json({"ok": True})

    async def add_dependency(request: web.Request, ctx: Any) -> web.StreamResponse:
        d = host.item(ctx, request.match_info["story"])
        dep = str((await host.body(request)).get("depends_on_id") or "")
        if d is None or not dep or host.item(ctx, dep) is None:
            return host.err("bad_request", "a known story and a known story to depend on are required")
        ov = _read_overrides(d)
        ov["depends_on"] = sorted(set(ov.get("depends_on") or []) | {dep})
        _write_overrides(d, ov)
        return host.json({"ok": True})

    async def remove_dependency(request: web.Request, ctx: Any) -> web.StreamResponse:
        d = host.item(ctx, request.match_info["story"])
        if d is None:
            return host.err("bad_request", "no such story")
        ov = _read_overrides(d)
        ov["depends_on"] = [x for x in ov.get("depends_on") or [] if x != request.match_info["depends_on_id"]]
        _write_overrides(d, ov)
        return host.json({"ok": True})

    async def create(request: web.Request, ctx: Any) -> web.StreamResponse:
        return await host.create_story(request, ctx)

    return [
        Route("GET", "/board/phases", get_phases),
        Route("GET", "/board/stories", list_stories),
        Route("POST", "/board/stories", create),
        Route("GET", "/board/stories/{story}/history", history),
        Route("GET", "/board/stories/{story}/log", log),
        Route("GET", "/board/stories/{story}/logs", logs),
        Route("GET", "/board/stories/{story}/artifacts", artifacts),
        Route("GET", "/board/stories/{story}/artifact", artifact),
        Route("GET", "/board/stories/{story}/notes", notes),
        Route("GET", "/board/stories/{story}/detail", detail),
        Route("POST", "/board/stories/{story}/run", owner("pipeline", run_pipeline)),
        Route("POST", "/board/stories/{story}/pause", owner("pipeline", pause)),
        Route("POST", "/board/stories/{story}/resume-implementation", owner("pipeline", resume_implementation)),
        Route("POST", "/board/stories/{story}/resume-planning", owner("pipeline", resume_planning)),
        Route("POST", "/board/stories/{story}/chats", owner("update", record_chat)),
        Route("POST", "/board/stories/{story}/advance", owner("pipeline", advance)),
        Route("POST", "/board/stories/{story}/comments", owner("answer", comment)),
        Route("POST", "/board/stories/{story}/update", owner("update", update)),
        Route("POST", "/board/stories/{story}/dependencies", owner("update", add_dependency)),
        Route("DELETE", "/board/stories/{story}/dependencies/{depends_on_id}", owner("update", remove_dependency)),
    ]
