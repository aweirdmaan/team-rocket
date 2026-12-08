#!/usr/bin/env python3
"""tr: the deterministic half of team-rocket.

Agents propose; this script decides. Every gate is a pure check that exits 0
(pass) or 1 (fail, reason on stderr) so a host can refuse to advance. Hosts
(Archon, KiroCrew, Claude Code) call it through the CLI and never re-implement
a gate.

Storage (decision D1):
  work item   <projects-root>/<project>/work-items/<KEY>/   story.md, wiki/, planning/, specs/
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

DEFAULT_ROOT = ".team-rocket/projects"
_HERE = Path(__file__).resolve().parent
# Beside the script when installed (.archon/team-rocket/), one level up in core/.
TEMPLATE_DIR = _HERE / "templates" if (_HERE / "templates").is_dir() else _HERE.parent / "templates"
OPEN_STATUSES = ("open", "in_progress")


# --------------------------------------------------------------------------- layout
#
#   <projects-root>/
#     <project>/
#       repos/<repo>/            clones the work is done in
#       work-items/<KEY>/        one work item (a Jira key or a slug)
#         story.md               WHY and WHAT; frontmatter below
#         wiki/                  localised knowledge (Confluence, Jira, docs), one page per file
#         planning/              agent discussion and the human's input: discovery, scope,
#                                challenge, design, critique, questions, grapes, approval
#         specs/                 the generated behaviours and test cases
#
# Every markdown file the harness is meant to find starts with frontmatter (SCHEMAS).


PROJECT_DIRS = ("repos", "work-items")
ITEM_DIRS = ("wiki", "planning", "specs")
STORY_STATUSES = ("draft", "planning", "approved", "building", "done")
DOC_STATUSES = ("draft", "final")
WIKI_SOURCES = ("confluence", "jira", "github", "file", "web", "other")
AMIGOS = ("amigo-product", "amigo-dev", "amigo-test")  # three fresh readings of the finished plan
PLAN_REVIEWS = ("challenge", "critique") + AMIGOS
# verify reviews the whole diff after the build; grape-<task>.md reviews one grape's commits inside the loop.
REVIEWS = PLAN_REVIEWS + ("verify",)
BUILD_REVIEWS = ("verify", "grape-review")  # reviews of code: fixes name a commit, the reviewer confirms
# kind of each planning file, by name; any other planning/*.md must still declare a known kind.
PLANNING_KINDS = ("discovery", "scope", "challenge", "design", "critique", "questions", "grapes", "verify", "grape-review", "note") + AMIGOS
SCHEMAS: Dict[str, dict] = {
    "story": {"required": ("id", "title", "project", "status"), "enums": {"status": STORY_STATUSES}},
    "wiki": {"required": ("title", "source", "summary"), "enums": {"source": WIKI_SOURCES}},
    "planning": {
        "required": ("kind", "story", "status"),
        "enums": {"kind": PLANNING_KINDS, "status": DOC_STATUSES},
    },
    "spec": {"required": ("kind", "story", "status"), "enums": {"kind": ("spec",), "status": DOC_STATUSES}},
}
REVIEW_VERDICTS = ("findings", "none")
_ID = re.compile(r"[A-Za-z0-9._-]+")
STORY_FILE = "story.md"
SETTABLE = ("beads_epic", "external_id", "status", "repos")


class GateFailure(Exception):
    """A gate refused. The message is the whole explanation shown to the human."""


def projects_root(arg: Optional[str]) -> Path:
    return Path(arg or os.environ.get("TR_PROJECTS") or DEFAULT_ROOT)


def _check_id(kind: str, value: str) -> str:
    if not _ID.fullmatch(value) or value in (".", ".."):
        raise GateFailure(f"invalid {kind} id: {value!r}")
    return value


def list_projects(root: Path) -> List[str]:
    return sorted(p.name for p in root.iterdir() if (p / "work-items").is_dir()) if root.is_dir() else []


def resolve_project(root: Path, project: Optional[str] = None) -> str:
    """The named project, else $TR_PROJECT, else the only project under root."""
    name = project or os.environ.get("TR_PROJECT")
    if name:
        return _check_id("project", name)
    found = list_projects(root)
    if len(found) == 1:
        return found[0]
    if not found:
        raise GateFailure(f"no project under {root}: pass --project <name> (or set TR_PROJECT) to create one")
    raise GateFailure(f"several projects under {root} ({', '.join(found)}): pass --project or set TR_PROJECT")


def story_dir(root: Path, story: str, project: Optional[str] = None) -> Path:
    """An existing work item. `story` is `KEY` or `PROJECT/KEY`; a bare KEY is searched for."""
    if "/" in story:
        project, story = story.split("/", 1)
    _check_id("story", story)
    if project or os.environ.get("TR_PROJECT"):
        proj = _check_id("project", project or os.environ["TR_PROJECT"])
        return root / proj / "work-items" / story
    hits = [root / p / "work-items" / story for p in list_projects(root) if (root / p / "work-items" / story).is_dir()]
    if len(hits) > 1:
        raise GateFailure(f"{story} exists in several projects; pass --project or use PROJECT/{story}")
    if not hits:
        raise GateFailure(f"no work item {story!r} under {root}; run init first")
    return hits[0]


def today() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")


def _fill(text: str, **vars: str) -> str:
    for k, v in vars.items():
        text = text.replace("{{" + k + "}}", v)
    return text


def init_story(
    root: Path, story: str, title: str = "", project: Optional[str] = None, repos: Sequence[str] = ()
) -> Path:
    """Scaffold a work item from the templates. Never overwrites."""
    _check_id("story", story)
    proj = resolve_project(root, project)
    pdir = root / proj
    for sub in PROJECT_DIRS:
        (pdir / sub).mkdir(parents=True, exist_ok=True)
    d = pdir / "work-items" / story
    for sub in ITEM_DIRS:
        (d / sub).mkdir(parents=True, exist_ok=True)
    fill = dict(STORY=story, TITLE=title or story, PROJECT=proj, DATE=today(), REPOS=", ".join(repos))
    for rel, template in (
        (STORY_FILE, "story.md"),
        ("planning/questions.md", "questions.md"),
        ("planning/grapes.md", "grapes.md"),
        ("specs/spec.md", "spec.md"),
    ):
        target = d / rel
        if not target.exists():
            target.write_text(_fill((TEMPLATE_DIR / template).read_text(encoding="utf-8"), **fill), encoding="utf-8")
    return d


def planning_file(d: Path, name: str) -> Path:
    return d / "planning" / name


def path_of(d: Path, which: str) -> Path:
    """Where a part of a work item lives; `repos` is the project's, shared by its work items."""
    if which == "repos":
        return d.parent.parent / "repos"
    if which in ITEM_DIRS:
        return d / which
    if which == "story":
        return d
    raise GateFailure(f"unknown part {which!r}; one of story, repos, {', '.join(ITEM_DIRS)}")


# --------------------------------------------------------------------------- frontmatter


def _split_list(raw: str) -> List[str]:
    """Split the inside of `[a, "b, c", d]` on commas that are not inside quotes."""
    out: List[str] = []
    cur, quote = "", ""
    for ch in raw:
        if quote:
            cur += ch
            if ch == quote:
                quote = ""
        elif ch in "\"'" and not cur.strip():
            quote = ch
            cur += ch
        elif ch == ",":
            out.append(cur)
            cur = ""
        else:
            cur += ch
    out.append(cur)
    return [_scalar(x) for x in out if x.strip()]


