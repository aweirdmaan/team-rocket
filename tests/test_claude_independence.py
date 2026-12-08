"""The Claude plugin's reviewer must run on a different model from the agents whose work she reviews.

Claude Code agents pin a model in their frontmatter, so independence is checked on the generated agents
(and on the pipeline that says which role runs which step): jessie runs every reviewer step and no
author step, and her model differs from meowth's and james's. Stdlib only.
"""
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AGENTS = ROOT / "interfaces" / "claude" / "agents"
PIPELINE = json.loads((ROOT / "core" / "pipeline.json").read_text())
REVIEWERS = ("challenge", "critique", "amigo-product", "amigo-dev", "amigo-test", "grape-review", "verify", "confirm")


def model_of(name):
    m = re.search(r"(?m)^model:\s*(\S+)\s*$", (AGENTS / f"{name}.md").read_text())
    assert m, f"{name} pins no model"
    return m.group(1)


class ClaudeIndependenceTests(unittest.TestCase):
    def test_every_reviewer_step_is_jessies_and_no_author_step_is(self):
        roles = PIPELINE["roles"]
        self.assertEqual({roles[s] for s in REVIEWERS}, {"jessie"})
        run = PIPELINE["plan"] + PIPELINE["build"]
        self.assertEqual({roles[s] for s in run if s not in REVIEWERS}, {"meowth", "james"})

    def test_the_reviewer_model_differs_from_both_authors(self):
        self.assertNotEqual(model_of("jessie"), model_of("meowth"))
        self.assertNotEqual(model_of("jessie"), model_of("james"))

    def test_every_agent_pins_a_model_alias_not_an_id(self):
        for n in ("jessie", "meowth", "james"):
            self.assertIn(model_of(n), ("opus", "sonnet", "haiku"), n)

    def test_a_reviewer_agent_is_told_to_write_only_under_planning(self):
        self.assertIn("planning/", (AGENTS / "jessie.md").read_text())
        self.assertNotIn("scope check", (AGENTS / "james.md").read_text())

    def test_the_implement_command_runs_the_review_and_the_scope_check_per_grape(self):
        text = (ROOT / "interfaces" / "claude" / "commands" / "implement.md").read_text()
        for needle in ("team-rocket-grape-review", "review_scope.py", "gate grape-review", "GRAPE_REVIEW="):
            self.assertIn(needle, text)


if __name__ == "__main__":
    unittest.main()
