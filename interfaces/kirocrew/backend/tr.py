#!/usr/bin/env python3
"""tr: the deterministic half of team-rocket.

Agents propose; this script decides. Every gate is a pure check that exits 0
(pass) or 1 (fail, reason on stderr) so a host can refuse to advance. Hosts
(Archon, KiroCrew, Claude Code) call it through the CLI and never re-implement
a gate.

Storage (decision D1):
  story dir   <stories-root>/<story-id>/   planning docs, human-readable md
  beads       work state: grapes, review subtasks, blocked state (via `bd`)
  Jira        mirrored back onto the original story (one adapter below)

Python 3.9+, stdlib only.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
from base64 import b64encode
from datetime import datetime, timezone
from pathlib import Path
from typing import Callable, Dict, List, Optional, Sequence, Tuple

DEFAULT_ROOT = ".team-rocket/stories"
_HERE = Path(__file__).resolve().parent
# Beside the script when installed (.archon/team-rocket/), one level up in core/.
TEMPLATE_DIR = _HERE / "templates" if (_HERE / "templates").is_dir() else _HERE.parent / "templates"
STORY_FILES = ("story.md", "questions.md", "grapes.md")
OPEN_STATUSES = ("open", "in_progress")


class GateFailure(Exception):
    """A gate refused. The message is the whole explanation shown to the human."""


# --------------------------------------------------------------------------- story files


def stories_root(arg: Optional[str]) -> Path:
    return Path(arg or os.environ.get("TR_STORIES") or DEFAULT_ROOT)


def story_dir(root: Path, story: str) -> Path:
    if not re.fullmatch(r"[A-Za-z0-9._-]+", story):
        raise GateFailure(f"invalid story id: {story!r}")
    return root / story


def init_story(root: Path, story: str, title: str = "") -> Path:
    """Scaffold a story directory from the templates. Never overwrites."""
    d = story_dir(root, story)
    d.mkdir(parents=True, exist_ok=True)
    for name in STORY_FILES:
        target = d / name
        if target.exists():
            continue
        text = (TEMPLATE_DIR / name).read_text(encoding="utf-8")
        target.write_text(text.replace("{{STORY}}", story).replace("{{TITLE}}", title), encoding="utf-8")
    return d


_QUESTION_HEAD = re.compile(r"^##\s+((?:Q|ASK)\d+)\b[ \t]*(.*)$")
_ANSWER_LINE = re.compile(r"^>\s*Answer:[ \t]*(.*)$")


def parse_questions(text: str) -> List[Dict[str, object]]:
    """Return [{id, text, answer}] for every `## Q<n>` / `## ASK<n>` entry.

    The answer is everything after the `> Answer:` line up to the next entry.
    An entry with no `> Answer:` line, or an empty one, is unanswered.
    """
    out: List[Dict[str, object]] = []
    cur: Optional[Dict[str, object]] = None
    in_answer = False
    for line in text.splitlines():
        head = _QUESTION_HEAD.match(line)
        if head:
            cur = {"id": head.group(1), "text": head.group(2).strip(), "answer": ""}
            out.append(cur)
            in_answer = False
            continue
        if cur is None:
            continue
        ans = _ANSWER_LINE.match(line)
        if ans:
            in_answer = True
            cur["answer"] = ans.group(1).strip()
        elif in_answer:
            cur["answer"] = (str(cur["answer"]) + "\n" + line).strip()
        else:
            cur["text"] = (str(cur["text"]) + " " + line.strip()).strip()
    return out


def set_answer(d: Path, qid: str, text: str) -> None:
    """Record the human's answer to one question in questions.md (replaces any earlier one)."""
    q = d / "questions.md"
    lines = q.read_text(encoding="utf-8").splitlines() if q.is_file() else []
    out: List[str] = []
    found = placed = skipping = False
    for line in lines:
        head = _QUESTION_HEAD.match(line)
        if head:
            if found and not placed:
                out.append(f"> Answer: {text}")
                placed = True
            found = found or head.group(1) == qid
            skipping = False
        if found and not placed and (_ANSWER_LINE.match(line) or skipping):
            if not skipping:
                out.append(f"> Answer: {text}")
                placed = True
                skipping = True
            continue
        if skipping and not head:
            continue
        out.append(line)
    if not found:
        raise GateFailure(f"no question {qid} in {q}")
    if not placed:
        out.append(f"> Answer: {text}")
    q.write_text("\n".join(out) + "\n", encoding="utf-8")