def parse_frontmatter(text: str) -> Tuple[Dict[str, object], str]:
    """Split `---` frontmatter from the body. A small YAML subset: `key: value`,
    `key: [a, "b, c"]`, `key:` followed by `- item` lines, and block scalars (`>` / `|`).
    A key whose value is a nested map is kept as its raw text, so a wiki export with extra
    metadata still loads. Raises GateFailure on a malformed line or a repeated key."""
    if text.startswith("\ufeff"):
        text = text[1:]
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        raise GateFailure("no frontmatter: the file must start with a `---` line")
    end = next((i for i in range(1, len(lines)) if lines[i].strip() == "---"), None)
    if end is None:
        raise GateFailure("frontmatter is not closed by a second `---` line")
    meta: Dict[str, object] = {}
    key: Optional[str] = None
    block: Optional[str] = None  # `>` folded or `|` literal while its indented lines are read
    for n, line in enumerate(lines[1:end], start=2):
        if block is not None and key is not None and (line.startswith((" ", "\t")) or not line.strip()):
            prev = str(meta[key])
            piece = line.strip()
            meta[key] = (prev + ("\n" if block == "|" else " ") + piece).strip() if piece else prev
            continue
        block = None
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        item = re.match(r"^\s+-\s+(.*)$", line)
        if item and key is not None and (meta.get(key) == "" or isinstance(meta.get(key), list)):
            if meta[key] == "":
                meta[key] = []
            cast = meta[key]
            assert isinstance(cast, list)
            cast.append(_scalar(item.group(1)))
            continue
        if line[:1] in (" ", "\t") and key is not None and isinstance(meta.get(key), str):
            meta[key] = (str(meta[key]) + "\n" + line.strip()).strip()  # a nested map, kept as raw text
            continue
        m = re.match(r"^([A-Za-z_][A-Za-z0-9_-]*):[ \t]*(.*)$", line)
        if not m:
            raise GateFailure(f"frontmatter line {n} is not `key: value`: {line.strip()!r}")
        key, raw = m.group(1), m.group(2).strip()
        if key in meta:
            raise GateFailure(f"frontmatter key {key!r} appears twice (line {n})")
        if raw == "":
            meta[key] = ""
        elif raw[0] in ">|" and re.fullmatch(r"[>|][+-]?", raw):
            block, meta[key] = raw[0], ""
        elif raw.startswith("["):
            if not raw.endswith("]"):
                raise GateFailure(f"frontmatter line {n}: unclosed list")
            meta[key] = _split_list(raw[1:-1])
        else:
            meta[key] = _scalar(raw)
    return meta, "\n".join(lines[end + 1 :])


def _scalar(raw: str) -> str:
    raw = raw.strip()
    if len(raw) >= 2 and raw[0] == raw[-1] and raw[0] in "\"'":
        inner = raw[1:-1]
        return inner.replace("''", "'") if raw[0] == "'" else inner.replace('\\"', '"')
    return re.sub(r"\s+#.*$", "", raw)  # an unquoted value ends at ` #`, as in YAML


def read_doc(p: Path) -> Tuple[Dict[str, object], str]:
    try:
        return parse_frontmatter(p.read_text(encoding="utf-8"))
    except GateFailure as exc:
        raise GateFailure(f"{p}: {exc}") from None


def _blank(value: object) -> bool:
    return value in ("", []) or value is None or str(value).strip() == ""


def check_schema(meta: Dict[str, object], schema: str) -> List[str]:
    spec = SCHEMAS[schema]
    problems = [f"missing `{k}`" for k in spec["required"] if _blank(meta.get(k))]
    for k, allowed in spec.get("enums", {}).items():
        v = meta.get(k)
        if not _blank(v) and v not in allowed:
            problems.append(f"`{k}: {v}` is not one of {', '.join(allowed)}")
    return problems


def lint_item(d: Path) -> List[str]:
    """Every frontmatter problem in one work item, as `path: problem` lines."""
    out: List[str] = []

    def check(p: Path, schema: str, extra: Optional[Callable[[Dict[str, object]], List[str]]] = None) -> None:
        rel = str(p.relative_to(d))
        try:
            meta, _ = read_doc(p)
        except GateFailure as exc:
            out.append(f"{rel}: {str(exc).split(': ', 1)[-1]}")
            return
        found = check_schema(meta, schema) + (extra(meta) if extra else [])
        out.extend(f"{rel}: {m}" for m in found)

    story = d / STORY_FILE
    if not story.is_file():
        return [f"{STORY_FILE}: missing"]

    def story_extra(meta: Dict[str, object]) -> List[str]:
        return [] if meta.get("id") in (None, d.name) else [f"`id: {meta.get('id')}` does not match the directory {d.name}"]

    check(story, "story", story_extra)
    for p in sorted((d / "wiki").glob("**/*.md")):
        check(p, "wiki")
    for p in sorted((d / "planning").glob("*.md")):
        if p.name == "approval.md":
            continue  # the owner's approval record: it must start with APPROVED, so it has no frontmatter to lint
        want = p.stem if p.stem in PLANNING_KINDS else None

        def planning_extra(meta: Dict[str, object], want: Optional[str] = want, name: str = p.stem) -> List[str]:
            bad = [f"`kind: {meta.get('kind')}` does not match the file name"] if want and meta.get("kind") not in (want, None, "") else []
            if (name in REVIEWS or name.startswith("grape-")) and meta.get("verdict") not in REVIEW_VERDICTS:
                bad.append(f"review needs `verdict: findings` or `verdict: none`, got {meta.get('verdict')!r}")
            return bad

        check(p, "planning", planning_extra)
    for p in sorted((d / "specs").glob("*.md")):
        check(p, "spec")
    return out


def story_meta(d: Path) -> Dict[str, object]:
    f = d / STORY_FILE
    if not f.is_file():
        raise GateFailure(f"{f}: missing; run init first")
    return read_doc(f)[0]


def set_story_field(d: Path, key: str, value: str) -> None:
    """Set one frontmatter key in story.md in place (agents never hand-edit the YAML)."""
    if key not in SETTABLE:
        raise GateFailure(f"cannot set {key!r}; settable: {', '.join(SETTABLE)}")
    if key == "status" and value not in STORY_STATUSES:
        raise GateFailure(f"status must be one of {', '.join(STORY_STATUSES)}")
    f = d / STORY_FILE
    read_doc(f)  # refuses a story.md without valid frontmatter
    lines = f.read_text(encoding="utf-8").splitlines()
    end = next(i for i in range(1, len(lines)) if lines[i].strip() == "---")
    new = f"{key}: {value}"
    for i in range(1, end):
        if re.match(rf"^{key}:", lines[i]):
            j = i + 1
            while j < end and re.match(r"^\s+-\s", lines[j]):
                j += 1
            lines[i:j] = [new]
            break
    else:
        lines.insert(end, new)
    f.write_text("\n".join(lines) + "\n", encoding="utf-8")


# Which status may follow which. `approved` is reachable only through `tr approve`, which has
# just run the plan gate; `building` needs the approval to be intact; `done` needs dev-done.
TRANSITIONS: Dict[str, Tuple[str, ...]] = {
    "draft": ("planning",),
    "planning": ("planning",),
    "approved": ("building", "planning"),
    "building": ("done", "planning"),
    "done": ("building", "planning"),
}


def transition(d: Path, new: str, run: Optional[Runner] = None) -> None:
    """Move a story to `new` or refuse. The only way a status changes besides approve()."""
    if new not in STORY_STATUSES:
        raise GateFailure(f"status must be one of {', '.join(STORY_STATUSES)}")
    cur = str(story_meta(d).get("status") or "draft")
    if new == cur:
        return
    if new == "approved":
        raise GateFailure("status approved is set only by `tr approve`, which runs the plan gate")
    if new not in TRANSITIONS.get(cur, ()):
        raise GateFailure(f"status cannot go {cur} -> {new}; from {cur}: {', '.join(TRANSITIONS.get(cur, ())) or 'nowhere'}")
    if new == "building":
        gate_approval(d)
    if new == "done":
        gate_dev_done(d, story_epic(d), run or bd_runner)
    set_story_field(d, "status", new)


def story_epic(d: Path) -> str:
    """The beads epic id recorded in story.md's frontmatter."""
    epic = str(story_meta(d).get("beads_epic") or "").strip()
    if not epic:
        raise GateFailure(f"{d / STORY_FILE}: no `beads_epic` in the frontmatter; run gather first")
    return epic


def _item_summary(d: Path) -> dict:
    meta: Dict[str, object] = {}
    try:
        meta = story_meta(d)
    except GateFailure:
        pass

    def docs(sub: str, keys: Sequence[str]) -> List[dict]:
        rows = []
        for p in sorted((d / sub).glob("**/*.md")):
            try:
                m = read_doc(p)[0]
            except GateFailure:
                m = {}
            rows.append({"path": str(p.relative_to(d)), **{k: m.get(k, "") for k in keys}})
        return rows

    return {
        "id": d.name,
        "path": str(d),
        "title": meta.get("title", ""),
        "status": meta.get("status", ""),
        "external_id": meta.get("external_id", ""),
        "beads_epic": meta.get("beads_epic", ""),
        "wiki": docs("wiki", ("title", "source", "summary", "tags")),
        "planning": docs("planning", ("kind", "status")),
        "specs": docs("specs", ("kind", "status")),
        "problems": lint_item(d),
    }


