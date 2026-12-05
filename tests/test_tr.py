import importlib.util
import json
import os
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("tr", ROOT / "core" / "tr" / "tr.py")
tr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tr)


def fake_bd(tasks, ready):
    def run(args):
        if args[0] == "list":
            return json.dumps(tasks)
        if args[0] == "ready":
            return json.dumps([t for t in tasks if t["id"] in ready])
        raise AssertionError(args)

    return run


def task(id, status, labels=()):
    return {"id": id, "status": status, "labels": list(labels)}


class StoryCase(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.d = tr.init_story(self.root, "PROJ-1", "title", project="acme")

    def write(self, rel, text):
        """Write a file in the work item; a bare name goes under planning/ (questions.md, grapes.md...)."""
        p = self.d / (rel if "/" in rel or rel == "story.md" else f"planning/{rel}")
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")

    def story_md(self, acs=("AC1: exports are CSV", "AC2: a 10k+ row export is refused"), epic="proj-ab1"):
        crit = "\n".join(f"- {a}" for a in acs)
        self.write(
            "story.md",
            f"---\nid: PROJ-1\ntitle: t\nproject: acme\nstatus: planning\nbeads_epic: {epic}\n---\n\n"
            f"# t\n\n## WHY\n\nbecause\n\n## WHAT\n\n{crit}\n",
        )

    def review(self, kind, verdict="none", body=None):
        attacks = "".join(f"- attack {i}: checked, nothing\n" for i in range(5))
        text = body if body is not None else f"## Attacks tried\n\n{attacks}"
        self.write(f"{kind}.md", f"---\nkind: {kind}\nstory: PROJ-1\nstatus: final\nverdict: {verdict}\n---\n\n{text}")

    def valid_plan(self):
        self.story_md()
        self.review("challenge")
        self.review("critique")
        self.write(
            "specs/spec.md",
            "---\nkind: spec\nstory: PROJ-1\nstatus: final\n---\n\n"
            "| # | Behaviour | Covers | Pinned by test |\n|---|---|---|---|\n"
            "| S1 | csv out | AC1 | test_csv |\n| S2 | refuse 10001 rows | AC2 | test_refuse |\n",
        )
        self.write(
            "grapes.md",
            "---\nkind: grapes\nstory: PROJ-1\nstatus: final\n---\n\n## G1 writer\n- Spec: S1\n## G2 limit\n- Spec: S2\n",
        )
        self.write("questions.md", "---\nkind: questions\nstory: PROJ-1\nstatus: final\n---\n\n## Q1 a\n> Answer: ok\n")


class InitTests(StoryCase):
    def test_init_scaffolds_the_layout_and_keeps_existing_edits(self):
        project = self.root / "acme"
        self.assertEqual(sorted(p.name for p in project.iterdir()), ["repos", "work-items"])
        self.assertEqual(sorted(p.name for p in self.d.iterdir()), ["planning", "specs", "story.md", "wiki"])
        self.assertEqual(sorted(p.name for p in (self.d / "planning").iterdir()), ["grapes.md", "questions.md"])
        self.assertEqual([p.name for p in (self.d / "specs").iterdir()], ["spec.md"])
        self.write("story.md", "mine")
        tr.init_story(self.root, "PROJ-1", project="acme")
        self.assertEqual((self.d / "story.md").read_text(), "mine")

    def test_a_fresh_scaffold_lints_clean(self):
        self.assertEqual(tr.lint_item(self.d), [])

    def test_init_fills_the_frontmatter(self):
        meta = tr.story_meta(tr.init_story(self.root, "PROJ-2", "Two", project="acme", repos=["api", "web"]))
        self.assertEqual((meta["id"], meta["title"], meta["project"], meta["status"]), ("PROJ-2", "Two", "acme", "draft"))
        self.assertEqual(meta["repos"], ["api", "web"])

    def test_story_id_cannot_escape_the_root(self):
        for bad in ("../x", "a/../b", ".."):
            with self.assertRaises(tr.GateFailure):
                tr.story_dir(self.root, bad, "acme")
        with self.assertRaises(tr.GateFailure):
            tr.init_story(self.root, "../x", project="acme")


class ProjectResolutionTests(StoryCase):
    def test_a_bare_key_is_found_in_the_only_project(self):
        self.assertEqual(tr.story_dir(self.root, "PROJ-1"), self.d)

    def test_project_slash_key_and_explicit_project_both_work(self):
        self.assertEqual(tr.story_dir(self.root, "acme/PROJ-1"), self.d)
        self.assertEqual(tr.story_dir(self.root, "PROJ-1", "acme"), self.d)

    def test_a_key_in_two_projects_must_be_disambiguated(self):
        tr.init_story(self.root, "PROJ-1", project="other")
        with self.assertRaisesRegex(tr.GateFailure, "several projects"):
            tr.story_dir(self.root, "PROJ-1")
        self.assertEqual(tr.story_dir(self.root, "other/PROJ-1"), self.root / "other" / "work-items" / "PROJ-1")

    def test_init_with_several_projects_and_none_named_refuses(self):
        tr.init_story(self.root, "X-1", project="other")
        with self.assertRaisesRegex(tr.GateFailure, "several projects"):
            tr.init_story(self.root, "X-2")

    def test_init_with_no_projects_and_none_named_refuses(self):
        with tempfile.TemporaryDirectory() as empty:
            with self.assertRaisesRegex(tr.GateFailure, "no project"):
                tr.init_story(Path(empty), "X-1")

    def test_unknown_key_says_run_init(self):
        with self.assertRaisesRegex(tr.GateFailure, "run init"):
            tr.story_dir(self.root, "NOPE-9")

    def test_path_of_repos_is_the_projects_shared_directory(self):
        self.assertEqual(tr.path_of(self.d, "repos"), self.root / "acme" / "repos")
        self.assertEqual(tr.path_of(self.d, "wiki"), self.d / "wiki")
        with self.assertRaises(tr.GateFailure):
            tr.path_of(self.d, "nope")


class FrontmatterTests(unittest.TestCase):
    def test_parses_scalars_inline_lists_block_lists_and_quotes(self):
        meta, body = tr.parse_frontmatter(
            "---\ntitle: \"A: b\"\n# a comment\ntags: [x, y]\nrepos:\n  - api\n  - web\nempty:\n---\nbody\n"
        )
        self.assertEqual(meta, {"title": "A: b", "tags": ["x", "y"], "repos": ["api", "web"], "empty": ""})
        self.assertEqual(body, "body")

    def test_refuses_what_it_cannot_read(self):
        for text, why in (
            ("no frontmatter", "must start"),
            ("---\ntitle: x\n", "not closed"),
            ("---\nnot yaml here\n---\n", "not `key: value`"),
            ("---\na: 1\na: 2\n---\n", "twice"),
            ("---\ntags: [x\n---\n", "unclosed"),
        ):
            with self.assertRaisesRegex(tr.GateFailure, why):
                tr.parse_frontmatter(text)


class LintTests(StoryCase):
    def test_names_the_file_and_the_problem(self):
        self.write("wiki/page.md", "---\ntitle: T\nsource: carrier-pigeon\n---\nx")
        self.write("planning/design.md", "no frontmatter at all")
        self.write("planning/discovery.md", "---\nkind: design\nstory: PROJ-1\nstatus: draft\n---\n")
        self.write("specs/spec.md", "---\nkind: spec\nstory: PROJ-1\nstatus: wip\n---\n")
        got = "\n".join(tr.lint_item(self.d))
        self.assertIn("wiki/page.md: missing `summary`", got)
        self.assertIn("wiki/page.md: `source: carrier-pigeon` is not one of", got)
        self.assertIn("planning/design.md: no frontmatter", got)
        self.assertIn("planning/discovery.md: `kind: design` does not match the file name", got)
        self.assertIn("specs/spec.md: `status: wip` is not one of", got)

    def test_story_id_must_match_its_directory(self):
        self.write("story.md", "---\nid: OTHER\ntitle: t\nproject: acme\nstatus: draft\n---\n")
        self.assertIn("does not match the directory", "\n".join(tr.lint_item(self.d)))

    def test_a_review_needs_a_verdict(self):
        self.write("challenge.md", "---\nkind: challenge\nstory: PROJ-1\nstatus: draft\n---\n")
        self.assertIn("verdict", "\n".join(tr.lint_item(self.d)))


class IndexTests(StoryCase):
    def test_index_lists_projects_repos_work_items_and_wiki_summaries(self):
        (self.root / "acme" / "repos" / "api").mkdir()
        self.write(
            "wiki/billing.md",
            "---\ntitle: Billing rules\nsource: confluence\nsummary: How invoices round\ntags: [billing, money]\n---\nx",
        )
        got = tr.build_index(self.root)
        proj = got["projects"][0]
        self.assertEqual((proj["name"], proj["repos"]), ("acme", ["api"]))
        item = proj["work_items"][0]
        self.assertEqual((item["id"], item["title"], item["status"]), ("PROJ-1", "title", "draft"))
        self.assertEqual(item["wiki"][0]["summary"], "How invoices round")
        self.assertEqual(item["wiki"][0]["tags"], ["billing", "money"])
        self.assertEqual([p["kind"] for p in item["planning"]], ["grapes", "questions"])

    def test_wiki_grep_matches_title_summary_and_tags(self):
        self.write("wiki/a.md", "---\ntitle: Billing\nsource: file\nsummary: x\n---\n")
        self.write("wiki/b.md", "---\ntitle: Other\nsource: file\nsummary: rounding of invoices\n---\n")
        self.assertEqual([p["path"] for p in tr.wiki_pages(self.d, "billing")], ["wiki/a.md"])
        self.assertEqual([p["path"] for p in tr.wiki_pages(self.d, "INVOICES")], ["wiki/b.md"])
        self.assertEqual(len(tr.wiki_pages(self.d)), 2)


class SetFieldTests(StoryCase):
    def test_set_replaces_or_adds_a_key_and_keeps_the_rest(self):
        tr.set_story_field(self.d, "beads_epic", "proj-xy9")
        tr.set_story_field(self.d, "status", "planning")
        meta = tr.story_meta(self.d)
        self.assertEqual((meta["beads_epic"], meta["status"], meta["title"]), ("proj-xy9", "planning", "title"))
        self.assertIn("## WHY", (self.d / "story.md").read_text())

    def test_set_replaces_a_block_list(self):
        self.write("story.md", "---\nid: PROJ-1\ntitle: t\nproject: acme\nstatus: draft\nrepos:\n  - a\n  - b\n---\nbody\n")
        tr.set_story_field(self.d, "repos", "[c]")
        self.assertEqual(tr.story_meta(self.d)["repos"], ["c"])

    def test_set_refuses_unknown_keys_and_bad_status(self):
        with self.assertRaises(tr.GateFailure):
            tr.set_story_field(self.d, "title", "x")
        with self.assertRaises(tr.GateFailure):
            tr.set_story_field(self.d, "status", "yolo")

    def test_epic_is_read_from_frontmatter_and_refused_while_unset(self):
        with self.assertRaisesRegex(tr.GateFailure, "beads_epic"):
            tr.story_epic(self.d)
        self.story_md(epic="proj-ab1")
        self.assertEqual(tr.story_epic(self.d), "proj-ab1")


class QuestionTests(StoryCase):
    def test_parse_reads_ids_text_and_multiline_answers(self):
        got = tr.parse_questions(
            "## Q1 first\nevidence\n> Answer: yes\nmore\n\n## ASK2 second\n> Answer:\n"
        )
        self.assertEqual([e["id"] for e in got], ["Q1", "ASK2"])
        self.assertEqual(got[0]["answer"], "yes\nmore")
        self.assertEqual(got[0]["text"], "first evidence")
        self.assertEqual(got[1]["answer"], "")

    def test_gate_fails_naming_every_unanswered_question(self):
        self.write("questions.md", "## Q1 a\n> Answer: ok\n## Q2 b\n> Answer:\n## ASK3 c\n")
        with self.assertRaisesRegex(tr.GateFailure, r"Q2, ASK3"):
            tr.gate_questions(self.d)

    def test_gate_passes_when_all_answered(self):
        self.write("questions.md", "## Q1 a\n> Answer: ok\n")
        tr.gate_questions(self.d)

    def test_a_fresh_story_passes_the_questions_gate(self):
        tr.gate_questions(self.d)


class ReviewGateTests(StoryCase):
    def findings(self, *entries):
        return "## Attacks tried\n\n- a\n\n" + "\n".join(entries)

    def gate(self, kind="critique"):
        tr.gate_review(self.d, kind)

    def test_a_review_that_has_not_run_fails(self):
        with self.assertRaisesRegex(tr.GateFailure, "challenge.md is missing"):
            self.gate("challenge")

    def test_an_empty_review_must_show_its_attacks(self):
        self.review("critique", "none", "## Attacks tried\n\n- one\n- two\n")
        with self.assertRaisesRegex(tr.GateFailure, "silence is not approval"):
            self.gate()
        self.review("critique", "none")
        self.gate()

    def test_none_with_findings_is_a_contradiction(self):
        self.review("critique", "none", self.findings("## F1 MINOR | x | y\nDisposition: ACCEPTED: changed it"))
        with self.assertRaisesRegex(tr.GateFailure, "verdict: none"):
            self.gate()

    def test_findings_verdict_needs_findings(self):
        self.review("critique", "findings", "## Attacks tried\n\n- a\n")
        with self.assertRaisesRegex(tr.GateFailure, "no `## F<n>"):
            self.gate()

    def test_an_unanswered_finding_is_named(self):
        self.review("critique", "findings", self.findings("## F1 MAJOR | design | gap\nFailure: x\nDisposition:"))
        with self.assertRaisesRegex(tr.GateFailure, r"critique F1 \(MAJOR\) has no Disposition"):
            self.gate()

    def test_accepted_and_rejected_need_substance(self):
        self.review("critique", "findings", self.findings("## F1 MAJOR | a | b\nDisposition: ACCEPTED: ok"))
        with self.assertRaisesRegex(tr.GateFailure, "F1"):
            self.gate()
        self.review("critique", "findings", self.findings("## F1 MAJOR | a | b\nDisposition: REJECTED: no"))
        with self.assertRaisesRegex(tr.GateFailure, "F1"):
            self.gate()
        self.review(
            "critique",
            "findings",
            self.findings(
                "## F1 MAJOR | a | b\nDisposition: ACCEPTED: added the row cap in design.md#Files\n"
                "## F2 MINOR | c | d\nDisposition: REJECTED: src/export.py:41 already caps rows at 10000\n"
            ),
        )
        self.gate()

    def test_a_blocker_cannot_be_rejected(self):
        self.review(
            "critique",
            "findings",
            self.findings("## F1 BLOCKER | a | b\nDisposition: REJECTED: the reviewer is wrong about src/a.py:3 here"),
        )
        with self.assertRaisesRegex(tr.GateFailure, "BLOCKER.*cannot be rejected"):
            self.gate()

    def test_a_blocker_may_be_escalated_to_a_real_question(self):
        self.review("critique", "findings", self.findings("## F1 BLOCKER | a | b\nDisposition: ESCALATED: Q1"))
        with self.assertRaisesRegex(tr.GateFailure, "Q1, which is not in"):
            self.gate()
        self.write("questions.md", "## Q1 which db?\n> Answer:\n")
        self.gate()  # escalated to a real question; the questions gate holds approval until it is answered

    def test_a_multiline_disposition_is_read_whole(self):
        self.review(
            "critique",
            "findings",
            self.findings("## F1 MAJOR | a | b\nDisposition: ACCEPTED:\n  added the row cap in design.md#Files\n"),
        )
        self.gate()

    def test_every_problem_is_listed_not_just_the_first(self):
        self.review(
            "critique", "findings", self.findings("## F1 MAJOR | a | b\nDisposition:\n## F2 MINOR | c | d\nDisposition:")
        )
        with self.assertRaisesRegex(tr.GateFailure, r"F1.*F2"):
            self.gate()

    def test_unknown_review_kind_is_refused(self):
        with self.assertRaises(tr.GateFailure):
            tr.gate_review(self.d, "design")


class TraceGateTests(StoryCase):
    def setUp(self):
        super().setUp()
        self.valid_plan()

    def problems(self, upto="grapes"):
        return "\n".join(tr.trace_problems(self.d, upto))

    def test_a_complete_trace_passes(self):
        tr.gate_trace(self.d)

    def test_a_criterion_no_row_covers_is_an_untested_promise(self):
        self.story_md(acs=("AC1: a", "AC2: b", "AC3: c"))
        self.assertIn("AC3: no spec row covers it", self.problems())

    def test_a_row_covering_nothing_defined_is_flagged(self):
        self.write(
            "specs/spec.md",
            "---\nkind: spec\nstory: PROJ-1\nstatus: final\n---\n| # | Behaviour | Covers | Pinned by test |\n|---|---|---|---|\n"
            "| S1 | a | AC1 | t1 |\n| S2 | b | AC2, AC9 | t2 |\n| S3 | extra | | t3 |\n",
        )
        got = self.problems()
        self.assertIn("S2: covers AC9, which story.md does not define", got)
        self.assertIn("S3: covers no acceptance criterion (scope creep", got)

    def test_a_row_with_no_test_is_flagged(self):
        self.write(
            "specs/spec.md",
            "---\nkind: spec\nstory: PROJ-1\nstatus: final\n---\n| # | Behaviour | Covers | Pinned by test |\n|---|---|---|---|\n"
            "| S1 | a | AC1 | |\n| S2 | b | AC2 | TBD |\n",
        )
        got = self.problems()
        self.assertIn("S1: no test named", got)
        self.assertIn("S2: no test named", got)

    def test_a_spec_row_no_grape_pins_is_flagged_only_at_the_grapes_stage(self):
        self.write("grapes.md", "---\nkind: grapes\nstory: PROJ-1\nstatus: final\n---\n## G1 only\n- Spec: S1\n")
        self.assertIn("S2: no grape pins it", self.problems())
        self.assertEqual(self.problems("specs"), "")

    def test_a_grape_without_a_spec_or_with_an_unknown_one_is_flagged(self):
        self.write("grapes.md", "---\nkind: grapes\nstory: PROJ-1\nstatus: final\n---\n## G1 a\n- Spec: S1, S7\n## G2 b\nno spec line\n")
        got = self.problems()
        self.assertIn("G1: pins S7, which no spec defines", got)
        self.assertIn("G2: no `- Spec: S<n>` line", got)

    def test_a_story_with_no_criteria_has_nothing_to_trace(self):
        self.story_md(acs=())
        self.assertIn("no `- AC<n>: ...`", self.problems())

    def test_duplicate_ids_are_flagged(self):
        self.write(
            "specs/spec.md",
            "---\nkind: spec\nstory: PROJ-1\nstatus: final\n---\n| # | Behaviour | Covers | Pinned by test |\n|---|---|---|---|\n"
            "| S1 | a | AC1 | t |\n| S1 | b | AC2 | t |\n",
        )
        self.assertIn("duplicate spec row ids: S1", self.problems())

    def test_a_table_without_the_columns_is_refused_not_ignored(self):
        self.write(
            "specs/spec.md",
            "---\nkind: spec\nstory: PROJ-1\nstatus: final\n---\n| # | Behaviour | Covers | Notes |\n|---|---|---|---|\n| S1 | a | AC1 | x |\n",
        )
        self.assertIn("`Pinned by test` column", self.problems())


class PlanGateTests(StoryCase):
    def test_a_fresh_scaffold_is_not_a_plan(self):
        with self.assertRaises(tr.GateFailure):
            tr.gate_plan(self.d)

    def test_a_complete_plan_passes(self):
        self.valid_plan()
        tr.gate_plan(self.d)

    def test_an_unanswered_finding_blocks_the_plan(self):
        self.valid_plan()
        self.review("challenge", "findings", "## Attacks tried\n\n- a\n\n## F1 BLOCKER | x | y\nDisposition:\n")
        with self.assertRaisesRegex(tr.GateFailure, "challenge F1"):
            tr.gate_plan(self.d)

    def test_a_broken_trace_blocks_the_plan(self):
        self.valid_plan()
        self.story_md(acs=("AC1: a", "AC2: b", "AC3: c"))
        with self.assertRaisesRegex(tr.GateFailure, "AC3"):
            tr.gate_plan(self.d)


class ApprovalTests(StoryCase):
    def setUp(self):
        super().setUp()
        self.valid_plan()

    def test_no_approval_file_fails(self):
        with self.assertRaisesRegex(tr.GateFailure, "awaiting human approval"):
            tr.gate_approval(self.d)

    def test_approve_then_gate_passes_and_marks_the_story_approved(self):
        tr.approve(self.d, "amaan")
        tr.gate_approval(self.d)
        self.assertEqual(tr.story_meta(self.d)["status"], "approved")
        self.assertTrue((self.d / "planning" / "approval.md").is_file())

    def test_editing_grapes_after_approval_invalidates_it(self):
        tr.approve(self.d, "amaan")
        self.write("grapes.md", "---\nkind: grapes\nstory: PROJ-1\nstatus: final\n---\n## G1 do it\n- Spec: S1, S2\n")
        with self.assertRaisesRegex(tr.GateFailure, "grapes.md changed after the approval"):
            tr.gate_approval(self.d)

    def test_editing_a_spec_after_approval_invalidates_it(self):
        tr.approve(self.d, "amaan")
        spec = self.d / "specs" / "spec.md"
        spec.write_text(spec.read_text() + "| S3 | late | AC1 | t |\n", encoding="utf-8")
        with self.assertRaisesRegex(tr.GateFailure, "specs/ changed after the approval"):
            tr.gate_approval(self.d)

    def test_adding_a_spec_file_after_approval_invalidates_it(self):
        tr.approve(self.d, "amaan")
        self.write("specs/more.md", "---\nkind: spec\nstory: PROJ-1\nstatus: final\n---\n")
        with self.assertRaisesRegex(tr.GateFailure, "specs/ changed"):
            tr.gate_approval(self.d)

    def test_cannot_approve_with_unanswered_question(self):
        self.write("questions.md", "---\nkind: questions\nstory: PROJ-1\nstatus: draft\n---\n## Q1 a\n> Answer:\n")
        with self.assertRaisesRegex(tr.GateFailure, "unanswered"):
            tr.approve(self.d, "amaan")

    def test_cannot_approve_empty_grapes(self):
        self.write("grapes.md", "  \n")
        with self.assertRaisesRegex(tr.GateFailure, "grapes.md"):
            tr.approve(self.d, "amaan")

    def test_cannot_approve_a_plan_that_fails_the_plan_gate(self):
        self.review("critique", "findings", "## Attacks tried\n\n- a\n\n## F1 MAJOR | a | b\nDisposition:\n")
        with self.assertRaisesRegex(tr.GateFailure, "critique F1"):
            tr.approve(self.d, "amaan")
        self.assertFalse((self.d / "planning" / "approval.md").exists())

    def test_unanswered_question_after_approval_fails_the_gate(self):
        tr.approve(self.d, "amaan")
        self.write("questions.md", "## Q1 a\n> Answer: ok\n## Q2 new\n> Answer:\n")
        with self.assertRaisesRegex(tr.GateFailure, "Q2"):
            tr.gate_approval(self.d)


class LoopStatusTests(unittest.TestCase):
    def status(self, tasks, ready):
        return tr.loop_status("e", fake_bd(tasks, ready))

    def test_continue_while_something_is_ready(self):
        state, counts = self.status([task("a", "open"), task("b", "closed")], ["a"])
        self.assertEqual((state, counts["open"], counts["closed"]), ("CONTINUE", 1, 1))

    def test_complete_when_everything_is_closed(self):
        self.assertEqual(self.status([task("a", "closed")], [])[0], "COMPLETE")

    def test_parks_when_only_blocked_work_remains(self):
        self.assertEqual(self.status([task("a", "closed"), task("b", "blocked")], [])[0], "PARKED")

    def test_parks_when_open_work_is_waiting_on_a_blocked_grape(self):
        self.assertEqual(self.status([task("a", "open"), task("b", "blocked")], [])[0], "PARKED")

    def test_ready_work_wins_over_a_blocked_sibling(self):
        self.assertEqual(self.status([task("a", "open"), task("b", "blocked")], ["a"])[0], "CONTINUE")

    def test_stuck_when_open_but_nothing_ready_and_nothing_blocked(self):
        self.assertEqual(self.status([task("a", "open")], [])[0], "STUCK")

    def test_accepts_the_wrapped_issues_shape(self):
        run = lambda args: json.dumps({"issues": [task("a", "closed")]})  # noqa: E731
        self.assertEqual(tr.loop_status("e", run)[0], "COMPLETE")


class GateTests(StoryCase):
    def test_grapes_closed_fails_on_blocked(self):
        with self.assertRaisesRegex(tr.GateFailure, "PARKED"):
            tr.gate_grapes_closed("e", fake_bd([task("a", "blocked")], []))

    def test_dev_done_names_open_review_subtasks(self):
        run = fake_bd([task("a", "closed"), task("R1", "open", ["review"])], ["R1"])
        with self.assertRaisesRegex(tr.GateFailure, r"R1 \[review:open\]"):
            tr.gate_dev_done(self.d, "e", run)

    def test_dev_done_fails_on_open_question_even_if_tasks_closed(self):
        self.write("questions.md", "## Q1 a\n")
        with self.assertRaisesRegex(tr.GateFailure, "Q1"):
            tr.gate_dev_done(self.d, "e", fake_bd([task("a", "closed")], []))

    def test_dev_done_passes_when_nothing_is_owed(self):
        tr.gate_dev_done(self.d, "e", fake_bd([task("a", "closed"), task("R1", "closed", ["review"])], []))


class CliTests(StoryCase):
    def test_gate_exit_codes(self):
        self.write("questions.md", "## Q1 a\n")
        self.assertEqual(tr.run(["--root", str(self.root), "gate", "questions", "PROJ-1"]), 1)
        self.write("questions.md", "## Q1 a\n> Answer: ok\n")
        self.assertEqual(tr.run(["--root", str(self.root), "gate", "questions", "PROJ-1"]), 0)

    def test_status_prints_state_only_on_stdout(self):
        out = self.capture(lambda: tr.run(["status", "--epic", "e"], fake_bd([task("a", "closed")], [])))
        self.assertEqual(out, "COMPLETE\n")

    def capture(self, fn):
        import contextlib
        import io

        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            fn()
        return buf.getvalue()


class JiraTests(unittest.TestCase):
    seen = []

    @classmethod
    def setUpClass(cls):
        class H(BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def _send(self, obj, code=200):
                body = json.dumps(obj).encode()
                self.send_response(code)
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self):
                if "/transitions" in self.path:
                    self._send({"transitions": [{"id": "31", "name": "Done"}]})
                elif "NOPE" in self.path:
                    self._send({}, 404)
                else:
                    self._send(
                        {
                            "key": "PROJ-1",
                            "fields": {
                                "summary": "S",
                                "status": {"name": "To Do"},
                                "description": {
                                    "type": "doc",
                                    "content": [{"type": "paragraph", "content": [{"type": "text", "text": "hello"}]}],
                                },
                            },
                        }
                    )

            def do_POST(self):
                n = int(self.headers["Content-Length"])
                JiraTests.seen.append((self.path, self.headers["Authorization"], json.loads(self.rfile.read(n))))
                self._send({})

        cls.srv = HTTPServer(("127.0.0.1", 0), H)
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()
        os.environ.update(
            JIRA_BASE_URL=f"http://127.0.0.1:{cls.srv.server_port}", JIRA_EMAIL="a@b.c", JIRA_API_TOKEN="tok"
        )

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()
        cls.srv.server_close()
        for k in ("JIRA_BASE_URL", "JIRA_EMAIL", "JIRA_API_TOKEN"):
            os.environ.pop(k, None)

    def setUp(self):
        JiraTests.seen.clear()

    def test_get_flattens_the_description(self):
        self.assertEqual(
            tr.jira_get("PROJ-1"),
            {"key": "PROJ-1", "summary": "S", "status": "To Do", "description": "hello"},
        )

    def test_comment_posts_adf_with_basic_auth(self):
        tr.jira_comment("PROJ-1", "one\n\ntwo")
        path, auth, body = self.seen[0]
        self.assertEqual(path, "/rest/api/3/issue/PROJ-1/comment")
        self.assertEqual(auth, "Basic YUBiLmM6dG9r")
        self.assertEqual([p["content"][0]["text"] for p in body["body"]["content"]], ["one", "two"])

    def test_transition_resolves_the_name_to_an_id(self):
        tr.jira_transition("PROJ-1", "done")
        self.assertEqual(self.seen[0][2], {"transition": {"id": "31"}})

    def test_unknown_transition_lists_the_options(self):
        with self.assertRaisesRegex(tr.GateFailure, r"\['Done'\]"):
            tr.jira_transition("PROJ-1", "Nope")

    def test_http_error_is_a_gate_failure(self):
        with self.assertRaisesRegex(tr.GateFailure, "HTTP 404"):
            tr.jira_get("NOPE-1")

    def test_missing_credentials_fail_before_any_request(self):
        saved = os.environ.pop("JIRA_API_TOKEN")
        self.addCleanup(os.environ.__setitem__, "JIRA_API_TOKEN", saved)
        with self.assertRaisesRegex(tr.GateFailure, "JIRA_API_TOKEN"):
            tr.jira_get("PROJ-1")


if __name__ == "__main__":
    unittest.main()