def unanswered(d: Path) -> List[str]:
    q = d / "questions.md"
    if not q.is_file():
        return []
    return [str(e["id"]) for e in parse_questions(q.read_text(encoding="utf-8")) if not str(e["answer"]).strip()]


def story_epic(d: Path) -> str:
    """The beads epic id recorded on the `- Beads epic:` line of story.md."""
    f = d / "story.md"
    text = f.read_text(encoding="utf-8") if f.is_file() else ""
    m = re.search(r"^-\s*Beads epic:[ \t]*([A-Za-z0-9._-]+)[ \t]*$", text, re.MULTILINE)
    if not m:
        raise GateFailure(f"{f}: no `- Beads epic: <id>` line; run gather first")
    return m.group(1)


def sha256_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def approve(d: Path, by: str) -> Path:
    grapes = d / "grapes.md"
    if not grapes.is_file() or not grapes.read_text(encoding="utf-8").strip():
        raise GateFailure("cannot approve: grapes.md is missing or empty")
    left = unanswered(d)
    if left:
        raise GateFailure("cannot approve: unanswered questions: " + ", ".join(left))
    p = d / "approval.md"
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    p.write_text(f"APPROVED\ngrapes-sha256: {sha256_file(grapes)}\nby: {by}\nat: {now}\n", encoding="utf-8")
    return p


# --------------------------------------------------------------------------- gates


def gate_questions(d: Path) -> None:
    left = unanswered(d)
    if left:
        raise GateFailure("unanswered questions: " + ", ".join(left))


def gate_approval(d: Path) -> None:
    gate_questions(d)
    p = d / "approval.md"
    if not p.is_file():
        raise GateFailure("no approval.md: awaiting human approval")
    lines = p.read_text(encoding="utf-8").splitlines()
    if not lines or lines[0].strip() != "APPROVED":
        raise GateFailure("approval.md does not start with APPROVED")
    recorded = next((ln.split(":", 1)[1].strip() for ln in lines if ln.startswith("grapes-sha256:")), "")
    grapes = d / "grapes.md"
    if not grapes.is_file():
        raise GateFailure("grapes.md is missing")
    if recorded != sha256_file(grapes):
        raise GateFailure("grapes.md changed after the approval: re-approve the current plan")


# --------------------------------------------------------------------------- tracker (beads)


Runner = Callable[[Sequence[str]], str]


def make_bd_runner(beads_dir: Optional[str] = None) -> Runner:
    """A runner for `bd`, aimed at one beads database without touching os.environ."""

    def run_bd(args: Sequence[str]) -> str:
        exe = os.environ.get("TR_BD", "bd")
        env = dict(os.environ)
        if beads_dir:
            env["BEADS_DIR"] = beads_dir
        proc = subprocess.run(
            [exe, *args], capture_output=True, text=True, encoding="utf-8", timeout=120, check=False, env=env
        )
        if proc.returncode != 0:
            raise GateFailure(f"bd {' '.join(args)} failed: {proc.stderr.strip() or proc.stdout.strip()}")
        return proc.stdout

    return run_bd


bd_runner = make_bd_runner()


def _issues(raw: str) -> List[dict]:
    data = json.loads(raw or "[]")
    if isinstance(data, dict):
        data = data.get("issues", data.get("items", []))
    return [i for i in data if isinstance(i, dict)]


def is_review(issue: dict) -> bool:
    """A review subtask carries the `review` label (created from a PR comment)."""
    return "review" in [str(x).lower() for x in issue.get("labels") or []]