def build_index(root: Path, project: Optional[str] = None, story: Optional[str] = None) -> dict:
    """Everything the harness can discover under root, from frontmatter alone."""
    names = [_check_id("project", project)] if project else list_projects(root)
    projects = []
    for name in names:
        pdir = root / name
        items = sorted(p for p in (pdir / "work-items").glob("*") if p.is_dir())
        if story:
            items = [p for p in items if p.name == story]
        projects.append(
            {
                "name": name,
                "repos": sorted(p.name for p in (pdir / "repos").glob("*") if p.is_dir()),
                "work_items": [_item_summary(p) for p in items],
            }
        )
    return {"root": str(root), "projects": projects}


def wiki_pages(d: Path, grep: Optional[str] = None) -> List[dict]:
    pages = _item_summary(d)["wiki"]
    if grep:
        needle = grep.lower()
        pages = [p for p in pages if needle in json.dumps(p, default=str).lower()]
    return pages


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


def question_ids(d: Path) -> List[str]:
    q = planning_file(d, "questions.md")
    return [str(e["id"]) for e in parse_questions(q.read_text(encoding="utf-8"))] if q.is_file() else []


def set_answer(d: Path, qid: str, text: str) -> None:
    """Record the human's answer to one question in planning/questions.md, replacing any earlier one."""
    q = planning_file(d, "questions.md")
    lines = q.read_text(encoding="utf-8").splitlines() if q.is_file() else []
    heads = [i for i, ln in enumerate(lines) if _QUESTION_HEAD.match(ln)]
    start = next((i for i in heads if _QUESTION_HEAD.match(lines[i]).group(1) == qid), None)  # type: ignore[union-attr]
    if start is None:
        raise GateFailure(f"no question {qid} in {q}")
    end = next((i for i in heads if i > start), len(lines))
    entry = lines[start + 1 : end]
    at = next((i for i, ln in enumerate(entry) if _ANSWER_LINE.match(ln)), None)
    kept = entry if at is None else entry[:at]  # the old answer runs to the end of the entry
    while kept and not kept[-1].strip():
        kept.pop()
    lines[start + 1 : end] = kept + [f"> Answer: {text}", ""]
    q.write_text("\n".join(lines).rstrip("\n") + "\n", encoding="utf-8")


def unanswered(d: Path) -> List[str]:
    q = planning_file(d, "questions.md")
    if not q.is_file():
        return []
    return [str(e["id"]) for e in parse_questions(q.read_text(encoding="utf-8")) if not str(e["answer"]).strip()]


def sha256_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def sha256_specs(d: Path) -> str:
    h = hashlib.sha256()
    for p in sorted((d / "specs").glob("*.md")):
        h.update(p.name.encode() + b"\0" + p.read_bytes() + b"\0")
    return h.hexdigest()


def approve(d: Path, by: str) -> Path:
    grapes = planning_file(d, "grapes.md")
    if not grapes.is_file() or not grapes.read_text(encoding="utf-8").strip():
        raise GateFailure("cannot approve: planning/grapes.md is missing or empty")
    gate_plan(d)
    left = unanswered(d)
    if left:
        raise GateFailure("cannot approve: unanswered questions: " + ", ".join(left))
    p = planning_file(d, "approval.md")
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    p.write_text(
        f"APPROVED\ngrapes-sha256: {sha256_file(grapes)}\nspecs-sha256: {sha256_specs(d)}\nby: {by}\nat: {now}\n",
        encoding="utf-8",
    )
    set_story_field(d, "status", "approved")
    return p


# --------------------------------------------------------------------------- reviews
#
# A review (planning/challenge.md, planning/critique.md) is a list of findings the
# reviewer writes and the author answers:
#
#   ## F1 BLOCKER | where | what is wrong
#   Failure: what it allows
#   Change: suggested change
#   Disposition: ACCEPTED: <what changed, where> | REJECTED: <evidence> | ESCALATED: Q<n>
#
# The gate reads dispositions, never the author's claim that they are done.

_FINDING_HEAD = re.compile(r"^##\s+(F\d+)\s+(BLOCKER|MAJOR|MINOR)\b[ \t]*(.*)$")
_DISPOSITION = re.compile(r"^Disposition:[ \t]*(.*)$")
_EVIDENCE = re.compile(r"^Evidence:[ \t]*(.*)$")
_CONFIRMATION = re.compile(r"^Confirmation:[ \t]*(.*)$")
_LABEL = re.compile(r"^(Failure|Change|Evidence|Disposition|Confirmation):")
_LINE_CITE = re.compile(r"(?<![\w/.-])(\.?/?(?:[\w.-]+/)+[\w.-]+\.[A-Za-z]\w{0,7}):(\d+)(?:-(\d+))?(?![\w/])")
_SHA = re.compile(r"\b[0-9a-f]{7,40}\b")
_PATH_CITE = re.compile(r"(?<![\w/.-])(\.?/?(?:[\w.-]+/)+[\w.-]+\.[A-Za-z]\w{0,7})(?::\d+(?:-\d+)?)?(?![\w/])")
_ATTACKS_HEAD = re.compile(r"^##\s+Attacks tried\s*$", re.IGNORECASE)
MIN_ATTACKS = 5
MIN_ACCEPT_CHARS = 10
MIN_REJECT_CHARS = 20


def parse_findings(text: str) -> List[Dict[str, str]]:
    out: List[Dict[str, str]] = []
    cur: Optional[Dict[str, str]] = None
    in_disp = in_ev = in_conf = False
    for line in text.splitlines():
        head = _FINDING_HEAD.match(line)
        if head:
            cur = {
                "id": head.group(1),
                "severity": head.group(2),
                "title": head.group(3).strip(" |"),
                "disposition": "",
                "evidence": "",
                "confirmation": "",
            }
            out.append(cur)
            in_disp = in_ev = in_conf = False
            continue
        if line.startswith("## "):
            cur, in_disp, in_ev, in_conf = None, False, False, False
            continue
        if cur is None:
            continue
        disp = _DISPOSITION.match(line)
        ev = _EVIDENCE.match(line)
        conf = _CONFIRMATION.match(line)
        if disp:
            in_disp, in_ev, in_conf = True, False, False
            cur["disposition"] = disp.group(1).strip()
        elif ev:
            in_disp, in_ev, in_conf = False, True, False
            cur["evidence"] = ev.group(1).strip()
        elif conf:
            in_disp, in_ev, in_conf = False, False, True
            cur["confirmation"] = conf.group(1).strip()
        elif _LABEL.match(line):
            in_disp = in_ev = in_conf = False
        elif in_disp and line.strip() and not line.strip().startswith("```"):
            # A wrapped disposition continues; text after an EMPTY `Disposition:` is not one
            # (a code fence or a closing remark must not turn "no disposition" into an invalid one).
            if cur["disposition"] or re.match(r"(?i)\s*(ACCEPTED|REJECTED|ESCALATED)\b", line):
                cur["disposition"] = (cur["disposition"] + " " + line.strip()).strip()
        elif in_ev and line.strip():
            cur["evidence"] = (cur["evidence"] + " " + line.strip()).strip()
        elif in_conf and line.strip() and cur["confirmation"] and not line.strip().startswith("```"):
            cur["confirmation"] = (cur["confirmation"] + " " + line.strip()).strip()
    return out


def cited_paths(text: str) -> List[str]:
    """File paths a finding cites: a/b.ext, optionally :line or #section. URLs are not paths."""
    out: List[str] = []
    for m in _PATH_CITE.finditer(text):
        before = text[: m.start()]
        if re.search(r"[A-Za-z][A-Za-z0-9+.-]*://\S*$", before):
            continue
        out.append(m.group(1))
    return out


def cited_lines(text: str) -> List[Tuple[str, int, int]]:
    """(path, first line, last line) for every `path:N` or `path:N-M` citation."""
    out: List[Tuple[str, int, int]] = []
    for m in _LINE_CITE.finditer(text):
        if re.search(r"[A-Za-z][A-Za-z0-9+.-]*://\S*$", text[: m.start()]):
            continue
        first = int(m.group(2))
        out.append((m.group(1), first, int(m.group(3) or first)))
    return out


