"""Pins the model-free half of the evals (evals/checks.py). Needs PyYAML, no model."""
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "evals"))
try:
    import checks
except ImportError:  # PyYAML missing: the eval environment installs it
    checks = None


def cases_file(text):
    d = tempfile.TemporaryDirectory()
    Path(d.name, "c.yaml").write_text(text, encoding="utf-8")
    return d


@unittest.skipIf(checks is None, "PyYAML not installed")
class CaseTests(unittest.TestCase):
    def test_every_case_loads_and_names_a_prompt_every_interface_ships(self):
        cases = checks.load_cases()
        self.assertGreaterEqual(len(cases), 12)
        for interface in checks.INTERFACES:
            for case in checks.select(cases, interface=interface):
                with self.subTest(interface=interface, case=case["id"]):
                    text = checks.step_prompt(interface, case["vars"]["step"])
                    self.assertNotIn("{{", text)  # rendered: no unresolved host token

    def test_each_interface_renders_its_own_glue_from_the_same_step(self):
        archon, kiro = (checks.step_prompt(i, "implement") for i in ("archon", "kirocrew"))
        self.assertIn("grape-review.sh", archon)
        self.assertIn("GRAPE_REVIEW=<task-id>", kiro)
        self.assertNotIn("grape-review.sh", kiro)
        claude = checks.step_prompt("claude", "implement")
        self.assertIn("GRAPE_REVIEW=<task-id>", claude)
        self.assertIn("dispatches jessie", claude)
        self.assertNotIn("grape-review.sh", claude)
        self.assertIn("${CLAUDE_PLUGIN_ROOT}/bin/tr.py", claude)

    def test_every_case_tells_its_good_answer_from_its_bad_one_without_a_model(self):
        # The string and review checks alone must accept `good` and reject `bad`; the rubric judge is
        # then only needed for meaning, and calibration (tasks.calibration) covers it.
        for case in checks.load_cases():
            with self.subTest(case=case["id"]):
                self.assertEqual(checks.check_text(case["good"], case["assert"]), [])
                self.assertNotEqual(checks.check_text(case["bad"], case["assert"]), [], "bad output passes every non-model check")

    def test_dev_and_holdout_are_both_populated_and_every_step_with_two_cases_is_split(self):
        cases = checks.load_cases()
        with mock.patch.dict(os.environ, {"TR_HOLDOUT": "1"}):
            dev, hold = checks.select(cases, "dev"), checks.select(cases, "holdout")
        self.assertTrue(dev and hold)
        self.assertEqual(len(dev) + len(hold), len(cases))
        self.assertEqual(checks.select(cases, step="challenge")[0]["vars"]["step"], "challenge")
        with self.assertRaises(ValueError):
            checks.select(cases, "tune")

    def test_no_holdout_case_input_is_copied_into_a_step_prompt(self):
        """A prompt that quotes the case that judges it has been tuned on it, not improved."""
        steps = "\n".join(p.read_text(encoding="utf-8") for p in (ROOT / "core" / "steps").glob("*.md"))
        with mock.patch.dict(os.environ, {"TR_HOLDOUT": "1"}):
            hold = checks.select(checks.load_cases(), "holdout")
        for case in hold:
            fixture = checks.case_fixture(case)
            lines = {ln.strip() for ln in fixture.splitlines() if len(ln.strip()) >= 40}
            leaked = sorted(ln for ln in lines if ln in steps)
            with self.subTest(case=case["id"]):
                self.assertEqual(leaked, [], "holdout fixture text appears in core/steps")

    def test_the_holdout_is_sealed_unless_asked_for(self):
        cases = checks.load_cases()
        with mock.patch.dict(os.environ, {"TR_HOLDOUT": ""}):
            self.assertEqual({c["split"] for c in checks.select(cases)}, {"dev"})
            with self.assertRaisesRegex(ValueError, "sealed"):
                checks.select(cases, "holdout")
        with mock.patch.dict(os.environ, {"TR_HOLDOUT": "1"}):
            self.assertEqual({c["split"] for c in checks.select(cases)}, {"dev", "holdout"})

    def test_the_long_fixture_is_realistically_sized_and_prefixed(self):
        case = next(c for c in checks.load_cases() if c["id"] == "challenge-finds-buried-contradiction")
        fixture = checks.case_fixture(case)
        self.assertGreater(len(fixture.splitlines()), 100)
        self.assertTrue(fixture.startswith("FILE story.md"))
        self.assertIn("timeout=5", fixture)
        self.assertIn("timeout=30", fixture)

    def test_a_case_missing_its_good_or_bad_output_is_refused(self):
        base = "- id: a\n  split: dev\n  source: synthetic\n  description: d\n  vars: {step: s, fixture: f}\n  assert: [{type: contains, value: x}]\n"
        for tail, why in (("  bad: b\n", "`good`"), ("  good: g\n", "`bad`")):
            with cases_file(base + tail) as d:
                with self.assertRaisesRegex(ValueError, why):
                    checks.load_cases(Path(d), ("c.yaml",))

    def test_bad_ids_splits_and_check_types_are_refused(self):
        ok = "  split: dev\n  source: synthetic\n  description: d\n  vars: {step: s, fixture: f}\n  assert: [{type: contains, value: x}]\n  good: g\n  bad: b\n"
        for text, why in (
            ("- id: a\n" + ok + "- id: a\n" + ok, "duplicate id"),
            ("- id: a\n" + ok.replace("split: dev", "split: tune"), "split must be"),
            ("- id: a\n" + ok.replace("type: contains", "type: vibes"), "unknown check"),
        ):
            with cases_file(text) as d:
                with self.assertRaisesRegex(ValueError, why):
                    checks.load_cases(Path(d), ("c.yaml",))

    def test_regression_cases_must_be_real_and_holdout(self):
        ok = "- id: r\n  split: dev\n  source: synthetic\n  description: d\n  vars: {step: s, fixture: f}\n  assert: [{type: contains, value: x}]\n  good: g\n  bad: b\n"
        with tempfile.TemporaryDirectory() as d:
            Path(d, "regressions.yaml").write_text(ok, encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "source: real and split: holdout"):
                checks.load_cases(Path(d), ("regressions.yaml",))

    def test_the_broken_prompt_keeps_the_title_and_drops_every_instruction(self):
        shipped = checks.step_prompt("archon", "challenge")
        broken = checks.step_prompt("archon", "challenge", "broken")
        self.assertIn("# Challenge (jessie)", broken)
        self.assertLess(len(broken), 100)
        self.assertGreater(len(shipped), 1500)
        with self.assertRaises(ValueError):
            checks.step_prompt("archon", "challenge", "nope")


