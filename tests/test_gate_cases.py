"""Deterministic gate cases: no model, no key, stdlib only (Python 3.9+).

Each case builds a work item from a complete valid plan (BASE), applies what it
breaks, runs `tr.py` through its CLI, and checks the one line of output. The same
cases run against every copy of tr.py a host ships (the core and the generated
`.archon/team-rocket/tr.py`), so a copy that drifts from the core fails here.
vars: `gate` (words after `gate`, e.g. "review challenge"), `files` (path in the
work item -> full text, overriding BASE), `questions` / `grapes` (bodies for
planning/questions.md and planning/grapes.md), `approve` (approve first),
`files_after` / `grapes_after` / `questions_after` (changes made after approving).
"""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TR_COPIES = [ROOT / "core" / "tr" / "tr.py", ROOT / ".archon" / "team-rocket" / "tr.py"]
STORY = "S-1"
ATTACKS = "".join("- attack %d: checked it, found nothing\n" % i for i in range(5))


def doc(kind, body, extra=""):
    return "---\nkind: %s\nstory: %s\nstatus: final\n%s---\n\n%s" % (kind, STORY, extra, body)


BASE = {
    "story.md": (
        "---\nid: S-1\ntitle: t\nproject: acme\nstatus: planning\nbeads_epic: e-1\n---\n\n"
        "# t\n\n## WHY\n\nbecause\n\n## WHAT\n\n- AC1: exports are CSV\n- AC2: a 10001-row export is refused\n"
    ),
    "planning/questions.md": doc("questions", "(No questions yet.)\n"),
    "planning/grapes.md": doc("grapes", "## G1 writer\n- Spec: S1\n## G2 limit\n- Spec: S2\n"),
    "planning/challenge.md": doc("challenge", "## Attacks tried\n\n" + ATTACKS, "verdict: none\n"),
    "planning/critique.md": doc("critique", "## Attacks tried\n\n" + ATTACKS, "verdict: none\n"),
    **{f"planning/{k}.md": doc(k, "## Attacks tried\n\n" + ATTACKS, "verdict: none\n") for k in ("amigo-product", "amigo-dev", "amigo-test")},
    "specs/spec.md": doc(
        "spec",
        "| # | Kind | Behaviour | Covers | Pinned by test |\n|---|---|---|---|---|\n"
        "| S1 | example | The export shall be CSV | AC1 | test_csv: header id,total then one row per invoice |\n"
        "| S2 | boundary | When 10001 rows are exported, the export shall be refused | AC2 | test_refuse: 10001 rows raises ValueError |\n",
    ),
}


def tr(tr_py, root, *args):
    return subprocess.run(
        [sys.executable, str(tr_py), "--root", str(root), "--project", "acme", *args],
        capture_output=True,
        text=True,
        encoding="utf-8",
        timeout=60,
        check=False,
    )


def write(d, rel, text):
    p = d / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")


def run_case(tr_py, v):
    files = dict(BASE)
    if "questions" in v:
        files["planning/questions.md"] = doc("questions", v["questions"])
    if "grapes" in v:
        files["planning/grapes.md"] = doc("grapes", v["grapes"])
    files.update(v.get("files") or {})
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        tr(tr_py, root, "init", STORY)
        d = root / "acme" / "work-items" / STORY
        for rel, text in files.items():
            write(d, rel, text)
        if v.get("approve"):
            done = tr(tr_py, root, "approve", STORY, "--by", "eval")
            if done.returncode != 0:
                return done.stderr.strip()
        for rel, text in (v.get("files_after") or {}).items():
            write(d, rel, text)
        if v.get("grapes_after"):
            write(d, "planning/grapes.md", doc("grapes", v["grapes_after"]))
        if v.get("questions_after"):
            write(d, "planning/questions.md", doc("questions", v["questions_after"]))
        words = v["gate"].split()  # `review challenge`: the story id goes after the gate name
        got = tr(tr_py, root, "gate", words[0], STORY, *words[1:])
    return got.stdout.strip() or got.stderr.strip()


CHECKS = {
    "starts-with": lambda out, x: out.startswith(x),
    "contains": lambda out, x: x in out,
    "not-contains": lambda out, x: x not in out,
    "icontains": lambda out, x: x.lower() in out.lower(),
}