def _citation_bases(d: Path) -> List[Path]:
    repos = d.parent.parent / "repos"
    bases = [d, d.parent.parent]
    if repos.is_dir():
        bases += [repos] + sorted(p for p in repos.iterdir() if p.is_dir())
    return bases


def citation_problems(d: Path, kind: str, findings: Sequence[Dict[str, str]]) -> List[str]:
    """A finding that cites a file must cite one that exists.

    Paths are looked up in the work item, the project and every repo under repos/. When the
    project has no repos checked out, only paths into the work item itself can be checked.
    """
    repos = d.parent.parent / "repos"
    have_repos = repos.is_dir() and any(p.is_dir() for p in repos.iterdir())
    bases = _citation_bases(d)
    out: List[str] = []
    for f in findings:
        where = f["title"].split("|", 1)[0]
        for path in cited_paths(where + " " + f.get("evidence", "")):
            local = path.split("/", 1)[0] in ITEM_DIRS or path.startswith(("./planning", "./specs", "./wiki"))
            if not have_repos and not local:
                continue
            if not any((b / path).exists() for b in bases):
                out.append(f"{kind} {f['id']} cites {path}, which does not exist (item, project or any repos/ checkout)")
        for path, first, last in cited_lines(where + " " + f.get("evidence", "")):
            found = next((b / path for b in bases if (b / path).is_file()), None)
            if found is None:
                continue
            try:
                length = len(found.read_text(encoding="utf-8", errors="replace").splitlines())
            except OSError:
                continue
            if first < 1 or last < first or last > length:
                out.append(f"{kind} {f['id']} cites {path}:{first}" + (f"-{last}" if last != first else "") + f", but the file has {length} lines")
    return out


def attacks_tried(text: str) -> int:
    count, inside = 0, False
    for line in text.splitlines():
        if _ATTACKS_HEAD.match(line):
            inside = True
        elif line.startswith("## "):
            inside = False
        elif inside and re.match(r"^\s*[-*]\s+\S", line):
            count += 1
    return count


def review_problems(d: Path, kind: str, stem: Optional[str] = None) -> List[str]:
    """Problems with planning/<stem>.md (stem defaults to the kind; a grape review is grape-<task>.md)."""
    name = stem or kind
    p = planning_file(d, f"{name}.md")
    if not p.is_file():
        return [f"planning/{name}.md is missing: the {name} step has not run"]
    try:
        meta, body = read_doc(p)
    except GateFailure as exc:
        return [str(exc).split(": ", 1)[-1]]
    verdict = meta.get("verdict")
    findings = parse_findings(body)
    problems: List[str] = []
    if verdict not in REVIEW_VERDICTS:
        return [f"planning/{name}.md: frontmatter needs `verdict: findings` or `verdict: none`"]
    if verdict == "none":
        if findings:
            problems.append(f"{name}: `verdict: none` but {len(findings)} findings are listed")
        if attacks_tried(body) < MIN_ATTACKS:
            problems.append(
                f"{name}: an empty review must list at least {MIN_ATTACKS} bullets under `## Attacks tried`: "
                "silence is not approval"
            )
        return problems
    if not findings:
        return [f"{name}: `verdict: findings` but no `## F<n> <BLOCKER|MAJOR|MINOR> | where | what` entry"]
    problems += citation_problems(d, name, findings)
    asked = set(question_ids(d))
    for f in findings:
        disp, tag = f["disposition"], f["id"]
        verb, _, rest = disp.partition(":")
        verb, rest = verb.strip().upper(), rest.strip()
        if verb == "ACCEPTED" and len(rest) >= MIN_ACCEPT_CHARS:
            continue
        if verb == "REJECTED" and f["severity"] == "BLOCKER":
            problems.append(f"{name} {tag} is a BLOCKER: ACCEPT it or ESCALATED to a question; it cannot be rejected")
        elif verb == "REJECTED" and len(rest) >= MIN_REJECT_CHARS:
            continue
        elif verb == "ESCALATED":
            ref = rest.split()[0].strip(".,;") if rest else ""
            if ref not in asked:
                problems.append(f"{name} {tag} is ESCALATED to {ref or '(nothing)'}, which is not in planning/questions.md")
        elif not disp:
            problems.append(f"{name} {tag} ({f['severity']}) has no Disposition")
        else:
            problems.append(
                f"{name} {tag} Disposition {disp!r} must be ACCEPTED: <{MIN_ACCEPT_CHARS}+ chars what changed>, "
                f"REJECTED: <{MIN_REJECT_CHARS}+ chars of evidence>, or ESCALATED: Q<n>"
            )
    if kind in BUILD_REVIEWS:
        problems += fix_commit_problems(d, findings, name) + confirmation_problems(findings, name)
    return problems


_OUTSIDE_REPO = re.compile(r"(?i)\boutside (?:the )?repo\b[^\n]*?[:\s]\s*\S*/\S+")


def fix_commit_problems(d: Path, findings: Sequence[Dict[str, str]], name: str = "verify") -> List[str]:
    """A fixed finding names the commit that fixed it, and that commit exists in a checked-out repo."""
    repos = [p for p in sorted((d.parent.parent / "repos").glob("*")) if (p / ".git").exists()] if (d.parent.parent / "repos").is_dir() else []
    out: List[str] = []
    for f in findings:
        verb, _, rest = f["disposition"].partition(":")
        if verb.strip().upper() != "ACCEPTED" or not rest.strip():
            continue
        shas = _SHA.findall(rest)
        if not shas and _OUTSIDE_REPO.search(rest):
            continue  # the fix lives in a file the repo does not track (a checker in the runs directory): the reviewer re-runs it
        if not shas:
            out.append(f"{name} {f['id']} is ACCEPTED without the fixing commit: name its sha, or say `outside the repo: <path>` for a file the repo does not track")
        elif repos and not any(_git_ok(r, "cat-file", "-e", sha + "^{commit}") for r in repos for sha in shas):
            out.append(f"{name} {f['id']} names commit {shas[0]}, which is in no repos/ checkout")
    return out


def confirmation_problems(findings: Sequence[Dict[str, str]], name: str = "verify") -> List[str]:
    """The reviewer, never the author, confirms each answer: HOLDS for a fix, CONCEDED for a rejection."""
    out: List[str] = []
    for f in findings:
        verb = f["disposition"].partition(":")[0].strip().upper()
        if verb == "ESCALATED":
            continue
        word, _, rest = f["confirmation"].partition(":")
        word, rest = word.strip().upper(), rest.strip()
        want = "HOLDS" if verb == "ACCEPTED" else "CONCEDED"
        if not f["confirmation"]:
            out.append(f"{name} {f['id']} has no Confirmation: the reviewer has not re-checked the {'fix' if verb == 'ACCEPTED' else 'rejection'}")
        elif word == "REOPEN":
            out.append(f"{name} {f['id']} is reopened by the reviewer: {rest or '(no reason)'}")
        elif word != want or len(rest) < MIN_REJECT_CHARS:
            out.append(f"{name} {f['id']} Confirmation must be {want}: <{MIN_REJECT_CHARS}+ chars of what was re-run and seen> or REOPEN: <why>")
    return out


def gate_review(d: Path, kind: str) -> None:
    if kind not in REVIEWS:
        raise GateFailure(f"unknown review {kind!r}; one of {', '.join(REVIEWS)}")
    problems = review_problems(d, kind)
    if problems:
        raise GateFailure("; ".join(problems))


def grape_stem(task_id: str) -> str:
    return "grape-" + _check_id("task id", task_id)


def gate_grape_review(d: Path, task_id: str) -> None:
    """One grape's commits were reviewed by the verifier and every answer confirmed, before it counts as closed."""
    problems = review_problems(d, "grape-review", grape_stem(task_id))
    if problems:
        raise GateFailure("; ".join(problems))


# --------------------------------------------------------------------------- traceability
#
# Every acceptance criterion (story.md, `- AC<n>: ...` under `## WHAT`) is covered by a
# spec row (specs/*.md table, `S<n>` with a Covers column); every spec row is pinned by a
# grape (planning/grapes.md, `- Spec: S1, S2`). A row that covers no criterion is scope
# creep, a criterion with no row is an untested promise.

