"""Pins the model-free half of the step evals (evals/checks.py). Needs PyYAML, no model."""
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "evals"))
try:
    import checks
except ImportError:  # PyYAML missing: the eval environment installs it
    checks = None


@unittest.skipIf(checks is None, "PyYAML not installed")
class StepCaseTests(unittest.TestCase):
    def test_every_case_loads_and_names_a_prompt_every_interface_ships(self):
        cases = checks.load_cases()
        self.assertGreaterEqual(len(cases), 8)
        for interface in checks.INTERFACES:
            for case in cases:
                with self.subTest(interface=interface, case=case["description"]):
                    text = checks.step_prompt(interface, case["vars"]["step"])
                    self.assertNotIn("{{", text)  # rendered: no unresolved host token

    def test_a_case_with_an_unknown_check_is_refused(self):
        import tempfile

        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp) / "c.yaml"
            p.write_text("- description: d\n  vars: {step: s, fixture: f}\n  assert: [{type: vibes, value: x}]\n")
            with self.assertRaisesRegex(ValueError, "unknown check"):
                checks.load_cases(p)

    def test_text_checks(self):
        c = [
            {"type": "contains", "value": "FAIL"},
            {"type": "not-icontains", "value": "bd create"},
            {"type": "regex", "value": r"printf 'FAIL"},
            {"type": "llm-rubric", "value": "ignored here"},
        ]
        self.assertEqual(checks.check_text("FAIL printf 'FAIL\\n'", c), [])
        got = checks.check_text("PASS but BD CREATE", c)
        self.assertEqual(len(got), 3)
        self.assertEqual(checks.rubrics(c), ["ignored here"])

    def test_the_judge_must_commit_to_a_grade(self):
        self.assertTrue(checks.parse_grade("reasons\nGRADE: PASS"))
        self.assertFalse(checks.parse_grade("GRADE: PASS\nactually\nGRADE: FAIL"))
        self.assertIsNone(checks.parse_grade("looks fine to me"))
        self.assertIn("CRITERION:\nc1", checks.judge_prompt("out", "c1"))


if __name__ == "__main__":
    unittest.main()
