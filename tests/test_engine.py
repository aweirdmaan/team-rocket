import asyncio
import importlib.util
import json
import re
import subprocess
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
PROJECT = "default"


class GateTr:
    """The real tr, except that each gate answers from the test's `refuse` script.

    A key listed in `refuse` raises its next message and then passes; every call is recorded.
    The status machine, the loop status and the file helpers stay real.
    """

    GateFailure = tr.GateFailure

    def __init__(self, h):
        self.h = h

    def __getattr__(self, name):
        return getattr(tr, name)

    def _gate(self, key):
        self.h.gate_calls.append(key)
        queue = self.h.refuse.get(key)
        if queue:
            raise tr.GateFailure(queue.pop(0))

    def gate_review(self, d, kind):
        self._gate(f"review:{kind}")

    def gate_plan(self, d):
        self._gate("plan")

    def gate_approval(self, d):
        self._gate("approval")

    def gate_handover(self, d, epic, run):
        self._gate("handover")

    def gate_build(self, d, epic, repo, base, run):
        self._gate("build")

    def gate_cites(self, file, repo):
        self._gate(f"cites:{Path(file).name}")

    def gate_grape_review(self, d, task):
        self._gate(f"grape:{task}")

    def transition(self, d, new, run=None):
        self._gate(f"transition:{new}")


