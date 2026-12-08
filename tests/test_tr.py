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


def fake_bd(tasks, ready, approved=()):
    def run(args):
        if args[0] == "comments":
            base = [{"text": "RED: pytest -> 2 failed"}, {"text": "GREEN: pytest -> 2 passed"}]
            return json.dumps(base + ([{"text": "APPROVED"}] if args[1] in approved else []))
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
        for kind in tr.PLAN_REVIEWS:
            self.review(kind)
        self.write(
            "specs/spec.md",
            "---\nkind: spec\nstory: PROJ-1\nstatus: final\n---\n\n"
            "| # | Kind | Behaviour | Covers | Pinned by test |\n|---|---|---|---|---|\n"
            "| S1 | example | The export shall be CSV, one row per invoice | AC1 | test_csv: header `id,total`, then one row per invoice |\n"
            "| S2 | boundary | When 10001 rows are exported, the export shall be refused | AC2 | test_refuse: 10001 rows raises ValueError, no output |\n",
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

    def test_text_after_an_empty_disposition_is_not_a_disposition(self):
        text = "## F1 MINOR | a | b\nFailure: x\nDisposition:\n```\n\nThat is the review.\n"
        self.assertEqual(tr.parse_findings(text)[0]["disposition"], "")
        wrapped = "## F1 MINOR | a | b\nDisposition:\nACCEPTED: changed the limit\nin two places\n"
        self.assertEqual(tr.parse_findings(wrapped)[0]["disposition"], "ACCEPTED: changed the limit in two places")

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


class StatusMachineTests(StoryCase):
    def setUp(self):
        super().setUp()
        self.valid_plan()

    def status(self):
        return tr.story_meta(self.d)["status"]

    def test_approved_is_only_reachable_through_approve(self):
        with self.assertRaisesRegex(tr.GateFailure, "only by `tr approve`"):
            tr.transition(self.d, "approved")
        tr.approve(self.d, "amaan")
        self.assertEqual(self.status(), "approved")

    def test_an_illegal_jump_is_refused_and_names_the_legal_moves(self):
        with self.assertRaisesRegex(tr.GateFailure, "planning -> done"):
            tr.transition(self.d, "done")
        with self.assertRaisesRegex(tr.GateFailure, "status must be one of"):
            tr.transition(self.d, "shipped")

    def test_building_needs_an_intact_approval(self):
        tr.approve(self.d, "amaan")
        tr.transition(self.d, "building")
        self.assertEqual(self.status(), "building")
        tr.transition(self.d, "building")  # idempotent: a re-run of implement is fine

    def test_done_needs_the_dev_done_gate_and_building_first(self):
        tr.approve(self.d, "amaan")
        tr.transition(self.d, "building")
        with self.assertRaisesRegex(tr.GateFailure, "not closed|owed|open"):
            tr.transition(self.d, "done", fake_bd([task("g-1", "open")], {"g-1"}))
        tr.transition(self.d, "done", fake_bd([task("g-1", "closed")], set()))
        self.assertEqual(self.status(), "done")

    def test_a_plan_edited_after_approval_drops_the_story_back_to_planning(self):
        tr.approve(self.d, "amaan")
        spec = self.d / "specs" / "spec.md"
        spec.write_text(spec.read_text() + "| S3 | late | AC1 | t |\n", encoding="utf-8")
        with self.assertRaisesRegex(tr.GateFailure, "status reset to planning"):
            tr.gate_approval(self.d)
        self.assertEqual(self.status(), "planning")
        with self.assertRaisesRegex(tr.GateFailure, "planning -> building|changed|awaiting"):
            tr.transition(self.d, "building")

    def test_the_cli_routes_status_through_the_machine(self):
        self.assertEqual(tr.run(["--root", str(self.root), "--project", "acme", "set", "PROJ-1", "status", "done"]), 1)
        self.assertEqual(self.status(), "planning")


class MigrationTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.old = Path(self.tmp.name) / "old"
        self.root = Path(self.tmp.name) / "new"
        a = self.old / "ABC-1"
        a.mkdir(parents=True)
        (a / "story.md").write_text(
            "# ABC-1 Login page\n\n- Beads epic: bd-77\n- External id: ABC-1\n\n## WHY\n\nbecause\n", encoding="utf-8"
        )
        (a / "questions.md").write_text("## Q1 why?\n> Answer: because\n", encoding="utf-8")
        (a / "grapes.md").write_text("## G1 t\n- do it\n", encoding="utf-8")
        (a / "approval.md").write_text("APPROVED\ngrapes-sha256: x\n", encoding="utf-8")
        (self.old / "ABC-2").mkdir()
        (self.old / "ABC-2" / "story.md").write_text("# ABC-2 Two\n", encoding="utf-8")

    def test_a_v2_story_keeps_its_epic_questions_and_grapes_in_the_new_layout(self):
        notes = tr.migrate_legacy(self.old, self.root, "acme")
        d = self.root / "acme" / "work-items" / "ABC-1"
        meta = tr.story_meta(d)
        self.assertEqual((meta["beads_epic"], meta["external_id"], meta["status"], meta["title"]), ("bd-77", "ABC-1", "planning", "Login page"))
        self.assertEqual(tr.story_epic(d), "bd-77")
        self.assertIn("because", (d / "story.md").read_text(encoding="utf-8"))
        self.assertEqual(tr.unanswered(d), [])
        self.assertIn("## G1 t", (d / "planning" / "grapes.md").read_text(encoding="utf-8"))
        self.assertEqual(tr.lint_item(d), [])
        self.assertTrue(any("approval.md dropped" in n for n in notes))

    def test_the_old_approval_is_not_carried_so_the_story_must_be_reapproved(self):
        tr.migrate_legacy(self.old, self.root, "acme")
        d = self.root / "acme" / "work-items" / "ABC-1"
        self.assertFalse((d / "planning" / "approval.md").exists())
        with self.assertRaises(tr.GateFailure):
            tr.gate_approval(d)

    def test_a_rerun_skips_what_is_already_there_and_a_dry_run_writes_nothing(self):
        dry = tr.migrate_legacy(self.old, self.root, "acme", run=False)
        self.assertTrue(all("would migrate" in n for n in dry))
        self.assertFalse(self.root.exists())
        tr.migrate_legacy(self.old, self.root, "acme")
        again = tr.migrate_legacy(self.old, self.root, "acme")
        self.assertTrue(all("SKIPPED" in n for n in again))

    def test_a_directory_with_no_stories_says_so(self):
        empty = Path(self.tmp.name) / "empty"
        empty.mkdir()
        self.assertIn("no v2 stories", tr.migrate_legacy(empty, self.root, "acme")[0])


class CitationTests(StoryCase):
    def review_citing(self, where, evidence):
        self.review(
            "critique",
            "findings",
            "## Attacks tried\n\n- a\n\n"
            f"## F1 MAJOR | {where} | the limit is off by one\n"
            f"Failure: a 10001-row export passes\nChange: use >\nEvidence: {evidence}\n"
            "Disposition: ACCEPTED: changed the limit to refuse 10001 rows\n",
        )

    def test_a_citation_of_a_file_that_does_not_exist_is_refused(self):
        self.review_citing("specs/spec.md#S2", "planning/nowhere.md:12")
        with self.assertRaisesRegex(tr.GateFailure, r"cites planning/nowhere\.md, which does not exist"):
            tr.gate_review(self.d, "critique")

    def test_citations_of_files_in_the_work_item_pass(self):
        self.write("planning/discovery.md", "---\nkind: discovery\nstory: PROJ-1\nstatus: final\n---\nx\n")
        self.review_citing("planning/discovery.md#Findings", "specs/spec.md:3")
        self.write("specs/spec.md", "---\nkind: spec\nstory: PROJ-1\nstatus: final\n---\nx\n")
        tr.gate_review(self.d, "critique")

    def test_repo_paths_are_checked_once_a_repo_is_checked_out(self):
        self.review_citing("src/billing/totals.py:40", "src/billing/totals.py:40")
        tr.gate_review(self.d, "critique")  # nothing under repos/: a repo path cannot be checked yet
        repo = self.d.parent.parent / "repos" / "api"
        (repo / "src" / "billing").mkdir(parents=True)
        with self.assertRaisesRegex(tr.GateFailure, "cites src/billing/totals.py"):
            tr.gate_review(self.d, "critique")
        (repo / "src" / "billing" / "totals.py").write_text("x = 1\n", encoding="utf-8")
        with self.assertRaisesRegex(tr.GateFailure, r"src/billing/totals.py:40, but the file has 1 lines"):
            tr.gate_review(self.d, "critique")
        (repo / "src" / "billing" / "totals.py").write_text("x = 1\n" * 50, encoding="utf-8")
        tr.gate_review(self.d, "critique")

    def test_urls_and_version_numbers_are_not_paths(self):
        self.assertEqual(tr.cited_paths("see https://docs.example.com/a/b.html and v1.2/x and e.g. foo"), [])
        self.assertEqual(tr.cited_paths("src/a.py:10-20 and ./web/b.ts#x"), ["src/a.py", "./web/b.ts"])


class ReaderToleranceTests(unittest.TestCase):
    """Real wiki exports: colons and hashes in values, block scalars, nested maps, quoted lists."""

    def meta(self, front):
        return tr.parse_frontmatter("---\n" + front + "---\nbody")[0]

    def test_colons_hashes_and_urls_survive_in_unquoted_values(self):
        m = self.meta("title: Auth: how login works\nsource: https://a.b/c?x=1#frag\nnote: fine # trailing comment\n")
        self.assertEqual((m["title"], m["source"], m["note"]), ("Auth: how login works", "https://a.b/c?x=1#frag", "fine"))

    def test_folded_and_literal_block_scalars(self):
        m = self.meta("summary: >\n  long text\n  continues\nraw: |\n  line1\n  line2\nafter: x\n")
        self.assertEqual((m["summary"], m["raw"], m["after"]), ("long text continues", "line1\nline2", "x"))

    def test_a_nested_map_is_kept_as_text_instead_of_failing_the_page(self):
        m = self.meta("title: A\nspace:\n  key: ENG\n  name: Eng\nafter: 1\n")
        self.assertEqual((m["space"], m["after"]), ("key: ENG\nname: Eng", "1"))

    def test_quoted_list_items_may_hold_commas_and_escapes(self):
        m = self.meta("tags: [\"a, b\", c]\nsummary: 'it''s fine'\n")
        self.assertEqual((m["tags"], m["summary"]), (["a, b", "c"], "it's fine"))

    def test_crlf_and_a_byte_order_mark_are_accepted(self):
        meta, body = tr.parse_frontmatter("\ufeff---\r\ntitle: A\r\n---\r\nbody")
        self.assertEqual((meta["title"], body), ("A", "body"))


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
        tr.gate_dev_done(self.d, "e", fake_bd([task("a", "closed"), task("R1", "closed", ["review"])], [], approved=["R1"]))

    def test_a_review_subtask_closed_without_the_humans_approval_is_refused(self):
        with self.assertRaisesRegex(tr.GateFailure, "closed without an APPROVED comment: R1"):
            tr.gate_dev_done(self.d, "e", fake_bd([task("a", "closed"), task("R1", "closed", ["review"])], []))


def git(repo, *args):
    import subprocess

    return subprocess.run(
        ["git", "-C", str(repo), "-c", "user.email=t@t", "-c", "user.name=t", *args],
        check=True, capture_output=True, text=True,
    ).stdout.strip()


class VerifyReviewTests(StoryCase):
    """planning/verify.md: jessie's findings on the diff, james's dispositions, jessie's confirmations."""

    def repo(self, files=None):
        repo = self.d.parent.parent / "repos" / "api"
        repo.mkdir(parents=True)
        git(repo, "init", "-q", "-b", "main")
        (repo / "src").mkdir()
        (repo / "src" / "export.py").write_text("x = 1\n" * 60, encoding="utf-8")
        git(repo, "add", "-A")
        git(repo, "commit", "-q", "-m", "init")
        return repo

    def finding(self, disposition="", confirmation="", evidence="src/export.py:12"):
        return (
            "## Attacks tried\n\n- a\n\n"
            "## F1 MAJOR | src/export.py:12 | the limit is off by one\n"
            f"Failure: 10001 rows export\nChange: use >\nEvidence: {evidence}\n"
            f"Disposition: {disposition}\n" + (f"Confirmation: {confirmation}\n" if confirmation else "")
        )

    def gate(self):
        tr.gate_review(self.d, "verify")

    def test_verify_is_a_review_kind_but_not_part_of_the_plan_gate(self):
        self.assertIn("verify", tr.REVIEWS)
        self.assertNotIn("verify", tr.PLAN_REVIEWS)
        self.valid_plan()
        tr.gate_plan(self.d)  # no planning/verify.md, and the plan gate does not ask for one

    def test_an_unanswered_finding_fails(self):
        self.review("verify", "findings", self.finding())
        with self.assertRaisesRegex(tr.GateFailure, "verify F1 .* has no Disposition"):
            self.gate()

    def test_a_fix_must_name_a_commit_that_exists(self):
        repo = self.repo()
        self.review("verify", "findings", self.finding("ACCEPTED: fixed the limit comparison", "HOLDS: re-ran test_limit, 10001 rows now refused"))
        with self.assertRaisesRegex(tr.GateFailure, "ACCEPTED without the fixing commit"):
            self.gate()
        self.review("verify", "findings", self.finding("ACCEPTED: fixed in deadbee1 (limit now >)", "HOLDS: re-ran test_limit, 10001 rows now refused"))
        with self.assertRaisesRegex(tr.GateFailure, "deadbee1, which is in no repos/ checkout"):
            self.gate()
        sha = git(repo, "rev-parse", "--short", "HEAD")
        self.review("verify", "findings", self.finding(f"ACCEPTED: fixed in {sha} (limit now >)", "HOLDS: re-ran test_limit, 10001 rows now refused"))
        self.gate()

    def test_a_fix_in_a_file_the_repo_does_not_track_may_say_so_instead_of_a_sha(self):
        self.repo()
        ok = "HOLDS: re-ran check-doc.py, the weight mutant fails"
        self.review("verify", "findings", self.finding("ACCEPTED: fixed outside the repo: runs/story-1/check-doc.py (reads the weights)", ok))
        self.gate()
        self.review("verify", "findings", self.finding("ACCEPTED: fixed it, outside the repo", ok))  # no path named
        with self.assertRaisesRegex(tr.GateFailure, "ACCEPTED without the fixing commit"):
            self.gate()

    def test_the_author_cannot_confirm_their_own_fix(self):
        repo = self.repo()
        sha = git(repo, "rev-parse", "--short", "HEAD")
        self.review("verify", "findings", self.finding(f"ACCEPTED: fixed in {sha} (limit now >)"))
        with self.assertRaisesRegex(tr.GateFailure, "no Confirmation: the reviewer has not re-checked the fix"):
            self.gate()

    def test_a_reopened_finding_blocks_even_with_a_commit(self):
        repo = self.repo()
        sha = git(repo, "rev-parse", "--short", "HEAD")
        self.review("verify", "findings", self.finding(f"ACCEPTED: fixed in {sha} (limit now >)", "REOPEN: test_limit still fails at 10001"))
        with self.assertRaisesRegex(tr.GateFailure, "reopened by the reviewer: test_limit still fails"):
            self.gate()

    def test_a_rejection_needs_the_reviewer_to_concede(self):
        self.review("verify", "findings", self.finding("REJECTED: the cap is documented as inclusive in docs/rounding.md", "HOLDS: yes it holds up fine"))
        with self.assertRaisesRegex(tr.GateFailure, "Confirmation must be CONCEDED"):
            self.gate()
        self.review("verify", "findings", self.finding("REJECTED: the cap is documented as inclusive in docs/rounding.md", "CONCEDED: read docs/rounding.md, the cap is inclusive"))
        self.gate()

    def test_a_citation_past_the_end_of_the_file_is_refused(self):
        self.repo()
        self.review("verify", "findings", self.finding("REJECTED: the cap is documented as inclusive in docs/rounding.md", "CONCEDED: read it, cap is inclusive in the doc", evidence="src/export.py:400"))
        with self.assertRaisesRegex(tr.GateFailure, r"src/export.py:400, but the file has 60 lines"):
            self.gate()

    def test_an_empty_verification_must_show_the_attacks_it_ran(self):
        self.review("verify", "none", "## Attacks tried\n\n- one\n")
        with self.assertRaisesRegex(tr.GateFailure, "at least 5 bullets"):
            self.gate()
        self.review("verify", "none")
        self.gate()


class BuildGateTests(StoryCase):
    def setUp(self):
        super().setUp()
        self.story_md()
        self.repo = self.d.parent.parent / "repos" / "api"
        self.repo.mkdir(parents=True)
        git(self.repo, "init", "-q", "-b", "main")
        (self.repo / "a.txt").write_text("a\n", encoding="utf-8")
        git(self.repo, "add", "-A")
        git(self.repo, "commit", "-q", "-m", "base")
        git(self.repo, "checkout", "-q", "-b", "work")

    def reviewed(self, *ids):
        for i in ids:
            self.review(f"grape-{i}", "none")

    def commit(self, message, lines=3, name="f.txt"):
        (self.repo / name).write_text("line\n" * lines, encoding="utf-8")
        git(self.repo, "add", "-A")
        git(self.repo, "commit", "-q", "-m", message)

    def closed(self, id, reason="added the writer, test_csv green (3 passed)", labels=()):
        return dict(task(id, "closed", labels), close_reason=reason)

    def gate(self, tasks, reviewed=True):
        if reviewed:
            self.reviewed(*[t["id"] for t in tasks if "review" not in t.get("labels", [])])
        tr.gate_build(self.d, "e", self.repo, "main", fake_bd(tasks, []))

    def test_passes_when_every_task_is_closed_with_evidence_and_traced_to_a_commit(self):
        self.commit("PROJ-1 write csv\n\nTask: kiro-1")
        self.gate([self.closed("kiro-1")])

    def test_a_loop_that_ended_early_fails_whatever_the_agent_said(self):
        self.commit("PROJ-1 write csv\n\nTask: kiro-1")
        with self.assertRaisesRegex(tr.GateFailure, r"not finished \(CONTINUE\)"):
            tr.gate_build(self.d, "e", self.repo, "main", fake_bd([task("kiro-1", "closed"), task("kiro-2", "open")], ["kiro-2"]))
        with self.assertRaisesRegex(tr.GateFailure, r"not finished \(PARKED\)"):
            tr.gate_build(self.d, "e", self.repo, "main", fake_bd([task("kiro-1", "blocked")], []))

    def test_a_task_closed_without_evidence_fails(self):
        self.commit("PROJ-1 write csv\n\nTask: kiro-1")
        with self.assertRaisesRegex(tr.GateFailure, "kiro-1 was closed without evidence"):
            self.gate([self.closed("kiro-1", reason="done")])

    def test_a_closed_grape_nobody_reviewed_fails(self):
        self.commit("PROJ-1 write csv\n\nTask: kiro-1")
        with self.assertRaisesRegex(tr.GateFailure, "kiro-1: planning/grape-kiro-1.md is missing"):
            self.gate([self.closed("kiro-1")], reviewed=False)

    def test_closed_tasks_and_no_commits_fails(self):
        with self.assertRaisesRegex(tr.GateFailure, "no commits on this branch"):
            self.gate([self.closed("kiro-1")])

    def test_a_commit_without_the_story_id_fails(self):
        self.commit("write csv\n\nTask: kiro-1")
        with self.assertRaisesRegex(tr.GateFailure, "does not carry the story id PROJ-1"):
            self.gate([self.closed("kiro-1")])

    def test_an_oversized_commit_fails_but_a_lockfile_does_not_count(self):
        self.commit("PROJ-1 big\n\nTask: kiro-1", lines=301)
        with self.assertRaisesRegex(tr.GateFailure, "changes 301 lines .*split it"):
            self.gate([self.closed("kiro-1")])
        git(self.repo, "reset", "-q", "--hard", "main")
        self.commit("PROJ-1 lock\n\nTask: kiro-1", lines=400, name="package-lock.json")
        self.gate([self.closed("kiro-1")])

    def test_tracker_state_does_not_count_toward_the_commit_size(self):
        (self.repo / ".beads").mkdir()
        (self.repo / ".beads" / "issues.jsonl").write_text("{}\n" * 500, encoding="utf-8")
        self.commit("PROJ-1 write csv\n\nTask: kiro-1")
        self.gate([self.closed("kiro-1")])

    def test_a_grape_no_commit_traces_to_fails_but_a_reply_only_review_is_exempt(self):
        self.commit("PROJ-1 write csv\n\nTask: kiro-1")
        with self.assertRaisesRegex(tr.GateFailure, "no commit carries task id kiro-2"):
            self.gate([self.closed("kiro-1"), self.closed("kiro-2")])
        self.gate([self.closed("kiro-1"), self.closed("kiro-3", labels=["review"])])


class AmigosAndGrapeReviewTests(StoryCase):
    def test_the_plan_gate_needs_all_three_amigos(self):
        self.valid_plan()
        tr.gate_plan(self.d)
        (self.d / "planning" / "amigo-test.md").unlink()
        with self.assertRaisesRegex(tr.GateFailure, "amigo-test.md is missing"):
            tr.gate_plan(self.d)

    def test_an_amigo_finding_needs_its_disposition_like_any_review(self):
        self.valid_plan()
        self.review("amigo-dev", "findings", "## Attacks tried\n\n- a\n\n## F1 MAJOR | planning/grapes.md#G1 | G1 needs a schema change no grape makes\nFailure: x\nChange: y\nEvidence: planning/grapes.md\nDisposition:\n")
        with self.assertRaisesRegex(tr.GateFailure, "amigo-dev F1 .* has no Disposition"):
            tr.gate_plan(self.d)

    def test_a_grape_review_is_per_task_and_confirmed_by_the_reviewer(self):
        self.write("grape-kiro-1.4.md", "---\nkind: grape-review\nstory: PROJ-1\nstatus: final\nverdict: findings\n---\n\n## Attacks tried\n\n- a\n\n"
                   "## F1 MAJOR | planning/grapes.md#G1 | the limit is off by one\nFailure: 10001 passes\nChange: use >\nEvidence: planning/grapes.md\n"
                   "Disposition: ACCEPTED: fixed in abcdef1 (limit now >)\n")
        with self.assertRaisesRegex(tr.GateFailure, "grape-kiro-1.4 F1 has no Confirmation"):
            tr.gate_grape_review(self.d, "kiro-1.4")
        with self.assertRaisesRegex(tr.GateFailure, "missing"):
            tr.gate_grape_review(self.d, "kiro-1.5")

    def test_a_closed_grape_without_a_review_fails_the_build_gate(self):
        with self.assertRaises(tr.GateFailure):
            tr.gate_grape_review(self.d, "kiro-9")
        with self.assertRaisesRegex(tr.GateFailure, "invalid task id"):
            tr.gate_grape_review(self.d, "../x")


class SpecQualityTests(StoryCase):
    HEAD = "---\nkind: spec\nstory: PROJ-1\nstatus: final\n---\n\n| # | Kind | Behaviour | Covers | Pinned by test |\n|---|---|---|---|---|\n"

    def spec(self, *rows, acs=("AC1: exports are CSV",)):
        self.story_md(acs=acs)
        self.write("specs/spec.md", self.HEAD + "\n".join(rows) + "\n")
        return tr.spec_quality_problems(self.d)

    GOOD = "| S1 | example | The export shall be CSV | AC1 | test_csv: header `id,total`, one row per invoice |"

    def test_a_well_formed_row_passes(self):
        self.assertEqual(self.spec(self.GOOD), [])

    def test_given_when_then_and_ears_are_both_accepted(self):
        self.assertEqual(self.spec("| S1 | example | Given 2 invoices When exported Then 3 lines | AC1 | test_csv: 3 lines |"), [])
        self.assertEqual(self.spec("| S1 | failure | When the input is empty, the export shall return the header only | AC1 | test_empty: `id,total\\n` |"), [])

    def test_prose_that_is_not_a_testable_sentence_fails(self):
        problems = self.spec("| S1 | example | csv out | AC1 | test_csv: header id,total |")
        self.assertTrue(any("EARS" in p for p in problems), problems)

    def test_vague_words_and_weak_assertions_fail(self):
        problems = self.spec("| S1 | example | The export shall be fast and robust | AC1 | test_csv: output is not null |")
        text = "; ".join(problems)
        self.assertIn("`fast` is not testable", text)
        self.assertIn("passes on a wrong result", text)

    def test_a_test_with_no_values_fails(self):
        problems = self.spec("| S1 | example | The export shall be CSV | AC1 | test_csv |")
        self.assertTrue(any("<test name>: <exact values asserted>" in p for p in problems), problems)

    def test_an_unknown_or_missing_kind_fails(self):
        self.assertTrue(any("`Kind`" in p for p in self.spec("| S1 | happy | The export shall be CSV | AC1 | test_csv: header id,total |")))

    def test_an_invariant_needs_a_property_test(self):
        row = "| S1 | invariant | The total shall equal the sum of its lines | AC1 | %s |"
        self.assertTrue(any("property test" in p for p in self.spec(row % "test_sum: 1+2 == 3")))
        self.assertEqual(self.spec(row % "test_sum: property: for any lines, total == sum(lines)"), [])

    def test_an_acceptance_criterion_with_a_limit_needs_a_boundary_row(self):
        acs = ("AC1: an export of more than 10,000 invoices is refused",)
        example = "| S1 | example | When 20000 rows are exported, the export shall be refused | AC1 | test_refuse: 20000 raises ValueError |"
        boundary = "| S2 | boundary | When 10001 rows are exported, the export shall be refused | AC1 | test_over: 10001 raises ValueError |"
        self.assertTrue(any("AC1 states a limit" in p for p in self.spec(example, acs=acs)))
        self.assertEqual(self.spec(example, boundary, acs=acs), [])


class ClarificationMarkerTests(StoryCase):
    def test_a_needs_clarification_marker_blocks_the_plan_gate(self):
        self.valid_plan()
        tr.gate_plan(self.d)
        self.write("design.md", "---\nkind: design\nstory: PROJ-1\nstatus: final\n---\nThe limit is [NEEDS CLARIFICATION: 10,000 rows or 10,000 invoices?]\n")
        with self.assertRaisesRegex(tr.GateFailure, r"design.md still has a \[NEEDS CLARIFICATION\] marker"):
            tr.gate_plan(self.d)


class BuildEvidenceTests(BuildGateTests):
    def test_a_grape_without_red_and_green_evidence_fails(self):
        self.commit("PROJ-1 write csv\n\nTask: kiro-1")
        self.reviewed("kiro-1")

        def run(args):
            return json.dumps([{"text": "GREEN: pytest -> 2 passed"}]) if args[0] == "comments" else fake_bd([self.closed("kiro-1")], [])(args)

        with self.assertRaisesRegex(tr.GateFailure, "kiro-1 has no `RED: <command> -> <result>` comment"):
            tr.gate_build(self.d, "e", self.repo, "main", run)

    def test_a_pinned_test_that_is_in_no_file_fails(self):
        self.write("specs/spec.md", SpecQualityTests.HEAD + SpecQualityTests.GOOD + "\n")
        self.commit("PROJ-1 write csv\n\nTask: kiro-1", name="test_other.py")
        with self.assertRaisesRegex(tr.GateFailure, "spec S1 names test test_csv, which is in no tracked file"):
            self.gate([self.closed("kiro-1")])
        (self.repo / "test_export.py").write_text("def test_csv():\n    pass\n", encoding="utf-8")
        git(self.repo, "add", "-A")
        git(self.repo, "commit", "-q", "-m", "PROJ-1 add test\n\nTask: kiro-1")
        self.gate([self.closed("kiro-1")])


class HandoverGateTests(StoryCase):
    GRAPES = "---\nkind: grapes\nstory: PROJ-1\nstatus: final\n---\n\n## G1 writer\n- Spec: S1\n## G2 limit\n- Spec: S2\n## G3 docs\n- Spec: S2\n- Depends: none\n"

    def tasks(self, *titles, edges=None):
        edges = edges or {}
        return [
            dict(task(f"t{i}", "open"), title=t, dependencies=[{"depends_on_id": d, "type": "blocks"} for d in edges.get(f"t{i}", [])])
            for i, t in enumerate(titles, 1)
        ]

    def check(self, tasks):
        self.write("grapes.md", self.GRAPES)
        tr.gate_handover(self.d, "e", fake_bd(tasks, []))

    def test_one_task_per_grape_with_the_order_as_an_edge_passes(self):
        self.check(self.tasks("G1: writer", "G2: limit", "G3: docs", edges={"t2": ["t1"]}))

    def test_a_missing_grape_fails(self):
        with self.assertRaisesRegex(tr.GateFailure, "G2 has no beads task"):
            self.check(self.tasks("G1: writer", "G3: docs"))

    def test_a_rerun_that_duplicated_a_task_fails(self):
        with self.assertRaisesRegex(tr.GateFailure, "G1 has 2 beads tasks"):
            self.check(self.tasks("G1: writer", "G1: writer", "G2: limit", "G3: docs", edges={"t3": ["t1"]}))

    def test_order_that_lives_only_in_prose_fails(self):
        with self.assertRaisesRegex(tr.GateFailure, "G2 depends on no earlier grape in beads"):
            self.check(self.tasks("G1: writer", "G2: limit", "G3: docs"))

    def test_a_task_left_over_from_an_earlier_plan_fails(self):
        with self.assertRaisesRegex(tr.GateFailure, "stale task"):
            self.check(self.tasks("G1: writer", "G2: unrelated console tool", "G3: docs", edges={"t2": ["t1"]}))

    def test_a_task_title_that_extends_the_grape_title_passes(self):
        self.check(self.tasks("G1: writer (csv)", "G2: limit", "G3: docs", edges={"t2": ["t1"]}))

    def test_a_task_that_is_not_a_grape_fails(self):
        with self.assertRaisesRegex(tr.GateFailure, "not titled `G<n>"):
            self.check(self.tasks("write the csv", "G2: limit", "G3: docs", edges={"t2": ["t1"]}))


class ApprovalRecordLintTests(StoryCase):
    def test_the_approval_record_is_not_linted_for_frontmatter(self):
        self.write("approval.md", "APPROVED\ngrapes-sha256: x\nspecs-sha256: y\nby: owner\nat: 2026-01-01T00:00:00Z\n")
        self.assertFalse([p for p in tr.lint_item(self.d) if "approval.md" in p], tr.lint_item(self.d))


class ReplanTests(StoryCase):
    def grapes(self, *heads):
        body = "\n".join(f"## {h}\n- Spec: S1" for h in heads)
        self.write("grapes.md", "---\nkind: grapes\nstory: PROJ-1\nstatus: final\n---\n\n" + body + "\n")

    def test_archiving_keeps_the_plan_and_never_nests_the_history(self):
        self.grapes("G1 writer")
        first = tr.archive_plan(self.d, "20260101T000000Z")
        second = tr.archive_plan(self.d, "20260102T000000Z")
        self.assertTrue((first / "planning" / "grapes.md").is_file())
        self.assertFalse((second / "planning" / "history").exists())
        self.assertEqual(tr.latest_archived_plan(self.d), second)

    def test_a_story_that_was_never_replanned_has_no_changes(self):
        self.grapes("G1 writer")
        self.assertEqual(tr.plan_changes(self.d), [])

    def test_changes_name_the_grapes_added_dropped_and_reworded(self):
        self.grapes("G1 writer", "G2 console section", "G3 docs")
        tr.archive_plan(self.d, "20260101T000000Z")
        self.grapes("G1 writer", "G2 deepeval section", "G4 audit")
        changes = tr.plan_changes(self.d)
        self.assertIn("G4 added: audit", changes)
        self.assertIn("G3 dropped: docs", changes)
        self.assertTrue(any(c.startswith("G2 reworded") for c in changes), changes)


class CitesGateTests(unittest.TestCase):
    def test_a_pr_body_naming_a_file_that_is_not_there_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            (repo / "src").mkdir()
            (repo / "src" / "a.py").write_text("x\n" * 5, encoding="utf-8")
            body = repo / "pr.md"
            body.write_text("changes src/a.py:3 and src/ghost.py", encoding="utf-8")
            with self.assertRaisesRegex(tr.GateFailure, "names src/ghost.py"):
                tr.gate_cites(body, repo)
            body.write_text("changes src/a.py:3-9", encoding="utf-8")
            with self.assertRaisesRegex(tr.GateFailure, "past the end of the file"):
                tr.gate_cites(body, repo)
            body.write_text("changes src/a.py:3-5", encoding="utf-8")
            tr.gate_cites(body, repo)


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