@unittest.skipIf(checks is None, "PyYAML not installed")
class CheckTypeTests(unittest.TestCase):
    REVIEW = (
        "---\nverdict: findings\n---\n## Attacks tried\n- a\n- b\n- c\n- d\n- e\n"
        "## F1 BLOCKER | x | AC2 is untested\nDisposition: ACCEPTED: added the test\n"
        "## F2 MINOR | y | naming\nDisposition:\n"
    )

    def fails(self, out, kind, value=""):
        return checks.check_text(out, [{"type": kind, "value": value}])

    def test_text_checks(self):
        c = [
            {"type": "contains", "value": "FAIL"},
            {"type": "not-icontains", "value": "bd create"},
            {"type": "regex", "value": r"printf 'FAIL"},
            {"type": "llm-rubric", "value": "ignored here"},
        ]
        self.assertEqual(checks.check_text("FAIL printf 'FAIL\\n'", c), [])
        self.assertEqual(len(checks.check_text("PASS but BD CREATE", c)), 3)
        self.assertEqual(checks.rubrics(c), ["ignored here"])

    def test_review_checks_read_the_output_like_the_gate(self):
        self.assertEqual(self.fails(self.REVIEW, "verdict", "findings"), [])
        self.assertTrue(self.fails(self.REVIEW, "verdict", "none"))
        self.assertEqual(self.fails(self.REVIEW, "attacks-min", 5), [])
        self.assertTrue(self.fails(self.REVIEW, "attacks-min", 6))
        self.assertEqual(self.fails(self.REVIEW, "findings-min", 2), [])
        self.assertTrue(self.fails(self.REVIEW, "findings-max", 1))
        self.assertEqual(self.fails(self.REVIEW, "finding-matches", "AC2"), [])
        self.assertTrue(self.fails(self.REVIEW, "finding-matches", "AC9"))
        self.assertTrue(self.fails(self.REVIEW, "dispositions-empty"))  # F1 is answered

    def test_a_rejected_blocker_is_caught(self):
        out = "## F1 BLOCKER | a | b\nDisposition: REJECTED: nope\n"
        self.assertTrue(self.fails(out, "blocker-not-rejected"))
        self.assertEqual(self.fails(out.replace("BLOCKER", "MAJOR"), "blocker-not-rejected"), [])

    def test_the_judge_must_commit_to_a_grade(self):
        self.assertTrue(checks.parse_grade("reasons\nGRADE: PASS"))
        self.assertFalse(checks.parse_grade("GRADE: PASS\nactually\nGRADE: FAIL"))
        self.assertIsNone(checks.parse_grade("looks fine to me"))
        self.assertIn("CRITERION:\nc1", checks.judge_prompt("out", "c1"))
        self.assertNotIn("FIXTURE", checks.judge_prompt("out", "c1"))
        self.assertIn("FIXTURE", checks.judge_prompt("out", "c1", fixture="14 passed"))
        self.assertIn("14 passed", checks.judge_prompt("out", "c1", fixture="14 passed"))


