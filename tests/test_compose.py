"""KiroCrew folds same-agent, review-free steps into one node; the parts stay the tested source. Stdlib only."""
import importlib.util
import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "interfaces" / "kirocrew"
CORE = json.loads((ROOT / "core" / "pipeline.json").read_text())
spec = importlib.util.spec_from_file_location("build_kirocrew", ROOT / "scripts" / "build_kirocrew.py")
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)
COMPOSE = build.compose_spec()
DERIVED = json.loads((APP / "backend" / "pipeline.json").read_text())


class ComposeTests(unittest.TestCase):
    def test_every_part_runs_inside_its_node_in_the_same_order_as_the_core_pipeline(self):
        core_order = CORE["plan"] + CORE["build"]
        run = DERIVED["plan"] + DERIVED["build"]
        for node, c in COMPOSE.items():
            self.assertIn(node, run)
            for part in c["parts"]:
                self.assertNotIn(part, run, f"{part} is folded into {node}")
            self.assertEqual(sorted(c["parts"], key=core_order.index), c["parts"], "parts keep the core order")
            idx = [core_order.index(p) for p in c["parts"]]
            self.assertEqual(idx, list(range(idx[0], idx[0] + len(idx))), "only consecutive steps fold")

    def test_nothing_else_moves(self):
        fold = {p for c in COMPOSE.values() for p in c["parts"]}
        kept = [s for s in CORE["plan"] + CORE["build"] if s not in fold]
        self.assertEqual([s for s in DERIVED["plan"] + DERIVED["build"] if s not in COMPOSE], kept)

    def test_a_node_is_one_agents_and_never_a_reviewer_or_a_gate(self):
        for node, c in COMPOSE.items():
            self.assertEqual(len({CORE["roles"][p] for p in c["parts"]}), 1, node)
            self.assertEqual(DERIVED["roles"][node], CORE["roles"][c["parts"][0]])
            for p in c["parts"]:
                self.assertNotIn(p, CORE["reviewers"])
                self.assertNotIn(p, CORE.get("gates", {}))
        self.assertTrue(set(DERIVED["reviewers"]) <= set(DERIVED["plan"] + DERIVED["build"] + ["grape-review"]))

    def test_the_wrap_up_keeps_the_definition_of_done_verdict(self):
        self.assertEqual(DERIVED["verdicts"]["wrap-up"], CORE["verdicts"]["dev-done"])
        self.assertNotIn("dev-done", DERIVED["verdicts"])

    def test_a_story_stopped_at_a_folded_step_resumes_at_its_node(self):
        import sys, tempfile
        sys.path.insert(0, str(APP / "backend"))
        import engine
        self.assertEqual(DERIVED["folded"]["grapes"], "specify")
        with tempfile.TemporaryDirectory() as t:
            d = Path(t) / "S-1"
            d.mkdir()
            (d / "pipeline-state.json").write_text('{"state": "paused", "step": "grapes", "reason": ""}')
            self.assertEqual(engine.Pipeline(d, Path(t) / "r", None, type("T", (), {"bd_runner": None}), DERIVED).read()["step"], "specify")

    def test_the_composed_skill_holds_every_part_in_order(self):
        for node, c in COMPOSE.items():
            text = (APP / "skills" / f"team-rocket-{node}" / "SKILL.md").read_text()
            at = [text.index(f"## Part {i} of {len(c['parts'])}: {p}") for i, p in enumerate(c["parts"], 1)]
            self.assertEqual(at, sorted(at))
            for p in c["parts"]:  # the part's own instructions, verbatim
                part = (APP / "skills" / f"team-rocket-{p}" / "SKILL.md").read_text().split("-->", 1)[1].strip()
                self.assertIn(part.splitlines()[-1], text, p)

    def test_the_graph_follows_the_nodes(self):
        g, labels = DERIVED["graph"], DERIVED["graph"]["labels"]
        steps = set(DERIVED["plan"]) | set(DERIVED["build"]) | set(g["extra"])
        self.assertEqual(set(labels), steps)
        self.assertEqual(sorted(s for st in g["stages"] for s in st["steps"]), sorted(steps))
        for k, deps in g["depends_on"].items():
            self.assertIn(k, steps)
            self.assertTrue(set(deps) <= steps, (k, deps))
            self.assertNotIn(k, deps)

    def test_a_group_that_mixes_agents_or_holds_a_review_is_refused(self):
        with self.assertRaises(SystemExit):
            build.derive_pipeline(CORE, {"x": {"label": "x", "description": "x", "parts": ["groom", "challenge"]}})
        with self.assertRaises(SystemExit):
            build.derive_pipeline(CORE, {"x": {"label": "x", "description": "x", "parts": ["reconcile", "design"]}})  # reconcile has a gate


if __name__ == "__main__":
    unittest.main()
