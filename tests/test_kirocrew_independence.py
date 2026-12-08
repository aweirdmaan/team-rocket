"""The KiroCrew reviewers must be a different agent from the authors they review.

Archon pins a different model per role (test_reviewer_independence.py). The KiroCrew agents carry
`model: auto` on purpose (a model id must never be hardcoded), so independence here is by agent
identity: every reviewer step is jessie's, no author step is, and the grape review is a turn the
engine runs as jessie, never one the implementing agent runs on itself. If KiroCrew's agent JSON
ever pins a model, this test also requires jessie's to differ from the authors'. Stdlib only.
"""
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "interfaces" / "kirocrew"
PIPELINE = json.loads((ROOT / "core" / "pipeline.json").read_text())
REVIEWERS = ("challenge", "critique", "amigo-product", "amigo-dev", "amigo-test", "grape-review", "verify", "confirm")


class KiroCrewIndependenceTests(unittest.TestCase):
    def test_the_pipeline_declares_exactly_the_review_steps_as_reviewers(self):
        self.assertEqual(set(PIPELINE["reviewers"]), set(REVIEWERS))

    def test_every_reviewer_step_is_jessies_and_no_other_step_in_the_run_is(self):
        roles = PIPELINE["roles"]
        self.assertEqual({roles[s] for s in REVIEWERS}, {"jessie"})
        run = PIPELINE["plan"] + PIPELINE["build"]
        authors = {roles[s] for s in run if s not in REVIEWERS}
        self.assertNotIn("jessie", authors)
        self.assertEqual(authors, {"meowth", "james"})

    def test_a_pinned_model_would_have_to_differ_between_reviewer_and_authors(self):
        agent = {n: json.loads((APP / "agents" / f"{n}.json").read_text()) for n in ("jessie", "meowth", "james")}
        pinned = {n: a["model"] for n, a in agent.items() if a["model"] != "auto"}
        if pinned:
            self.assertNotIn(pinned.get("jessie"), (pinned.get("meowth"), pinned.get("james")))

    def test_agents_never_hardcode_a_model_id(self):
        for f in (APP / "agents").glob("*.json"):
            self.assertEqual(json.loads(f.read_text())["model"], "auto", f.name)


if __name__ == "__main__":
    unittest.main()