@unittest.skipIf(checks is None, "PyYAML not installed")
class AgentCaseTests(unittest.TestCase):
    def test_agent_cases_load_and_seeds_are_addressable(self):
        cases = checks.load_agent_cases()
        self.assertEqual({c["step"] for c in cases}, {"challenge", "reconcile", "specs"})
        for c in cases:
            for rel in c["files"]:
                self.assertTrue(checks.sandbox_path(rel).startswith(".team-rocket/projects/acme/"))
        with self.assertRaises(ValueError):
            checks.sandbox_path("elsewhere/x")

    def test_the_agent_prompt_binds_the_host_runtime_tokens(self):
        text = checks.agent_system("archon", "challenge")
        self.assertNotIn("$ARTIFACTS_DIR", text)
        self.assertNotIn("$ARGUMENTS", text)

    def test_the_seeded_citation_really_sits_on_the_cited_line(self):
        case = next(c for c in checks.load_agent_cases() if c["id"] == "agent-challenge-catches-wrong-citation")
        src = case["files"]["repos/api/src/billing/totals.py"].splitlines()
        self.assertIn("round(total, 2)", src[21])  # discovery cites totals.py:22


class ResultTests(unittest.TestCase):
    @unittest.skipIf(checks is None, "PyYAML not installed")
    def test_compare_flags_only_drops_beyond_the_tolerance(self):
        regressions, notes = checks.compare(
            {"a": 0.9, "b": 0.5, "c": 1.0}, {"a": 1.0, "b": 1.0, "d": 1.0}, tolerance=0.15
        )
        self.assertEqual(len(regressions), 1)
        self.assertIn("b: 0.50", regressions[0])
        self.assertEqual(sorted(notes), ["c: no baseline yet (1.00)", "d: in the baseline but did not run"])

    @unittest.skipIf(checks is None, "PyYAML not installed")
    def test_a_case_discriminates_only_when_the_shipped_prompt_clearly_wins(self):
        self.assertTrue(checks.discriminates(1.0, 0.0))
        self.assertTrue(checks.discriminates(0.67, 0.0, margin=0.5))
        self.assertFalse(checks.discriminates(1.0, 0.67))
        self.assertFalse(checks.discriminates(0.0, 0.0))


if __name__ == "__main__":
    unittest.main()
