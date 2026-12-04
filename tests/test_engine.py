import asyncio
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "interfaces" / "kirocrew" / "backend"


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


tr = load("tr", ROOT / "core" / "tr" / "tr.py")
engine = load("engine", BACKEND / "engine.py")
PIPELINE = json.loads((ROOT / "core" / "pipeline.json").read_text())


class Harness(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.dir = tr.init_story(self.root / "stories", "S-1", "t")
        self.run_dir = self.root / "runs" / "S-1"
        self.calls = []  # (agent, step)
        self.status = ["COMPLETE"]  # successive loop_status answers
        self.hooks = {}  # step -> callable run during that turn

    async def run_turn(self, key, text, agent):
        step = text.split("skill team-rocket-")[1].split(".")[0]
        self.calls.append((agent, step))
        if step in self.hooks:
            self.hooks[step]()
        return ""

    def bd(self, args):
        if args[0] == "list":  # one loop_status check = list then ready; only list advances
            self.current = self.status.pop(0) if len(self.status) > 1 else self.status[0]
        state = self.current
        if args[0] == "ready":
            return json.dumps([{"id": "t1"}] if state == "CONTINUE" else [])
        status = {"CONTINUE": "open", "COMPLETE": "closed", "PARKED": "blocked"}[state]
        return json.dumps([{"id": "t1", "status": status, "labels": []}])

    def pipe(self):
        return engine.Pipeline(self.dir, self.run_dir, self.run_turn, tr, PIPELINE, bd=self.bd)

    def play(self, p=None):
        return asyncio.run((p or self.pipe()).play())

    def write_epic(self):
        (self.dir / "story.md").write_text("# s\n\n- Beads epic: e1\n", encoding="utf-8")

    def approve_plan(self):
        (self.dir / "grapes.md").write_text("## G1 do\n", encoding="utf-8")
        tr.approve(self.dir, "me")

    def steps(self):
        return [s for _, s in self.calls]


class PlanTests(Harness):
    def test_plan_runs_in_order_with_the_right_agents_then_waits_for_approval(self):
        self.hooks["gather"] = self.write_epic
        out = self.play()
        self.assertEqual(self.steps(), PIPELINE["plan"])
        self.assertEqual(
            [a for a, _ in self.calls],
            [PIPELINE["roles"][s] for s in PIPELINE["plan"]],
        )
        self.assertEqual((out["state"], out["step"]), ("awaiting_approval", "approval"))

    def test_gather_that_records_no_epic_stops_for_a_human(self):
        out = self.play()
        self.assertEqual((out["state"], out["step"]), ("needs_human", "gather"))
        self.assertEqual(self.steps(), ["gather"])


class BuildTests(Harness):
    def at_approval(self):
        self.write_epic()
        self.approve_plan()
        self.dir.joinpath("pipeline-state.json").write_text(
            json.dumps({"state": "awaiting_approval", "step": "approval", "reason": ""})
        )

    def test_unapproved_plan_does_not_start_the_build(self):
        self.write_epic()
        (self.dir / "grapes.md").write_text("## G1 do\n")
        self.dir.joinpath("pipeline-state.json").write_text(
            json.dumps({"state": "awaiting_approval", "step": "approval", "reason": ""})
        )
        out = self.play()
        self.assertEqual(out["state"], "awaiting_approval")
        self.assertIn("awaiting human approval", out["reason"])
        self.assertEqual(self.calls, [])

    def test_approved_plan_runs_the_build_to_done(self):
        self.at_approval()
        self.hooks["confirm"] = lambda: self.run_dir.joinpath("confirm-verdict").write_text("PASS\n")
        out = self.play()
        self.assertEqual(out["state"], "done")
        self.assertEqual(
            self.steps(), ["handover", "implement", "verify", "fix", "confirm", "pr", "report", "retro"]
        )

    def test_implement_loops_until_the_tracker_says_complete(self):
        self.at_approval()
        self.status = ["CONTINUE", "CONTINUE", "COMPLETE"]
        self.hooks["confirm"] = lambda: self.run_dir.joinpath("confirm-verdict").write_text("PASS\n")
        self.play()
        self.assertEqual(self.steps().count("implement"), 3)

    def test_blocked_only_work_parks_the_story_and_never_verifies(self):
        self.at_approval()
        self.status = ["PARKED"]
        out = self.play()
        self.assertEqual((out["state"], out["step"]), ("needs_human", "implement"))
        self.assertIn("PARKED", out["reason"])
        self.assertNotIn("verify", self.steps())

    def test_confirm_without_a_pass_verdict_stops_before_the_pr(self):
        self.at_approval()
        self.hooks["confirm"] = lambda: self.run_dir.joinpath("confirm-verdict").write_text("FAIL\nx\n")
        out = self.play()
        self.assertEqual((out["state"], out["step"]), ("needs_human", "confirm"))
        self.assertNotIn("pr", self.steps())

    def test_a_missing_verdict_file_fails_closed(self):
        self.at_approval()
        out = self.play()
        self.assertEqual(out["step"], "confirm")
        self.assertIn("no verdict file", out["reason"])


class FailureTests(Harness):
    def test_a_turn_that_raises_marks_the_story_failed_not_running(self):
        async def boom(key, text, agent):
            raise RuntimeError("agent refused")

        p = engine.Pipeline(self.dir, self.run_dir, boom, tr, PIPELINE, bd=self.bd)
        out = asyncio.run(p.play())
        self.assertEqual((out["state"], out["step"]), ("failed", "gather"))
        self.assertIn("agent refused", out["reason"])
        self.assertEqual(p.read()["state"], "failed")


class WorkdirTests(Harness):
    def make_repo(self):
        import subprocess

        repo = self.root / "origin"
        repo.mkdir()
        for argv in (
            ["git", "init", "-q"],
            ["git", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "init"],
        ):
            subprocess.run(argv, cwd=repo, check=True, capture_output=True)
        return repo

    def pipe_with_workdir(self):
        return engine.Pipeline(
            self.dir, self.run_dir, self.run_turn, tr, PIPELINE, bd=self.bd, work_dir=self.root / "work" / "S-1"
        )

    def test_the_repo_is_cloned_on_a_story_branch_before_discover(self):
        import subprocess

        repo = self.make_repo()
        self.hooks["gather"] = lambda: self.dir.joinpath("story.md").write_text(
            f"# s\n\n- Beads epic: e1\n- Repo: {repo}\n"
        )
        self.play(self.pipe_with_workdir())
        work = self.root / "work" / "S-1"
        branch = subprocess.run(
            ["git", "-C", str(work), "branch", "--show-current"], capture_output=True, text=True
        ).stdout.strip()
        self.assertEqual(branch, "team-rocket/S-1")

    def test_a_story_with_no_repo_stops_for_a_human_before_discover(self):
        self.hooks["gather"] = self.write_epic
        out = self.play(self.pipe_with_workdir())
        self.assertEqual((out["state"], out["step"]), ("needs_human", "discover"))
        self.assertIn("Repo", out["reason"])
        self.assertNotIn("discover", self.steps())

    def test_an_unclonable_repo_stops_for_a_human(self):
        self.hooks["gather"] = lambda: self.dir.joinpath("story.md").write_text(
            "# s\n\n- Beads epic: e1\n- Repo: /no/such/repo\n"
        )
        out = self.play(self.pipe_with_workdir())
        self.assertEqual(out["state"], "needs_human")
        self.assertIn("cannot prepare the repository", out["reason"])


class PauseTests(Harness):
    def test_pause_stops_after_the_turn_and_play_resumes_at_the_next_step(self):
        self.hooks["gather"] = self.write_epic
        p = self.pipe()
        self.hooks["critique"] = p.pause
        out = self.play(p)
        self.assertEqual((out["state"], out["step"]), ("paused", "revise"))
        self.assertEqual(self.steps()[-1], "critique")
        self.calls.clear()
        out = self.play(self.pipe())
        self.assertEqual(self.steps()[0], "revise")
        self.assertEqual(out["state"], "awaiting_approval")

    def test_two_stories_keep_independent_state(self):
        other = tr.init_story(self.root / "stories", "S-2", "t")
        a = self.pipe()
        b = engine.Pipeline(other, self.root / "runs" / "S-2", self.run_turn, tr, PIPELINE, bd=self.bd)
        a._write("paused", "design", "x")
        self.assertEqual(b.read()["state"], "idle")
        self.assertEqual(a.read()["step"], "design")


class ReplyTests(unittest.TestCase):
    def test_story_id_is_the_last_marker_line(self):
        self.assertEqual(engine.story_id_from("x\nSTORY_ID=A-1\nmore\nSTORY_ID=B-2\n"), "B-2")
        self.assertIsNone(engine.story_id_from("no marker"))


if __name__ == "__main__":
    unittest.main()