class Harness(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.dir = tr.init_story(self.root / "projects", "S-1", "t", PROJECT)
        self.run_dir = self.root / "runs" / "S-1"
        self.calls = []  # (agent, step, label, text)
        self.gate_calls = []
        self.refuse = {}
        self.status = ["COMPLETE"]  # successive loop_status answers
        self.hooks = {}  # step -> callable(text) run during that turn; may return the reply
        self.work = self.root / "projects" / PROJECT / "repos" / "S-1"

    async def run_turn(self, label, text, agent):
        step = text.split("skill team-rocket-")[1].split(".")[0]
        self.calls.append((agent, step, label, text))
        hook = self.hooks.get(step)
        return (hook(text) if hook else "") or ""

    def bd(self, args):
        if args[0] == "list":  # one loop_status check = list then ready; only list advances
            self.current = self.status.pop(0) if len(self.status) > 1 else self.status[0]
        state = self.current
        if args[0] == "ready":
            return json.dumps([{"id": "t1"}] if state == "CONTINUE" else [])
        status = {"CONTINUE": "open", "COMPLETE": "closed", "PARKED": "blocked"}[state]
        return json.dumps([{"id": "t1", "status": status, "labels": []}])

    def pipe(self, work_dir=None, run_turn=None):
        return engine.Pipeline(
            self.dir, self.run_dir, run_turn or self.run_turn, GateTr(self), PIPELINE, bd=self.bd, work_dir=work_dir
        )

    def play(self, p=None):
        return asyncio.run((p or self.pipe()).play())

    def write_epic(self, text=""):
        tr.set_story_field(self.dir, "beads_epic", "e1")

    def steps(self):
        return [c[1] for c in self.calls]

    def at(self, step):
        self.write_epic()
        self.dir.joinpath("pipeline-state.json").write_text(json.dumps({"state": "paused", "step": step, "reason": ""}))

    def verdict(self, name, text="PASS\n"):
        def write(_):
            self.run_dir.mkdir(parents=True, exist_ok=True)
            self.run_dir.joinpath(name).write_text(text)

        return write

    def pr_body(self, name="a.md"):
        def write(_):
            (self.run_dir / "pr-bodies").mkdir(parents=True, exist_ok=True)
            (self.run_dir / "pr-bodies" / name).write_text("body\n")

        return write


class PlanTests(Harness):
    def test_plan_runs_in_order_with_the_right_agents_then_waits_for_approval(self):
        self.hooks["gather"] = self.write_epic
        out = self.play()
        self.assertEqual(self.steps(), PIPELINE["plan"])
        self.assertEqual([c[0] for c in self.calls], [PIPELINE["roles"][s] for s in PIPELINE["plan"]])
        self.assertEqual((out["state"], out["step"]), ("awaiting_approval", "approval"))

    def test_the_plan_runs_every_gate_the_archon_plan_workflow_runs(self):
        self.hooks["gather"] = self.write_epic
        self.play()
        self.assertEqual(self.gate_calls, ["review:challenge", "review:critique", "plan"])

    def test_the_reviews_are_the_pipeline_steps_between_the_authors(self):
        plan = PIPELINE["plan"]
        for a, b in (("groom", "challenge"), ("challenge", "reconcile"), ("critique", "revise"), ("grapes", "amigo-product")):
            self.assertEqual(plan.index(b), plan.index(a) + 1, (a, b))
        self.assertEqual(plan[-1], "amigos-answer")

    def test_gather_that_records_no_epic_stops_for_a_human(self):
        out = self.play()
        self.assertEqual((out["state"], out["step"]), ("needs_human", "gather"))
        self.assertEqual(self.steps(), ["gather"])

    def test_a_refused_review_gets_one_corrective_turn_then_passes(self):
        self.hooks["gather"] = self.write_epic
        self.refuse["review:challenge"] = ["F2 has no disposition"]
        out = self.play()
        self.assertEqual(self.steps().count("reconcile"), 2)
        retry = [c for c in self.calls if c[1] == "reconcile"][1]
        self.assertIn("F2 has no disposition", retry[3])
        self.assertEqual(out["state"], "awaiting_approval")

    def test_a_review_still_refused_after_the_corrective_turn_stops_for_a_human(self):
        self.hooks["gather"] = self.write_epic
        self.refuse["review:critique"] = ["F1 rejected a BLOCKER", "F1 rejected a BLOCKER"]
        out = self.play()
        self.assertEqual((out["state"], out["step"]), ("needs_human", "revise"))
        self.assertIn("F1 rejected a BLOCKER", out["reason"])
        self.assertNotIn("specs", self.steps())

    def test_a_refused_plan_gate_never_reaches_approval(self):
        self.hooks["gather"] = self.write_epic
        self.refuse["plan"] = ["AC2 has no spec row"] * 2
        out = self.play()
        self.assertEqual((out["state"], out["step"]), ("needs_human", "amigos-answer"))


class BuildTests(Harness):
    def test_unapproved_plan_does_not_start_the_build_and_posts_the_refusal_once(self):
        self.at("approval")
        self.refuse["approval"] = ["awaiting human approval"] * 2
        out = self.play()
        self.assertEqual(out["state"], "awaiting_approval")
        self.assertIn("awaiting human approval", out["reason"])
        self.assertEqual([(c[0], c[1]) for c in self.calls], [("meowth", "approval")])  # the epic comment
        self.assertIn("awaiting human approval", self.calls[0][3])
        self.assertNotIn("transition:building", self.gate_calls)
        self.play()  # play again with nothing changed: no second comment
        self.assertEqual(self.steps(), ["approval"])

    def test_approved_plan_runs_the_build_to_done_through_every_gate(self):
        self.at("approval")
        self.hooks["confirm"] = self.verdict("confirm-verdict")
        self.hooks["pr"] = self.pr_body()
        self.hooks["dev-done"] = self.verdict("dev-done-verdict")
        out = self.play(self.pipe(self.work))
        self.assertEqual(out["state"], "done")
        self.assertEqual(
            self.steps(), ["handover", "implement", "verify", "fix", "confirm", "pr", "report", "retro", "dev-done"]
        )
        self.assertEqual(
            self.gate_calls,
            ["approval", "transition:building", "handover", "build", "review:verify", "build", "cites:a.md", "transition:done"],
        )

    def test_implement_loops_until_the_tracker_says_complete_and_only_then_gates_the_build(self):
        self.at("implement")
        self.status = ["CONTINUE", "CONTINUE", "COMPLETE"]
        self.hooks["confirm"] = self.verdict("confirm-verdict")
        self.hooks["pr"] = self.pr_body()
        self.hooks["dev-done"] = self.verdict("dev-done-verdict")
        self.play(self.pipe(self.work))
        self.assertEqual(self.steps().count("implement"), 3)
        self.assertEqual(self.gate_calls[0], "build")

    def test_a_build_gate_refusal_stops_before_verify(self):
        self.at("implement")
        self.refuse["build"] = ["G2 closed with no commit"]
        out = self.play(self.pipe(self.work))
        self.assertEqual((out["state"], out["step"]), ("needs_human", "implement"))
        self.assertIn("G2 closed with no commit", out["reason"])
        self.assertNotIn("verify", self.steps())

    def test_blocked_only_work_parks_the_story_and_never_verifies(self):
        self.at("implement")
        self.status = ["PARKED"]
        out = self.play(self.pipe(self.work))
        self.assertEqual((out["state"], out["step"]), ("needs_human", "implement"))
        self.assertIn("PARKED", out["reason"])
        self.assertNotIn("verify", self.steps())
        self.assertNotIn("build", self.gate_calls)

    def test_confirm_without_a_pass_verdict_stops_before_the_pr(self):
        self.at("confirm")
        self.hooks["confirm"] = self.verdict("confirm-verdict", "FAIL\nx\n")
        out = self.play(self.pipe(self.work))
        self.assertEqual((out["state"], out["step"]), ("needs_human", "confirm"))
        self.assertNotIn("pr", self.steps())

    def test_a_missing_verdict_file_fails_closed(self):
        self.at("confirm")
        out = self.play(self.pipe(self.work))
        self.assertIn("no verdict file", out["reason"])

    def test_a_pass_verdict_does_not_override_an_unanswered_verify_finding(self):
        self.at("confirm")
        self.hooks["confirm"] = self.verdict("confirm-verdict")
        self.refuse["review:verify"] = ["F1 has no disposition"]
        out = self.play(self.pipe(self.work))
        self.assertEqual((out["state"], out["step"]), ("needs_human", "confirm"))
        self.assertIn("F1 has no disposition", out["reason"])
        self.assertNotIn("pr", self.steps())

    def test_a_pr_with_no_body_file_stops_for_a_human(self):
        self.at("pr")
        out = self.play(self.pipe(self.work))
        self.assertEqual((out["state"], out["step"]), ("needs_human", "pr"))
        self.assertIn("pr-bodies", out["reason"])
        self.assertNotIn("report", self.steps())

    def test_every_pr_body_goes_through_the_cites_gate(self):
        self.at("pr")
        self.hooks["pr"] = lambda t: (self.pr_body("a.md")(t), self.pr_body("b.md")(t))
        self.refuse["cites:b.md"] = ["b.md names src/ghost.py, which is not in the checkout"]
        out = self.play(self.pipe(self.work))
        self.assertEqual(self.gate_calls, ["cites:a.md", "cites:b.md"])
        self.assertIn("ghost.py", out["reason"])

    def test_dev_done_needs_a_pass_verdict_and_the_tool_sets_done(self):
        self.at("dev-done")
        out = self.play(self.pipe(self.work))
        self.assertEqual((out["state"], out["step"]), ("needs_human", "dev-done"))
        self.assertNotIn("transition:done", self.gate_calls)
        self.hooks["dev-done"] = self.verdict("dev-done-verdict")
        self.assertEqual(self.play(self.pipe(self.work))["state"], "done")
        self.assertIn("transition:done", self.gate_calls)


class ReviewRoundTests(Harness):
    def round(self):
        self.write_epic()
        return asyncio.run(self.pipe(self.work).review_round("https://example/pr/1"))

    def state(self):
        return json.loads((self.dir / "review-state.json").read_text())

    def test_collect_then_apply_then_the_dev_done_gate_decides(self):
        out = self.round()
        self.assertEqual([(c[0], c[1]) for c in self.calls], [("meowth", "review-collect"), ("james", "review-apply")])
        self.assertIn("pr=https://example/pr/1", self.calls[0][3])
        self.assertEqual(out["state"], "done")
        self.assertEqual(self.state()["state"], "done")

    def test_a_subtask_still_owed_stops_the_round_for_a_human(self):
        class Owed(GateTr):
            def gate_dev_done(self, d, epic, run):
                raise tr.GateFailure("R1 is still open")

        self.write_epic()
        p = engine.Pipeline(self.dir, self.run_dir, self.run_turn, Owed(self), PIPELINE, bd=self.bd, work_dir=self.work)
        out = asyncio.run(p.review_round("u"))
        self.assertEqual((out["state"], out["reason"]), ("needs_human", "R1 is still open"))

    def test_a_round_never_moves_the_pipeline_state(self):
        self.at("dev-done")
        before = (self.dir / "pipeline-state.json").read_text()
        self.round()
        self.assertEqual((self.dir / "pipeline-state.json").read_text(), before)

    def test_a_raised_turn_is_reported_not_left_running(self):
        async def boom(label, text, agent):
            raise RuntimeError("agent refused")

        self.write_epic()
        out = asyncio.run(self.pipe(self.work, run_turn=boom).review_round("u"))
        self.assertEqual(out["state"], "needs_human")
        self.assertIn("agent refused", out["reason"])


class GrapeReviewTests(Harness):
    def setUp(self):
        super().setUp()
        self.at("implement")
        self.status = ["CONTINUE", "COMPLETE"]
        self.reply = {"n": 0}

        def implement(text):
            if "Answer the findings" in text:
                return ""
            self.reply["n"] += 1
            return "did G1\nGRAPE_REVIEW=t1\n" if self.reply["n"] == 1 else ""

        self.hooks["implement"] = implement

    def run_implement(self):
        return self.play(self.pipe(self.work))

    def sequence(self):
        return [(a, s) for a, s, _, _ in self.calls][:5]

    def test_a_finished_grape_is_reviewed_answered_and_confirmed_before_it_closes(self):
        self.run_implement()
        self.assertEqual(
            self.sequence(),
            [("james", "implement"), ("jessie", "grape-review"), ("james", "implement"), ("jessie", "grape-review"), ("james", "implement")],
        )
        texts = [c[3] for c in self.calls]
        self.assertIn("mode=review. task=t1", texts[1])
        self.assertIn("Answer the findings in planning/grape-t1.md", texts[2])
        self.assertIn("mode=confirm. task=t1", texts[3])
        self.assertIn("Grape t1 passed its review: close it with evidence", texts[4])
        self.assertEqual(self.gate_calls[0], "grape:t1")

    def test_the_author_never_reviews_and_the_reviewer_never_writes(self):
        self.run_implement()
        for agent, step, _, _ in self.calls:
            if step == "grape-review":
                self.assertEqual(agent, "jessie")
            if step == "implement":
                self.assertEqual(agent, "james")

    def test_a_reopened_grape_gets_one_more_round(self):
        self.refuse["grape:t1"] = ["F1 REOPEN: still fails"]
        self.run_implement()
        self.assertEqual(self.steps()[:7], ["implement", "grape-review", "implement", "grape-review", "implement", "grape-review", "implement"])
        self.assertIn("The gate refused: F1 REOPEN: still fails", self.calls[4][3])
        self.assertEqual(self.gate_calls[:2], ["grape:t1", "grape:t1"])

    def test_a_grape_still_refused_after_the_second_round_stops_for_a_human(self):
        self.refuse["grape:t1"] = ["F1 REOPEN: a", "F1 REOPEN: b"]
        out = self.run_implement()
        self.assertEqual((out["state"], out["step"]), ("needs_human", "implement"))
        self.assertIn("grape t1 review did not pass", out["reason"])
        self.assertIn("F1 REOPEN: b", out["reason"])
        self.assertNotIn("build", self.gate_calls)

    def test_an_iteration_that_asks_for_no_review_runs_none(self):
        self.hooks["implement"] = lambda text: "did a bit"
        self.status = ["COMPLETE"]
        self.run_implement()
        self.assertNotIn("grape-review", self.steps())

    def test_a_review_is_requested_only_by_a_line_of_its_own(self):
        self.hooks["implement"] = lambda text: "I will end with GRAPE_REVIEW=t1 when done"
        self.status = ["COMPLETE"]
        self.run_implement()
        self.assertNotIn("grape-review", self.steps())

    def test_two_grapes_in_one_reply_are_each_reviewed_once(self):
        self.hooks["implement"] = lambda text: "" if "Answer" in text else "GRAPE_REVIEW=t1\nGRAPE_REVIEW=t2\nGRAPE_REVIEW=t1\n"
        self.status = ["COMPLETE"]
        self.run_implement()
        self.assertEqual([c for c in self.gate_calls if c.startswith("grape:")], ["grape:t1", "grape:t2"])


class TurnTests(Harness):
    def test_no_two_turns_share_a_session_label(self):
        self.hooks["gather"] = self.write_epic
        self.play()
        labels = [c[2] for c in self.calls]
        self.assertEqual(len(labels), len(set(labels)))

    def test_every_pipeline_step_has_a_skill_and_a_role(self):
        for step in PIPELINE["plan"] + PIPELINE["build"]:
            self.assertIn(step, PIPELINE["roles"])
            self.assertTrue((ROOT / "core" / "steps" / f"{step}.md").is_file(), step)

    def test_every_gate_names_a_step_and_a_gate_the_engine_runs(self):
        known = {"review", "plan", "handover", "build", "ship", "cites"}
        for step, spec in PIPELINE["gates"].items():
            self.assertIn(step, PIPELINE["plan"] + PIPELINE["build"])
            self.assertIn(spec["gate"], known)


class FailureTests(Harness):
    def test_a_turn_that_raises_marks_the_story_failed_not_running(self):
        async def boom(label, text, agent):
            raise RuntimeError("agent refused")

        p = self.pipe(run_turn=boom)
        out = asyncio.run(p.play())
        self.assertEqual((out["state"], out["step"]), ("failed", "gather"))
        self.assertIn("agent refused", out["reason"])
        self.assertEqual(p.read()["state"], "failed")


class RealGateTests(unittest.TestCase):
    """The engine against the real tr: a gate signature that drifts fails here, not in production."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.dir = tr.init_story(self.root / "projects", "S-1", "t", PROJECT)
        tr.set_story_field(self.dir, "beads_epic", "e1")

    def test_a_missing_challenge_file_stops_the_plan_at_reconcile(self):
        async def turn(label, text, agent):
            return ""

        p = engine.Pipeline(self.dir, self.root / "runs" / "S-1", turn, tr, PIPELINE, bd=lambda a: "[]")
        out = asyncio.run(p.play())
        self.assertEqual((out["state"], out["step"]), ("needs_human", "reconcile"))

    def test_an_unapproved_plan_waits_at_the_real_approval_gate(self):
        self.dir.joinpath("pipeline-state.json").write_text(json.dumps({"state": "paused", "step": "approval", "reason": ""}))

        seen = []

        async def turn(label, text, agent):
            seen.append(text.split("skill team-rocket-")[1].split(".")[0])
            return ""

        p = engine.Pipeline(self.dir, self.root / "runs" / "S-1", turn, tr, PIPELINE, bd=lambda a: "[]")
        out = asyncio.run(p.play())
        self.assertEqual((out["state"], out["step"]), ("awaiting_approval", "approval"))
        self.assertEqual(seen, ["approval"])  # only the epic comment; no build step ran

    def test_a_grape_review_that_wrote_no_file_cannot_pass(self):
        with self.assertRaises(tr.GateFailure):
            tr.gate_grape_review(self.dir, "t1")


class WorkdirTests(Harness):
    def make_repo(self):
        repo = self.root / "origin"
        repo.mkdir()
        for argv in (
            ["git", "init", "-q"],
            ["git", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "init"],
        ):
            subprocess.run(argv, cwd=repo, check=True, capture_output=True)
        return repo

    def test_the_repo_is_cloned_into_the_projects_repos_on_a_story_branch_before_discover(self):
        repo = self.make_repo()
        (self.dir / engine.REPO_SOURCE).write_text(f"{repo}\n")
        self.hooks["gather"] = self.write_epic
        self.play(self.pipe(self.work))
        branch = subprocess.run(
            ["git", "-C", str(self.work), "branch", "--show-current"], capture_output=True, text=True
        ).stdout.strip()
        self.assertEqual(branch, "team-rocket/S-1")
        self.assertEqual(self.work, tr.path_of(self.dir, "repos") / "S-1")

    def test_a_story_with_no_repo_source_stops_for_a_human_before_discover(self):
        self.hooks["gather"] = self.write_epic
        out = self.play(self.pipe(self.work))
        self.assertEqual((out["state"], out["step"]), ("needs_human", "discover"))
        self.assertIn(engine.REPO_SOURCE, out["reason"])
        self.assertNotIn("discover", self.steps())

    def test_an_unclonable_repo_stops_for_a_human(self):
        (self.dir / engine.REPO_SOURCE).write_text("/no/such/repo\n")
        self.hooks["gather"] = self.write_epic
        out = self.play(self.pipe(self.work))
        self.assertEqual(out["state"], "needs_human")
        self.assertIn("cannot prepare the repository", out["reason"])


class PauseTests(Harness):
    def test_pause_stops_after_the_turn_and_play_resumes_at_the_next_step(self):
        self.hooks["gather"] = self.write_epic
        p = self.pipe()
        self.hooks["critique"] = lambda t: p.pause()
        out = self.play(p)
        self.assertEqual((out["state"], out["step"]), ("paused", "revise"))
        self.assertEqual(self.steps()[-1], "critique")
        self.calls.clear()
        out = self.play(self.pipe())
        self.assertEqual(self.steps()[0], "revise")
        self.assertEqual(out["state"], "awaiting_approval")

    def test_two_stories_keep_independent_state(self):
        other = tr.init_story(self.root / "projects", "S-2", "t", PROJECT)
        a = self.pipe()
        b = engine.Pipeline(other, self.root / "runs" / "S-2", self.run_turn, GateTr(self), PIPELINE, bd=self.bd)
        a._write("paused", "design", "x")
        self.assertEqual(b.read()["state"], "idle")
        self.assertEqual(a.read()["step"], "design")


if __name__ == "__main__":
    unittest.main()