_AC_LINE = re.compile(r"^\s*[-*]\s+(AC\d+)\b[:.)]?[ \t]*(.*)$")
_SPEC_ID = re.compile(r"^S\d+$")
_GRAPE_HEAD = re.compile(r"^##\s+(G\d+)\b[ \t]*(.*)$")
_SPEC_REF = re.compile(r"^\s*[-*]\s+Spec:[ \t]*(.*)$", re.IGNORECASE)


def acceptance_criteria(d: Path) -> List[str]:
    body = read_doc(d / STORY_FILE)[1]
    out, inside = [], False
    for line in body.splitlines():
        if re.match(r"^##\s+WHAT\b", line):
            inside = True
        elif line.startswith("## "):
            inside = False
        elif inside:
            m = _AC_LINE.match(line)
            if m:
                out.append(m.group(1))
    return out


def _cells(line: str) -> List[str]:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def spec_rows(d: Path) -> Tuple[List[Dict[str, object]], List[str]]:
    rows: List[Dict[str, object]] = []
    problems: List[str] = []
    for p in sorted((d / "specs").glob("*.md")):
        head: Optional[List[str]] = None
        for line in read_doc(p)[1].splitlines():
            if not line.strip().startswith("|"):
                head = None if head and not line.strip() else head
                continue
            cells = _cells(line)
            if head is None:
                names = [c.lower() for c in cells]
                if any("covers" in n for n in names):
                    head = names
                continue
            if set("".join(cells)) <= set("-: "):
                continue
            col = lambda word: next((i for i, n in enumerate(head or []) if word in n), None)  # noqa: E731
            ci, ti = col("covers"), col("test")
            if ci is None or ti is None:
                problems.append(f"{p.name}: the table needs a `Covers` and a `Pinned by test` column")
                break
            rid = cells[0]
            if not _SPEC_ID.match(rid):
                problems.append(f"{p.name}: row id {rid!r} is not S<n>")
                continue
            covers = [c for c in re.split(r"[,\s]+", cells[ci]) if c]
            ki, bi = col("kind"), col("behaviour")
            rows.append(
                {
                    "id": rid,
                    "covers": covers,
                    "test": cells[ti] if ti < len(cells) else "",
                    "kind": cells[ki].lower() if ki is not None and ki < len(cells) else None,
                    "behaviour": cells[bi if bi is not None else 1] if len(cells) > 1 else "",
                    "file": p.name,
                }
            )
    return rows, problems


# --------------------------------------------------------------------------- spec quality
#
# What a spec row must look like, so a reviewer (and a gate) has something to attack. From EARS and
# Given/When/Then (Kiro, OpenSpec, Spec Kit): a behaviour is stated as a testable sentence. From
# Spec Kit: ambiguity is a question for the human, never a guess. From Kiro and VSDD: a boundary
# is its own row, and an invariant is pinned by a property test, not an example.

SPEC_KINDS = ("example", "boundary", "failure", "invariant", "nonfunctional")
VAGUE = re.compile(
    r"\b(appropriate(ly)?|fast|quick(ly)?|robust(ly)?|user[- ]friendly|efficient(ly)?|seamless(ly)?|as needed|etc\.?|and/or|reasonable|properly|correctly handled?)\b",
    re.IGNORECASE,
)
WEAK_ASSERT = re.compile(r"(?i)\b(is not (null|none|empty)|is an? (array|list|object)|works?|succeeds?|truthy|no error|does not crash)\s*$")
LIMIT_AC = re.compile(r"(?i)\b(more than|fewer than|less than|at least|at most|exactly|up to|maximum|minimum|no more than|no fewer than|over|under|within|below|above)\b")
_TEST_ID = re.compile(r"^`?([A-Za-z_][\w.:/\-]*)`?\s*:\s*(\S.*)$")
_NEEDS_CLARIFICATION = re.compile(r"\[NEEDS CLARIFICATION", re.IGNORECASE)


def test_identifier(cell: str) -> Optional[str]:
    """The test a `Pinned by test` cell names: `<identifier>: <values asserted>`."""
    m = _TEST_ID.match(cell.strip())
    return m.group(1) if m else None


def spec_quality_problems(d: Path) -> List[str]:
    rows, problems = spec_rows(d)
    out: List[str] = list(problems)
    acs = {}
    body = read_doc(d / STORY_FILE)[1] if (d / STORY_FILE).is_file() else ""
    inside = False
    for line in body.splitlines():
        if re.match(r"^##\s+WHAT\b", line):
            inside = True
        elif line.startswith("## "):
            inside = False
        m = _AC_LINE.match(line) if inside else None
        if m:
            acs[m.group(1)] = m.group(2)
    for r in rows:
        rid, beh, test, kind = str(r["id"]), str(r["behaviour"]), str(r["test"]), r["kind"]
        if kind not in SPEC_KINDS:
            out.append(f"spec {rid}: needs a `Kind` column value, one of {', '.join(SPEC_KINDS)} (got {kind!r})")
        low = beh.lower()
        if not (" shall " in f" {low} " or ("when" in low and "then" in low)):
            out.append(f"spec {rid}: state the behaviour as `The <system> shall ...` (EARS, `When <trigger>, the <system> shall ...`) or `Given/When/Then`")
        vague = VAGUE.search(beh)
        if vague:
            out.append(f"spec {rid}: `{vague.group(0)}` is not testable; give the number, value or message")
        ident = test_identifier(test)
        if ident is None:
            out.append(f"spec {rid}: `Pinned by test` must read `<test name>: <exact values asserted>`")
        elif WEAK_ASSERT.search(test.split(":", 1)[1].strip()):
            out.append(f"spec {rid}: the assertion `{test.split(':', 1)[1].strip()}` passes on a wrong result; assert exact values")
        if kind == "invariant" and not re.search(r"(?i)\b(property|for any|for all|forall|generated|hypothesis|fast-check|proptest)\b", test):
            out.append(f"spec {rid}: an invariant is pinned by a property test over generated inputs, not an example (say `property:` or `for any`)")
    for ac, text in acs.items():
        if LIMIT_AC.search(text) and re.search(r"\d", text):
            if not any(r["kind"] == "boundary" and ac in r["covers"] for r in rows):  # type: ignore[operator]
                out.append(f"{ac} states a limit ({text.strip()[:60]}): add a `boundary` row for exactly the limit and one past it")
    return out


def clarification_problems(d: Path) -> List[str]:
    """A `[NEEDS CLARIFICATION: ...]` marker is an unanswered question: it belongs in planning/questions.md."""
    out: List[str] = []
    files = [d / STORY_FILE] + sorted((d / "planning").glob("*.md")) + sorted((d / "specs").glob("*.md"))
    for p in files:
        if p.is_file() and p.name != "questions.md" and _NEEDS_CLARIFICATION.search(p.read_text(encoding="utf-8")):
            out.append(f"{p.relative_to(d)} still has a [NEEDS CLARIFICATION] marker: turn it into a question for the human")
    return out


def grapes_spec_refs(d: Path) -> Tuple[Dict[str, List[str]], List[str]]:
    p = planning_file(d, "grapes.md")
    refs: Dict[str, List[str]] = {}
    problems: List[str] = []
    cur: Optional[str] = None
    for line in read_doc(p)[1].splitlines() if p.is_file() else []:
        head = _GRAPE_HEAD.match(line)
        if head:
            cur = head.group(1)
            refs[cur] = []
            continue
        ref = _SPEC_REF.match(line)
        if ref and cur:
            refs[cur] += [s for s in re.split(r"[,\s]+", ref.group(1)) if s]
    return refs, problems