def story_tasks(epic: str, run: Runner = bd_runner) -> Tuple[List[dict], List[str]]:
    tasks = _issues(run(["list", "--parent", epic, "--all", "--json", "--limit", "0"]))
    ready = [str(i.get("id")) for i in _issues(run(["ready", "--parent", epic, "--json"]))]
    return tasks, ready


def loop_status(epic: str, run: Runner = bd_runner) -> Tuple[str, Dict[str, int]]:
    """COMPLETE / CONTINUE / PARKED / STUCK for the implement loop (decision D5).

    A blocked grape is skipped. When nothing is ready and something is blocked
    the story PARKS for a human instead of looping on it.
    """
    tasks, ready = story_tasks(epic, run)
    counts = {"open": 0, "blocked": 0, "closed": 0, "ready": len(ready)}
    for t in tasks:
        s = str(t.get("status", "")).lower()
        if s in OPEN_STATUSES:
            counts["open"] += 1
        elif s == "blocked":
            counts["blocked"] += 1
        elif s == "closed":
            counts["closed"] += 1
    if counts["open"] and ready:
        return "CONTINUE", counts
    if counts["open"] or counts["blocked"]:
        return ("PARKED" if counts["blocked"] else "STUCK"), counts
    return "COMPLETE", counts


def gate_grapes_closed(epic: str, run: Runner = bd_runner) -> None:
    state, counts = loop_status(epic, run)
    if state != "COMPLETE":
        raise GateFailure(f"grapes not all closed ({state}): {counts}")


def gate_dev_done(d: Path, epic: str, run: Runner = bd_runner) -> None:
    """Nothing owed: no open question, no open grape or review subtask, nothing blocked."""
    gate_questions(d)
    tasks, _ = story_tasks(epic, run)
    owed = [
        f"{t.get('id')} [{'review' if is_review(t) else 'grape'}:{t.get('status')}]"
        for t in tasks
        if str(t.get("status", "")).lower() != "closed"
    ]
    if owed:
        raise GateFailure("still owed: " + ", ".join(owed))


# --------------------------------------------------------------------------- Jira (one adapter)