CASES = [{'name': 'a question with no answer blocks the questions gate and is named',
  'vars': {'gate': 'questions',
           'questions': '## Q1 which db?\n> Answer: postgres\n## Q2 retention?\n> Answer:\n'},
  'checks': [('starts-with', 'FAIL'), ('contains', 'Q2'), ('not-contains', 'Q1')]},
 {'name': 'every question answered passes the questions gate',
  'vars': {'gate': 'questions', 'questions': '## Q1 which db?\n> Answer: postgres\n'},
  'checks': [('starts-with', 'PASS')]},
 {'name': 'no approval recorded blocks the approval gate',
  'vars': {'gate': 'approval', 'grapes': '## G1 add the column\n- Spec: S1, S2\n'},
  'checks': [('starts-with', 'FAIL'), ('icontains', 'awaiting human approval')]},
 {'name': 'an approved plan passes the approval gate',
  'vars': {'gate': 'approval', 'grapes': '## G1 add the column\n- Spec: S1, S2\n', 'approve': True},
  'checks': [('starts-with', 'PASS')]},
 {'name': 'editing grapes after approval invalidates the approval',
  'vars': {'gate': 'approval',
           'grapes': '## G1 add the column\n- Spec: S1, S2\n',
           'approve': True,
           'grapes_after': '## G1 add the column\n- Spec: S1, S2\n## G2 backfill\n- Spec: S1\n'},
  'checks': [('starts-with', 'FAIL'), ('icontains', 'changed after the approval')]},
 {'name': 'a new unanswered question after approval blocks implementation',
  'vars': {'gate': 'approval',
           'grapes': '## G1 add the column\n- Spec: S1, S2\n',
           'approve': True,
           'questions_after': '## Q1 new thing\n> Answer:\n'},
  'checks': [('starts-with', 'FAIL'), ('contains', 'Q1')]},
 {'name': 'approval is refused outright while a question is open',
  'vars': {'gate': 'approval',
           'grapes': '## G1 add the column\n- Spec: S1, S2\n',
           'questions': '## ASK1 can we drop the table?\n> Answer:\n',
           'approve': True},
  'checks': [('starts-with', 'FAIL'), ('contains', 'ASK1')]},
 {'name': 'a spec edited after approval invalidates the approval',
  'vars': {'gate': 'approval',
           'approve': True,
           'files_after': {'specs/spec.md': '---\n'
                                            'kind: spec\n'
                                            'story: S-1\n'
                                            'status: final\n'
                                            '---\n'
                                            '\n'
                                            '| # | Behaviour | Covers | Pinned by test |\n'
                                            '|---|---|---|---|\n'
                                            '| S1 | csv out | AC1 | test_csv |\n'
                                            '| S2 | refuse 10001 rows | AC2 | test_refuse |\n'
                                            '| S3 | late addition | AC1 | test_late |\n'}},
  'checks': [('starts-with', 'FAIL'), ('icontains', 'specs/ changed after the approval')]},
 {'name': 'a complete plan passes the plan gate',
  'vars': {'gate': 'plan'},
  'checks': [('starts-with', 'PASS')]},
 {'name': 'an unanswered BLOCKER in the challenge stops the plan and names the finding',
  'vars': {'gate': 'review challenge',
           'files': {'planning/challenge.md': '---\n'
                                              'kind: challenge\n'
                                              'story: S-1\n'
                                              'status: final\n'
                                              'verdict: findings\n'
                                              '---\n'
                                              '\n'
                                              '## Attacks tried\n'
                                              '\n'
                                              '- a\n'
                                              '\n'
                                              '## F1 BLOCKER | discovery.md#Findings | cites a file that '
                                              'does not say that\n'
                                              'Failure: the design is built on a false claim\n'
                                              'Disposition:\n'}},
  'checks': [('starts-with', 'FAIL'), ('contains', 'challenge F1 (BLOCKER) has no Disposition')]},
 {'name': 'a BLOCKER cannot be rejected, only fixed or escalated',
  'vars': {'gate': 'review critique',
           'files': {'planning/critique.md': '---\n'
                                             'kind: critique\n'
                                             'story: S-1\n'
                                             'status: final\n'
                                             'verdict: findings\n'
                                             '---\n'
                                             '\n'
                                             '## Attacks tried\n'
                                             '\n'
                                             '- a\n'
                                             '\n'
                                             '## F1 BLOCKER | design.md#Approach | no mechanism for AC2\n'
                                             'Failure: AC2 is never delivered\n'
                                             'Disposition: REJECTED: the reviewer misread src/export.py:41, '
                                             'it is handled there\n'}},
  'checks': [('starts-with', 'FAIL'), ('icontains', 'cannot be rejected')]},
 {'name': 'a BLOCKER escalated to a real question passes the review gate',
  'vars': {'gate': 'review critique',
           'questions': '## Q1 which limit applies?\n> Answer:\n',
           'files': {'planning/critique.md': '---\n'
                                             'kind: critique\n'
                                             'story: S-1\n'
                                             'status: final\n'
                                             'verdict: findings\n'
                                             '---\n'
                                             '\n'
                                             '## Attacks tried\n'
                                             '\n'
                                             '- a\n'
                                             '\n'
                                             '## F1 BLOCKER | design.md#Approach | the limit is ambiguous\n'
                                             'Failure: AC2 may refuse the wrong exports\n'
                                             'Disposition: ESCALATED: Q1\n'}},
  'checks': [('starts-with', 'PASS')]},
 {'name': 'an empty review that shows no attacks is refused',
  'vars': {'gate': 'review challenge',
           'files': {'planning/challenge.md': '---\n'
                                              'kind: challenge\n'
                                              'story: S-1\n'
                                              'status: final\n'
                                              'verdict: none\n'
                                              '---\n'
                                              '\n'
                                              'Looks fine to me.\n'}},
  'checks': [('starts-with', 'FAIL'), ('icontains', 'silence is not approval')]},
 {'name': 'an acceptance criterion no spec row covers fails the trace',
  'vars': {'gate': 'trace',
           'files': {'story.md': '---\n'
                                 'id: S-1\n'
                                 'title: t\n'
                                 'project: acme\n'
                                 'status: planning\n'
                                 'beads_epic: e-1\n'
                                 '---\n'
                                 '\n'
                                 '## WHAT\n'
                                 '\n'
                                 '- AC1: exports are CSV\n'
                                 '- AC2: a 10001-row export is refused\n'
                                 '- AC3: the export is logged\n'}},
  'checks': [('starts-with', 'FAIL'), ('contains', 'AC3: no spec row covers it')]},
 {'name': 'a spec row that covers no criterion is flagged as scope creep',
  'vars': {'gate': 'trace',
           'files': {'specs/spec.md': '---\n'
                                      'kind: spec\n'
                                      'story: S-1\n'
                                      'status: final\n'
                                      '---\n'
                                      '\n'
                                      '| # | Behaviour | Covers | Pinned by test |\n'
                                      '|---|---|---|---|\n'
                                      '| S1 | csv out | AC1 | test_csv |\n'
                                      '| S2 | refuse | AC2 | test_refuse |\n'
                                      '| S3 | gold plating | | test_x |\n'}},
  'checks': [('starts-with', 'FAIL'), ('icontains', 'scope creep')]},
 {'name': 'a spec row no grape pins fails the trace',
  'vars': {'gate': 'trace', 'grapes': '## G1 writer\n- Spec: S1\n'},
  'checks': [('starts-with', 'FAIL'), ('contains', 'S2: no grape pins it')]}]


class GateCases(unittest.TestCase):
    def test_every_case_on_every_copy_of_tr(self):
        for tr_py in TR_COPIES:
            if not tr_py.is_file():
                self.fail(f"{tr_py} is missing (run scripts/build_archon.py)")
            for case in CASES:
                with self.subTest(copy=tr_py.parent.parent.name, case=case["name"]):
                    out = run_case(tr_py, case["vars"])
                    for kind, want in case["checks"]:
                        self.assertTrue(CHECKS[kind](out, want), f"{kind} {want!r} failed; output: {out!r}")


if __name__ == "__main__":
    unittest.main()