def trace_problems(d: Path, upto: str = "grapes") -> List[str]:
    out: List[str] = []
    acs = acceptance_criteria(d)
    if not acs:
        return ["story.md: no `- AC<n>: ...` acceptance criteria under `## WHAT`; the plan has nothing to trace"]
    if len(set(acs)) != len(acs):
        out.append("story.md: duplicate acceptance criterion ids")
    rows, problems = spec_rows(d)
    out += problems
    ids = [str(r["id"]) for r in rows]
    if len(set(ids)) != len(ids):
        out.append("specs: duplicate spec row ids: " + ", ".join(sorted({i for i in ids if ids.count(i) > 1})))
    covered = set()
    for r in rows:
        if not str(r["test"]).strip() or str(r["test"]).strip() in ("-", "TBD", "tbd"):
            out.append(f"spec {r['id']}: no test named in `Pinned by test`")
        if not r["covers"]:
            out.append(f"spec {r['id']}: covers no acceptance criterion (scope creep, or a missing AC)")
        for c in r["covers"]:  # type: ignore[union-attr]
            if c not in acs:
                out.append(f"spec {r['id']}: covers {c}, which story.md does not define")
            covered.add(c)
    out += [f"{ac}: no spec row covers it (an untested promise)" for ac in acs if ac not in covered]
    if upto == "specs":
        return out
    refs, _ = grapes_spec_refs(d)
    if not refs:
        out.append("planning/grapes.md: no `## G<n>` grapes found")
    pinned = set()
    for g, specs in refs.items():
        if not specs:
            out.append(f"{g}: no `- Spec: S<n>` line, so it pins no behaviour")
        for s in specs:
            if s not in ids:
                out.append(f"{g}: pins {s}, which no spec defines")
            pinned.add(s)
    out += [f"spec {i}: no grape pins it (nothing would build or test it)" for i in ids if i not in pinned]
    return out


def gate_trace(d: Path, upto: str = "grapes") -> None:
    problems = trace_problems(d, upto)
    if problems:
        raise GateFailure("; ".join(problems))


def gate_plan(d: Path) -> None:
    """Everything about the plan a machine can check, before a human spends attention on it."""
    problems = lint_item(d)
    for kind in PLAN_REVIEWS:
        problems += review_problems(d, kind)
    problems += clarification_problems(d)
    if not problems:
        problems += trace_problems(d) + spec_quality_problems(d)
    if problems:
        raise GateFailure("; ".join(problems))


# --------------------------------------------------------------------------- gates


def gate_questions(d: Path) -> None:
    left = unanswered(d)
    if left:
        raise GateFailure("unanswered questions: " + ", ".join(left))


def gate_approval(d: Path) -> None:
    """Pass only for an intact approval. A story whose plan changed after approval drops to planning."""
    try:
        _check_approval(d)
    except GateFailure as exc:
        if "changed after the approval" in str(exc) and story_meta(d).get("status") == "approved":
            set_story_field(d, "status", "planning")
            raise GateFailure(f"{exc}; status reset to planning") from exc
        raise


def _check_approval(d: Path) -> None:
    gate_questions(d)
    p = planning_file(d, "approval.md")
    if not p.is_file():
        raise GateFailure("no approval.md: awaiting human approval")
    lines = p.read_text(encoding="utf-8").splitlines()
    if not lines or lines[0].strip() != "APPROVED":
        raise GateFailure("approval.md does not start with APPROVED")

    def recorded(key: str) -> str:
        return next((ln.split(":", 1)[1].strip() for ln in lines if ln.startswith(key + ":")), "")

    grapes = planning_file(d, "grapes.md")
    if not grapes.is_file():
        raise GateFailure("planning/grapes.md is missing")
    if recorded("grapes-sha256") != sha256_file(grapes):
        raise GateFailure("grapes.md changed after the approval: re-approve the current plan")
    if recorded("specs-sha256") != sha256_specs(d):
        raise GateFailure("specs/ changed after the approval: re-approve the current plan")


# --------------------------------------------------------------------------- migration (v2 -> v3 layout)


def _legacy_field(text: str, label: str) -> str:
    m = re.search(rf"^-\s*{label}:[ \t]*(.*?)[ \t]*$", text, re.MULTILINE | re.IGNORECASE)
    value = m.group(1) if m else ""
    return "" if value.startswith("(") else value


def migrate_legacy(old: Path, root: Path, project: Optional[str], run: bool = True) -> List[str]:
    """Move v2 stories (`<old>/<KEY>/{story,questions,grapes,approval}.md`) into the work-item layout.

    Carries the epic id, external id, questions and grapes. Drops `approval.md`: it hashed only
    grapes.md, so it cannot satisfy the new approval (which also pins specs/). Every migrated story
    is left in `planning` and must pass `gate plan` and be re-approved. Never overwrites.
    """
    if not old.is_dir():
        raise GateFailure(f"{old}: not a directory")
    notes: List[str] = []
    for src in sorted(p for p in old.iterdir() if p.is_dir() and (p / "story.md").is_file()):
        key = src.name
        _check_id("story", key)
        proj = resolve_project(root, project)
        dest = root / proj / "work-items" / key
        if dest.exists():
            notes.append(f"{key}: SKIPPED, {dest} already exists")
            continue
        text = (src / "story.md").read_text(encoding="utf-8")
        title_m = re.match(r"#\s*\S+\s+(.*)", text)
        if not run:
            notes.append(f"{key}: would migrate to {dest}")
            continue
        d = init_story(root, key, title_m.group(1).strip() if title_m else key, proj)
        epic, ext = _legacy_field(text, "Beads epic"), _legacy_field(text, "External id")
        if epic:
            set_story_field(d, "beads_epic", epic)
        if ext:
            set_story_field(d, "external_id", ext)
        set_story_field(d, "status", "planning")
        body = text.split("\n", 1)[1] if "\n" in text else ""
        body = re.sub(r"^-\s*(Beads epic|External id):.*\n?", "", body, flags=re.MULTILINE | re.IGNORECASE)
        head = (d / STORY_FILE).read_text(encoding="utf-8").split("---", 2)
        (d / STORY_FILE).write_text(f"---{head[1]}---\n\n# {key} {title_m.group(1).strip() if title_m else key}\n{body}", encoding="utf-8")
        for name, kind in (("questions.md", "questions"), ("grapes.md", "grapes")):
            f = src / name
            if f.is_file():
                (d / "planning" / name).write_text(
                    f"---\nkind: {kind}\nstory: {key}\nstatus: draft\n---\n\n" + f.read_text(encoding="utf-8"), encoding="utf-8"
                )
        dropped = " (approval.md dropped: re-approve)" if (src / "approval.md").is_file() else ""
        notes.append(
            f"{key}: migrated to {d}{dropped}. Still to do: add AC ids to story.md, write specs/spec.md "
            f"with a Covers column, add `- Spec:` to each grape, then `tr gate plan {key}` and `tr approve {key}`"
        )
    if not notes:
        notes.append(f"no v2 stories (a directory holding story.md) under {old}")
    return notes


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


def review_approved(task_id: str, run: Runner = bd_runner) -> bool:
    """A review subtask is only worked after the human comments APPROVED on it."""
    comments = json.loads(run(["comments", task_id, "--json"]) or "[]")
    return any(re.match(r"\s*APPROVED\b", str(c.get("text") or c.get("body") or "")) for c in comments if isinstance(c, dict))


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
    unapproved = [str(t.get("id")) for t in tasks if is_review(t) and not review_approved(str(t.get("id")), run)]
    if unapproved:
        raise GateFailure("review subtasks closed without an APPROVED comment: " + ", ".join(unapproved))


# --------------------------------------------------------------------------- build gates
#
# The implement loop is run by an agent, so what it says about itself is not evidence. These
# gates read beads and git: the tasks, their close reasons, and the commits actually made.

MAX_COMMIT_LINES = 300
MIN_CLOSE_REASON = 20
LOCKFILES = ("package-lock.json", "pnpm-lock.yaml", "yarn.lock", "go.sum", "Cargo.lock", "poetry.lock", "uv.lock")
_GRAPE_TITLE = re.compile(r"^\s*G(\d+)\b")


def _git(repo: Path, *args: str) -> str:
    proc = subprocess.run(
        ["git", "-C", str(repo), *args], capture_output=True, text=True, encoding="utf-8", timeout=60, check=False
    )
    if proc.returncode != 0:
        raise GateFailure(f"git {' '.join(args)} failed in {repo}: {proc.stderr.strip() or proc.stdout.strip()}")
    return proc.stdout


def _git_ok(repo: Path, *args: str) -> bool:
    try:
        _git(repo, *args)
        return True
    except (GateFailure, OSError, subprocess.SubprocessError):
        return False


def default_base(repo: Path) -> str:
    try:
        ref = _git(repo, "symbolic-ref", "--short", "refs/remotes/origin/HEAD").strip()
        if ref:
            return ref
    except GateFailure:
        pass
    for cand in ("origin/main", "origin/master", "main", "master"):
        if _git_ok(repo, "rev-parse", "--verify", "--quiet", cand):
            return cand
    raise GateFailure("cannot tell the default branch: pass --base <ref>")