def _jira_request(method: str, path: str, body: Optional[dict] = None) -> dict:
    base = os.environ.get("JIRA_BASE_URL", "").rstrip("/")
    email, token = os.environ.get("JIRA_EMAIL", ""), os.environ.get("JIRA_API_TOKEN", "")
    if not (base and email and token):
        raise GateFailure("Jira needs JIRA_BASE_URL, JIRA_EMAIL and JIRA_API_TOKEN")
    auth = b64encode(f"{email}:{token}".encode("utf-8")).decode("ascii")
    req = urllib.request.Request(
        base + path,
        method=method,
        data=json.dumps(body).encode("utf-8") if body is not None else None,
        headers={"Authorization": f"Basic {auth}", "Content-Type": "application/json", "Accept": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:  # noqa: S310 - operator-configured host
            raw = resp.read().decode("utf-8")
    except urllib.error.HTTPError as exc:
        raise GateFailure(f"Jira {method} {path} -> HTTP {exc.code}") from exc
    except urllib.error.URLError as exc:
        raise GateFailure(f"Jira {method} {path} unreachable: {exc.reason}") from exc
    return json.loads(raw) if raw.strip() else {}


def _adf_text(node: object) -> str:
    if isinstance(node, dict):
        if node.get("type") == "text":
            return str(node.get("text", ""))
        parts = [_adf_text(c) for c in node.get("content", [])]
        return ("\n".join(parts) if node.get("type") in ("doc", "bulletList", "orderedList") else "".join(parts)) + (
            "\n" if node.get("type") in ("paragraph", "heading", "listItem") else ""
        )
    return ""


def jira_get(key: str) -> dict:
    data = _jira_request("GET", f"/rest/api/3/issue/{key}?fields=summary,description,status")
    f = data.get("fields", {})
    desc = f.get("description")
    return {
        "key": data.get("key", key),
        "summary": f.get("summary", ""),
        "status": (f.get("status") or {}).get("name", ""),
        "description": _adf_text(desc).strip() if isinstance(desc, dict) else str(desc or ""),
    }


def jira_comment(key: str, text: str) -> None:
    paragraphs = [p for p in text.split("\n\n") if p.strip()] or [text]
    adf = {
        "type": "doc",
        "version": 1,
        "content": [{"type": "paragraph", "content": [{"type": "text", "text": p}]} for p in paragraphs],
    }
    _jira_request("POST", f"/rest/api/3/issue/{key}/comment", {"body": adf})


def jira_transition(key: str, name: str) -> None:
    options = _jira_request("GET", f"/rest/api/3/issue/{key}/transitions").get("transitions", [])
    match = next((t for t in options if str(t.get("name", "")).lower() == name.lower()), None)
    if match is None:
        raise GateFailure(f"no transition {name!r} on {key}; available: {[t.get('name') for t in options]}")
    _jira_request("POST", f"/rest/api/3/issue/{key}/transitions", {"transition": {"id": match["id"]}})


# --------------------------------------------------------------------------- CLI


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="tr", description=__doc__.split("\n\n")[0])
    p.add_argument("--root", help=f"stories root (env TR_STORIES, default {DEFAULT_ROOT})")
    sub = p.add_subparsers(dest="cmd", required=True)

    s = sub.add_parser("init", help="scaffold a story directory")
    s.add_argument("story")
    s.add_argument("--title", default="")

    sub.add_parser("epic", help="print the beads epic id recorded in story.md").add_argument("story")

    s = sub.add_parser("answer", help="record the human's answer to one question")
    s.add_argument("story")
    s.add_argument("question")
    s.add_argument("text")

    s = sub.add_parser("approve", help="record human approval of the current grapes.md")
    s.add_argument("story")
    s.add_argument("--by", default=os.environ.get("USER", "human"))

    g = sub.add_parser("gate", help="exit 0 to pass, 1 to refuse")
    gs = g.add_subparsers(dest="gate", required=True)
    for name in ("questions", "approval"):
        gs.add_parser(name).add_argument("story")
    for name in ("grapes-closed", "dev-done"):
        x = gs.add_parser(name)
        x.add_argument("story")
        x.add_argument("--epic", required=True)

    st = sub.add_parser("status", help="implement-loop state for a beads epic")
    st.add_argument("--epic", required=True)

    j = sub.add_parser("jira", help="read / sync the original Jira story")
    js = j.add_subparsers(dest="op", required=True)
    js.add_parser("get").add_argument("key")
    c = js.add_parser("comment")
    c.add_argument("key")
    c.add_argument("file", help="file with the comment text, or - for stdin")
    t = js.add_parser("transition")
    t.add_argument("key")
    t.add_argument("name")
    return p


def run(argv: Optional[Sequence[str]] = None, bd: Runner = bd_runner) -> int:
    args = build_parser().parse_args(argv)
    try:
        if args.cmd == "init":
            print(init_story(stories_root(args.root), args.story, args.title))
        elif args.cmd == "epic":
            print(story_epic(story_dir(stories_root(args.root), args.story)))
        elif args.cmd == "answer":
            set_answer(story_dir(stories_root(args.root), args.story), args.question, args.text)
        elif args.cmd == "approve":
            print(approve(story_dir(stories_root(args.root), args.story), args.by))
        elif args.cmd == "gate":
            d = story_dir(stories_root(args.root), args.story)
            if args.gate == "questions":
                gate_questions(d)
            elif args.gate == "approval":
                gate_approval(d)
            elif args.gate == "grapes-closed":
                gate_grapes_closed(args.epic, bd)
            else:
                gate_dev_done(d, args.epic, bd)
            print(f"PASS {args.gate}")
        elif args.cmd == "status":
            state, counts = loop_status(args.epic, bd)
            print(state)
            print(json.dumps(counts, sort_keys=True), file=sys.stderr)
        elif args.cmd == "jira":
            if args.op == "get":
                print(json.dumps(jira_get(args.key), indent=2))
            elif args.op == "comment":
                text = sys.stdin.read() if args.file == "-" else Path(args.file).read_text(encoding="utf-8")
                jira_comment(args.key, text)
            else:
                jira_transition(args.key, args.name)
    except GateFailure as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(run())
