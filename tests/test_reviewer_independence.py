"""The adversarial reviewers must not run on the model that authored what they review.

Plan: challenge and critique use `@reviewer`; every other model-bearing node of the plan workflow is an
author. Build: verify and confirm use `@verifier`; the code is written by implement and fix. Resolution mirrors Archon's: a tier name maps to its default
(Archon's `archon ai tier list`), an `@alias` maps through .archon/config.yaml. Stdlib only.
"""
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TIERS = {"small": "claude/haiku", "medium": "claude/sonnet", "large": "claude/opus"}  # Archon defaults
REVIEWERS = ("challenge", "critique", "amigo-product", "amigo-dev", "amigo-test")
BUILD_REVIEWERS = ("verify", "confirm")
BUILD_AUTHORS = ("implement", "fix")  # handover only transcribes the plan into tasks; it writes no code


def nodes(path):
    out, cur = {}, None
    for line in path.read_text(encoding="utf-8").splitlines():
        m = re.match(r"^  - id:\s*(\S+)", line)
        if m:
            cur = m.group(1)
            out[cur] = None
            continue
        m = re.match(r'^    model:\s*"?([^"\s#]+)"?', line)
        if m and cur:
            out[cur] = m.group(1)
    return out


def aliases(path):
    out, name = {}, None
    for line in path.read_text(encoding="utf-8").splitlines():
        m = re.match(r'^  "(@[\w-]+)":', line)
        if m:
            name = m.group(1)
            out[name] = {}
        m = re.match(r"^    (provider|model):\s*(\S+)", line)
        if m and name:
            out[name][m.group(1)] = m.group(2)
    return {k: f"{v['provider']}/{v['model']}" for k, v in out.items()}


def resolve(spec, table):
    return table.get(spec, spec)


class ReviewerIndependenceTests(unittest.TestCase):
    def test_reviewers_and_authors_resolve_to_different_models_in_every_copy(self):
        for base in (ROOT / "interfaces" / "archon", ROOT / ".archon"):
            table = dict(TIERS, **aliases(base / "config.yaml"))
            plan = nodes(base / "workflows" / "team-rocket-plan.yaml")
            with self.subTest(copy=str(base.relative_to(ROOT))):
                reviewers = {resolve(plan[n], table) for n in REVIEWERS}
                authors = {resolve(m, table) for n, m in plan.items() if m and n not in REVIEWERS}
                self.assertEqual(len(reviewers), 1, f"reviewers disagree: {reviewers}")
                self.assertTrue(authors, "no author nodes found")
                self.assertFalse(reviewers & authors, f"reviewer model {reviewers} is also an author model {authors}")

    def test_code_reviewers_and_code_authors_resolve_to_different_models_in_every_copy(self):
        for base in (ROOT / "interfaces" / "archon", ROOT / ".archon"):
            table = dict(TIERS, **aliases(base / "config.yaml"))
            impl = nodes(base / "workflows" / "team-rocket-implement.yaml")
            with self.subTest(copy=str(base.relative_to(ROOT))):
                reviewers = {resolve(impl[n], table) for n in BUILD_REVIEWERS}
                authors = {resolve(impl[n], table) for n in BUILD_AUTHORS}
                self.assertEqual(len(reviewers), 1, f"verify and confirm disagree: {reviewers}")
                self.assertTrue(all(impl[n] for n in BUILD_AUTHORS), "an author node has no model")
                self.assertFalse(reviewers & authors, f"verifier {reviewers} wrote the code too: {authors}")

    def test_code_reviewers_use_the_alias_not_a_tier(self):
        impl = nodes(ROOT / "interfaces" / "archon" / "workflows" / "team-rocket-implement.yaml")
        for n in BUILD_REVIEWERS:
            self.assertEqual(impl[n], "@verifier")

    def test_reviewers_use_the_alias_not_a_tier(self):
        plan = nodes(ROOT / "interfaces" / "archon" / "workflows" / "team-rocket-plan.yaml")
        for n in REVIEWERS:
            self.assertEqual(plan[n], "@reviewer")


if __name__ == "__main__":
    unittest.main()