def commits_since(repo: Path, base: str) -> List[dict]:
    """Non-merge commits in base..HEAD: sha, full message, changed lines (lockfiles and binaries excluded)."""
    out: List[dict] = []
    shas = _git(repo, "rev-list", "--reverse", "--no-merges", f"{base}..HEAD").split()
    for sha in shas:
        message = _git(repo, "show", "-s", "--format=%B", sha)
        lines = 0
        for row in _git(repo, "show", "--numstat", "--format=", sha).splitlines():
            added, _, rest = row.partition("\t")
            deleted, _, path = rest.partition("\t")
            if added.isdigit() and deleted.isdigit() and Path(path).name not in LOCKFILES and not path.startswith(".beads/"):
                lines += int(added) + int(deleted)
        out.append({"sha": sha, "message": message, "lines": lines})
    return out


def build_problems(d: Path, epic: str, repo: Path, base: Optional[str], run: Runner = bd_runner) -> List[str]:
    """Everything the implement loop owes, computed: tasks closed with evidence, commits that say what they are."""
    state, counts = loop_status(epic, run)
    if state != "COMPLETE":
        return [f"the implement loop is not finished ({state}): {counts}"]
    story = str(story_meta(d).get("id") or d.name)
    tasks, _ = story_tasks(epic, run)
    problems: List[str] = []
    for t in tasks:
        reason = str(t.get("close_reason") or "").strip()
        if len(reason) < MIN_CLOSE_REASON:
            problems.append(f"{t.get('id')} was closed without evidence (close reason under {MIN_CLOSE_REASON} chars)")
    commits = commits_since(repo, base or default_base(repo))
    grapes = [t for t in tasks if not is_review(t)]
    for t in grapes:
        problems += [f"{t.get('id')}: {m}" for m in review_problems(d, "grape-review", grape_stem(str(t.get("id"))))]
        problems += evidence_problems(t, run)
    problems += pinned_test_problems(d, repo)
    if grapes and not commits:
        problems.append("tasks are closed but there are no commits on this branch")
    for c in commits:
        short = c["sha"][:8]
        if story.lower() not in c["message"].lower():
            problems.append(f"commit {short} does not carry the story id {story}")
        if c["lines"] > MAX_COMMIT_LINES:
            problems.append(f"commit {short} changes {c['lines']} lines (over {MAX_COMMIT_LINES}): the task was not a grape, split it")
    text = "\n".join(c["message"].lower() for c in commits)
    for t in grapes:
        if str(t.get("id")).lower() not in text:
            problems.append(f"no commit carries task id {t.get('id')}: the work cannot be traced to its grape")
    return problems


def pinned_test_problems(d: Path, repo: Path) -> List[str]:
    """Every test a spec row names exists in a tracked file of the repo."""
    rows, _ = spec_rows(d)
    try:
        files = [repo / f for f in _git(repo, "ls-files").splitlines()]
    except GateFailure:
        return []
    blobs = []
    for f in files:
        try:
            if f.is_file() and f.stat().st_size < 2_000_000:
                blobs.append(f.read_text(encoding="utf-8", errors="ignore"))
        except OSError:
            continue
    text = "\n".join(blobs)
    out: List[str] = []
    for r in rows:
        ident = test_identifier(str(r["test"]))
        if not ident:
            continue
        name = re.split(r"::|[./]", ident)[-1]
        if name and name not in text:
            out.append(f"spec {r['id']} names test {ident}, which is in no tracked file of the repo")
    return out


def evidence_problems(task: dict, run: Runner) -> List[str]:
    """A grape's task comments carry the test-first evidence: RED before the change, GREEN after."""
    tid = str(task.get("id"))
    comments = json.loads(run(["comments", tid, "--json"]) or "[]")
    texts = [str(c.get("text") or c.get("body") or "") for c in comments if isinstance(c, dict)]
    out = []
    for word, what in (("RED", "the pinned tests failing before the change"), ("GREEN", "the same tests passing after it")):
        if not any(re.match(rf"\s*{word}:\s*\S", t) for t in texts):
            out.append(f"{tid} has no `{word}: <command> -> <result>` comment ({what})")
    return out


def gate_build(d: Path, epic: str, repo: Path, base: Optional[str], run: Runner = bd_runner) -> None:
    problems = build_problems(d, epic, repo, base, run)
    if problems:
        raise GateFailure("; ".join(problems))


def _grape_titles(d: Path) -> Dict[str, Tuple[str, bool]]:
    """G<n> -> (heading text, declared `Depends: none`)."""
    p = planning_file(d, "grapes.md")
    out: Dict[str, Tuple[str, bool]] = {}
    cur: Optional[str] = None
    for line in read_doc(p)[1].splitlines() if p.is_file() else []:
        head = _GRAPE_HEAD.match(line)
        if head:
            cur = head.group(1)
            out[cur] = (head.group(2).strip(), False)
        elif cur and re.match(r"^\s*[-*]\s+Depends:\s*none\b", line, re.IGNORECASE):
            out[cur] = (out[cur][0], True)
    return out


HISTORY_DIR = "history"  # planning/history/<stamp>/{planning,specs}: earlier plans, kept when a story is replanned


def archive_plan(d: Path, stamp: str) -> Optional[Path]:
    """Copy the current plan (planning/*.md and specs/*.md) to planning/history/<stamp>/ and return it; None if there is none."""
    files = [p for sub in ("planning", "specs") for p in sorted((d / sub).glob("*.md")) if (d / sub).is_dir()]
    if not files:
        return None
    dest = d / "planning" / HISTORY_DIR / stamp
    for p in files:
        target = dest / p.parent.name / p.name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(p.read_text(encoding="utf-8"), encoding="utf-8")
    return dest


def latest_archived_plan(d: Path) -> Optional[Path]:
    root = d / "planning" / HISTORY_DIR
    stamps = sorted(x for x in root.iterdir() if x.is_dir()) if root.is_dir() else []
    return stamps[-1] if stamps else None


def plan_changes(d: Path) -> List[str]:
    """Grapes added, dropped or reworded since the plan archived at the last replan (empty when never replanned)."""
    old = latest_archived_plan(d)
    if old is None or not (old / "planning" / "grapes.md").is_file() or not planning_file(d, "grapes.md").is_file():
        return []

    def heads(path: Path) -> Dict[str, str]:
        out: Dict[str, str] = {}
        for line in path.read_text(encoding="utf-8").splitlines():
            m = _GRAPE_HEAD.match(line)
            if m:
                out[m.group(1)] = m.group(2).strip()
        return out

    before, after = heads(old / "planning" / "grapes.md"), heads(planning_file(d, "grapes.md"))
    out = [f"{g} added: {after[g]}" for g in after if g not in before]
    out += [f"{g} dropped: {before[g]}" for g in before if g not in after]
    out += [f"{g} reworded: {before[g]!r} -> {after[g]!r}" for g in after if g in before and before[g] != after[g]]
    return out


def handover_problems(d: Path, epic: str, run: Runner = bd_runner) -> List[str]:
    """The beads tasks are the plan's grapes, one each, with the ordering as real edges."""
    grapes = _grape_titles(d)
    tasks = [t for t in _issues(run(["list", "--parent", epic, "--all", "--json", "--limit", "0"])) if not is_review(t)]
    by_grape: Dict[str, List[dict]] = {}
    problems: List[str] = []
    for t in tasks:
        m = _GRAPE_TITLE.match(str(t.get("title", "")))
        if not m:
            problems.append(f"task {t.get('id')} {t.get('title')!r} is not titled `G<n>: <grape title>`")
            continue
        by_grape.setdefault(f"G{m.group(1)}", []).append(t)
    def _words(text: str) -> str:
        return re.sub(r"[^a-z0-9]+", " ", text.lower()).strip()

    for g in grapes:
        n = len(by_grape.get(g, []))
        if n == 1:
            title = re.sub(r"^\s*G\d+\s*[:.\-]?\s*", "", str(by_grape[g][0].get("title", "")))
            have, want = _words(title), _words(grapes[g][0])
            if have and want and have not in want and want not in have:
                problems.append(f"task {by_grape[g][0].get('id')} for {g} is titled {title!r} but planning/grapes.md says "
                                f"{grapes[g][0]!r}: a replan left a stale task (update it to the new grape)")
        if n == 0:
            problems.append(f"{g} has no beads task")
        elif n > 1:
            problems.append(f"{g} has {n} beads tasks: a rerun duplicated it")
    for g in by_grape:
        if g not in grapes:
            problems.append(f"beads task for {g}, which planning/grapes.md does not have")
    order = list(grapes)
    ids = {str(t["id"]): g for g, ts in by_grape.items() for t in ts}
    for i, g in enumerate(order):
        if i == 0 or grapes[g][1] or len(by_grape.get(g, [])) != 1:
            continue
        deps = [str(x.get("depends_on_id")) for x in by_grape[g][0].get("dependencies") or [] if x.get("type") == "blocks"]
        earlier = set(order[:i])
        if not any(ids.get(x) in earlier for x in deps):
            problems.append(f"{g} depends on no earlier grape in beads: its order lives only in prose (add the edge, or `- Depends: none`)")
    return problems


def gate_handover(d: Path, epic: str, run: Runner = bd_runner) -> None:
    problems = handover_problems(d, epic, run)
    if problems:
        raise GateFailure("; ".join(problems))


def cites_problems(text: str, repo: Path) -> List[str]:
    """Every file a document names exists in the repo checkout, and every cited line is inside it."""
    out: List[str] = []
    for path in dict.fromkeys(cited_paths(text)):
        if not (repo / path.lstrip("./")).exists():
            out.append(f"names {path}, which is not in {repo}")
    for path, first, last in cited_lines(text):
        f = repo / path.lstrip("./")
        if f.is_file() and last > len(f.read_text(encoding="utf-8", errors="replace").splitlines()):
            out.append(f"cites {path}:{first}" + (f"-{last}" if last != first else "") + ", past the end of the file")
    return out


def gate_cites(file: Path, repo: Path) -> None:
    if not file.is_file():
        raise GateFailure(f"{file} does not exist")
    problems = cites_problems(file.read_text(encoding="utf-8"), repo)
    if problems:
        raise GateFailure("; ".join(problems))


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
    # --root and --project are accepted before or after the subcommand; SUPPRESS keeps an
    # unset one from overwriting the other position.
    common = argparse.ArgumentParser(add_help=False)
    common.add_argument("--root", default=argparse.SUPPRESS, help=f"projects root (env TR_PROJECTS, default {DEFAULT_ROOT})")
    common.add_argument(
        "--project", default=argparse.SUPPRESS, help="project name (env TR_PROJECT; optional when a KEY is unique under the root)"
    )
    p = argparse.ArgumentParser(prog="tr", description=__doc__.split("\n\n")[0], parents=[common])
    sub = p.add_subparsers(dest="cmd", required=True)
    _add = sub.add_parser
    sub.add_parser = lambda *a, **k: _add(*a, parents=[common], **k)  # type: ignore[method-assign]

    s = sub.add_parser("init", help="scaffold a work item (and its project) from the templates")
    s.add_argument("story")
    s.add_argument("--title", default="")
    s.add_argument("--repo", action="append", default=[], help="a repo under the project's repos/ (repeatable)")

    sub.add_parser("epic", help="print the beads epic id recorded in story.md").add_argument("story")

    s = sub.add_parser("path", help="print where a part of a work item lives")
    s.add_argument("story")
    s.add_argument("part", choices=("story", "repos") + ITEM_DIRS)

    s = sub.add_parser("set", help="set a story.md frontmatter key: " + ", ".join(SETTABLE))
    s.add_argument("story")
    s.add_argument("key")
    s.add_argument("value")

    s = sub.add_parser("migrate", help="move v2 stories (<dir>/<KEY>/story.md ...) into the work-item layout")
    s.add_argument("old", help="the old stories directory (v2 TR_STORIES)")
    s.add_argument("--dry-run", action="store_true")

    s = sub.add_parser("index", help="JSON of every project, repo and work item, from frontmatter alone")
    s.add_argument("story", nargs="?")

    sub.add_parser("lint", help="check the frontmatter of a work item").add_argument("story", nargs="?")

    s = sub.add_parser("wiki", help="list a work item's wiki pages (title, source, summary)")
    s.add_argument("story")
    s.add_argument("--grep", help="keep pages whose frontmatter mentions this")

    s = sub.add_parser("answer", help="record the human's answer to one question in planning/questions.md")
    s.add_argument("story")
    s.add_argument("question")
    s.add_argument("text")

    s = sub.add_parser("approve", help="record human approval of the current plan")
    s.add_argument("story")
    s.add_argument("--by", default=os.environ.get("USER", "human"))

    g = sub.add_parser("gate", help="exit 0 to pass, 1 to refuse")
    gs = g.add_subparsers(dest="gate", required=True)
    _gadd = gs.add_parser
    gs.add_parser = lambda *a, **k: _gadd(*a, parents=[common], **k)  # type: ignore[method-assign]
    for name in ("questions", "approval", "plan"):
        gs.add_parser(name).add_argument("story")
    x = gs.add_parser("review", help="every finding in challenge/critique has a valid disposition")
    x.add_argument("story")
    x.add_argument("kind", choices=REVIEWS)
    x = gs.add_parser("trace", help="acceptance criteria <-> spec rows <-> grapes")
    x.add_argument("story")
    x.add_argument("--upto", choices=("specs", "grapes"), default="grapes")
    for name in ("grapes-closed", "dev-done", "handover", "build"):
        x = gs.add_parser(name)
        x.add_argument("story")
        x.add_argument("--epic", required=True)
        if name == "build":
            x.add_argument("--repo", default=".", help="the repo checkout the work was committed in")
            x.add_argument("--base", help="the ref the work branched from (default: the default branch)")
    x = gs.add_parser("grape-review", help="one grape's commits were reviewed and every answer confirmed")
    x.add_argument("story")
    x.add_argument("task")
    x = gs.add_parser("cites", help="every file a document names exists in the repo")
    x.add_argument("story")
    x.add_argument("file")
    x.add_argument("--repo", default=".")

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
    args.root, args.project = getattr(args, "root", None), getattr(args, "project", None)
    try:
        root = projects_root(args.root)

        def item() -> Path:
            return story_dir(root, args.story, args.project)

        if args.cmd == "init":
            print(init_story(root, args.story, args.title, args.project, args.repo))
        elif args.cmd == "migrate":
            print("\n".join(migrate_legacy(Path(args.old), root, args.project, run=not args.dry_run)))
        elif args.cmd == "epic":
            print(story_epic(item()))
        elif args.cmd == "path":
            print(path_of(item(), args.part).resolve())
        elif args.cmd == "set":
            if args.key == "status":
                transition(item(), args.value, bd)
            else:
                set_story_field(item(), args.key, args.value)
        elif args.cmd == "index":
            print(json.dumps(build_index(root, args.project, args.story), indent=2, default=str))
        elif args.cmd == "lint":
            dirs = [item()] if args.story else [Path(w["path"]) for pr in build_index(root, args.project)["projects"] for w in pr["work_items"]]
            problems = [f"{d.name}/{m}" for d in dirs for m in lint_item(d)]
            if problems:
                raise GateFailure("\n" + "\n".join(problems))
            print(f"PASS lint ({len(dirs)} work item(s))")
        elif args.cmd == "wiki":
            for pg in wiki_pages(item(), args.grep):
                tags = pg["tags"] if isinstance(pg["tags"], list) else []
                print(f"{pg['path']} | {pg['source'] or '?'} | {pg['title'] or '(no title)'} | {pg['summary'] or '(no summary)'}" + (f" | {', '.join(tags)}" if tags else ""))
        elif args.cmd == "answer":
            set_answer(item(), args.question, args.text)
        elif args.cmd == "approve":
            print(approve(item(), args.by))
        elif args.cmd == "gate":
            d = item()
            if args.gate == "questions":
                gate_questions(d)
            elif args.gate == "approval":
                gate_approval(d)
            elif args.gate == "plan":
                gate_plan(d)
            elif args.gate == "review":
                gate_review(d, args.kind)
            elif args.gate == "trace":
                gate_trace(d, args.upto)
            elif args.gate == "grapes-closed":
                gate_grapes_closed(args.epic, bd)
            elif args.gate == "handover":
                gate_handover(d, args.epic, bd)
            elif args.gate == "build":
                gate_build(d, args.epic, Path(args.repo), args.base, bd)
            elif args.gate == "grape-review":
                gate_grape_review(d, args.task)
            elif args.gate == "cites":
                gate_cites(Path(args.file), Path(args.repo))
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
