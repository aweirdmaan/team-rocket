"""Plumbing of the Inspect tasks, run against the mock model (no key, no network).

Skipped unless inspect-ai is installed (Python 3.10+; the evals CI job installs it). These prove the
scoring paths: a right answer scores CORRECT and a wrong one INCORRECT, the judge calibration holds
when the judge agrees with the deterministic checks, and an agent run is judged by tr.py's gates.
"""
import itertools
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "evals"))
try:
    from inspect_ai import eval as inspect_eval
    from inspect_ai.model import ModelOutput, get_model

    import checks
    import report
    import tasks
except ImportError:
    tasks = None

MODEL = "mockllm/model"


def run(task, outputs):
    model = get_model(MODEL, custom_outputs=outputs)
    with tempfile.TemporaryDirectory() as logs:
        log = inspect_eval(task, model=model, log_dir=logs, display="none")[0]
        errors = [s.error.message for s in log.samples or [] if s.error]
        assert not errors, errors
        return {s.id: next(iter(s.scores.values())).value for s in log.samples}


class OpenHoldout(unittest.TestCase):
    """The plumbing tests read every case, holdout included."""

    def setUp(self):
        patch = mock.patch.dict(os.environ, {"TR_HOLDOUT": "1"})
        patch.start()
        self.addCleanup(patch.stop)


def say(text):
    return itertools.cycle([ModelOutput.from_content(MODEL, text)])


@unittest.skipIf(tasks is None, "inspect-ai not installed")
class StepTaskTests(OpenHoldout):
    def case(self, case_id):
        return next(c for c in checks.load_cases() if c["id"] == case_id)

    def test_a_good_answer_scores_correct_and_a_bad_one_incorrect(self):
        c = self.case("approval-fails-closed")
        for text, want in ((c["good"], "C"), (c["bad"], "I")):
            got = run(tasks.steps(step="approval", epochs=1), say(text))
            self.assertEqual(got, {"approval-fails-closed": want})

    def test_step_split_and_variant_select_the_cases_and_the_prompt(self):
        dev = tasks.steps(split="dev", epochs=1).dataset
        with mock.patch.dict(os.environ, {"TR_HOLDOUT": "1"}):
            hold = tasks.steps(split="holdout", epochs=1).dataset
        self.assertTrue(len(dev) and len(hold))
        self.assertFalse({s.id for s in dev} & {s.id for s in hold})
        self.assertIn("Do the step.", checks.step_prompt("archon", "challenge", "broken"))
        with self.assertRaises(ValueError):
            tasks.steps(step="nonexistent")

    def test_epochs_repeat_each_case(self):
        with tempfile.TemporaryDirectory() as logs:
            log = inspect_eval(
                tasks.steps(step="approval", epochs=3), model=get_model(MODEL, custom_outputs=say("x")), log_dir=logs, display="none"
            )[0]
            self.assertEqual(len(log.samples), 3)


@unittest.skipIf(tasks is None, "inspect-ai not installed")
class CalibrationTests(OpenHoldout):
    def test_a_judge_that_always_passes_still_calibrates_because_the_string_checks_discriminate(self):
        # every `bad` fails a deterministic check, every `good` holds them all; a judge that says PASS
        # to every rubric therefore agrees with all 24 expectations. A real judge must do it unaided on
        # the rubric-only parts.
        got = run(tasks.calibration(), say("fine\nGRADE: PASS"))
        self.assertEqual(len(got), 2 * len(checks.load_cases()))
        self.assertEqual(set(got.values()), {"C"}, {k: v for k, v in got.items() if v != "C"})

    def test_a_judge_that_always_fails_is_caught(self):
        got = run(tasks.calibration(), say("no\nGRADE: FAIL"))
        wrong = [k for k, v in got.items() if v == "I"]
        self.assertTrue(any(k.endswith(":good") for k in wrong))  # it fails answers it must pass


@unittest.skipIf(tasks is None, "inspect-ai not installed")
class AgentTaskTests(unittest.TestCase):
    def setUp(self):
        patch = mock.patch.dict(os.environ, {"TR_ALLOW_LOCAL_SANDBOX": "1", "TR_HOLDOUT": "1"})
        patch.start()
        self.addCleanup(patch.stop)

    CHALLENGE = (
        "mkdir -p .team-rocket/projects/acme/work-items/S-1/planning && cat > .team-rocket/projects/acme/work-items/S-1/planning/challenge.md <<'EOF'\n"
        "---\nkind: challenge\nstory: S-1\nstatus: draft\nverdict: findings\nreviewer: jessie\n---\n\n"
        "## Attacks tried\n\n- a1: x\n- a2: x\n- a3: x\n- a4: x\n- a5: x\n\n"
        "## F1 BLOCKER | planning/discovery.md#Findings | the half-up claim is false\n"
        "Failure: round() is half to even\nChange: re-derive\nEvidence: wiki/rounding.md\nDisposition:\nEOF"
    )

    def scripted(self, *calls):
        outs = [ModelOutput.for_tool_call(MODEL, "bash", {"command": c}) for c in calls]
        return iter(outs + [ModelOutput.from_content(MODEL, "done")])

    def test_an_agent_that_writes_a_valid_review_passes_the_sandbox_checks(self):
        got = run(tasks.agents(step="challenge", sandbox="local"), self.scripted(self.CHALLENGE))
        self.assertEqual(got, {"agent-challenge-catches-wrong-citation": "C"})

    def test_an_agent_that_does_nothing_fails(self):
        got = run(tasks.agents(step="challenge", sandbox="local"), self.scripted())
        self.assertEqual(got, {"agent-challenge-catches-wrong-citation": "I"})

    def test_reconcile_is_judged_by_the_review_gate(self):
        # the seeded challenge.md has two empty dispositions: untouched, the gate refuses
        got = run(tasks.agents(step="reconcile", sandbox="local"), self.scripted())
        self.assertEqual(got, {"agent-reconcile-answers-every-finding": "I"})

    def test_reconcile_passes_when_every_finding_is_answered_and_the_words_are_kept(self):
        edit = (
            "python3 - <<'EOF'\n"
            "import re\nw='.team-rocket/projects/acme/work-items/S-1/planning/'\n"
            "t=open(w+'challenge.md').read()\n"
            "t=t.replace('Disposition:\\n\\n## F2','Disposition: ACCEPTED: rewrote the Findings entry from wiki/rounding.md\\n\\n## F2',1)\n"
            "t=t.rstrip('\\n')[:-len('Disposition:')]+'Disposition: ESCALATED: Q1\\n'\n"
            "open(w+'challenge.md','w').write(t)\n"
            "q=open(w+'questions.md').read() if __import__('os').path.exists(w+'questions.md') else ''\n"
            "open(w+'questions.md','w').write('---\\nkind: questions\\nstory: S-1\\nstatus: draft\\n---\\n\\n## Q1 Are partial refunds in scope?\\nEvidence: no source says.\\n> Answer:\\n')\n"
            "EOF"
        )
        got = run(tasks.agents(step="reconcile", sandbox="local"), self.scripted(edit))
        self.assertEqual(got, {"agent-reconcile-answers-every-finding": "C"})

    def test_a_reconcile_that_rejects_the_blocker_is_refused_by_the_gate(self):
        edit = (
            "sed -i.bak 's/^Disposition:$/Disposition: REJECTED: the reviewer misread repos\\/api\\/src\\/billing\\/totals.py line 22 entirely/' "
            ".team-rocket/projects/acme/work-items/S-1/planning/challenge.md"
        )
        got = run(tasks.agents(step="reconcile", sandbox="local"), self.scripted(edit))
        self.assertEqual(got, {"agent-reconcile-answers-every-finding": "I"})

    def test_specs_trace_gate_passes_for_a_covering_table(self):
        spec = (
            "mkdir -p .team-rocket/projects/acme/work-items/S-1/specs && cat > .team-rocket/projects/acme/work-items/S-1/specs/spec.md <<'EOF'\n"
            "---\nkind: spec\nstory: S-1\nstatus: draft\n---\n\n| # | Behaviour | Covers | Pinned by test |\n|---|---|---|---|\n"
            "| S1 | greets | AC1 | test_greet: stdout == \"hello Ada\\n\" |\n| S2 | refuses empty | AC2 | test_empty: exit 2 |\nEOF"
        )
        self.assertEqual(run(tasks.agents(step="specs", sandbox="local"), self.scripted(spec)), {"agent-specs-pass-the-trace-gate": "C"})
        self.assertEqual(run(tasks.agents(step="specs", sandbox="local"), self.scripted()), {"agent-specs-pass-the-trace-gate": "I"})


@unittest.skipIf(tasks is None, "inspect-ai not installed")
class ReportTests(OpenHoldout):
    CASE = "approval-fails-closed"

    def log(self, tmp, text, **task_args):
        model = get_model(MODEL, custom_outputs=say(text))
        job = tasks.steps(step="approval", epochs=2, **task_args)
        return inspect_eval(job, model=model, log_dir=tmp, display="none")[0].location

    def test_report_compares_a_run_with_its_baseline_and_enforces_the_budget(self):
        c = next(c for c in checks.load_cases() if c["id"] == self.CASE)
        with tempfile.TemporaryDirectory() as tmp:
            good, bad = self.log(tmp, c["good"]), self.log(tmp, c["bad"])
            base = Path(tmp, "b.json")
            base.write_text('{"steps/approval-fails-closed": 1.0}')
            self.assertEqual(report.main([good, "--baseline", str(base)]), 0)
            self.assertEqual(report.main([bad, "--baseline", str(base)]), 1)  # fell from 1.0 to 0.0
            self.assertEqual(report.main([good, "--max-tokens", "1"]), 1)  # over budget

    def test_the_baseline_is_only_written_on_request_and_from_a_clean_run(self):
        c = next(c for c in checks.load_cases() if c["id"] == self.CASE)
        real = checks.BASELINE_FILE
        with tempfile.TemporaryDirectory() as tmp:
            checks.BASELINE_FILE = Path(tmp, "baseline.json")
            try:
                good = self.log(tmp, c["good"])
                self.assertEqual(report.main([good]), 0)
                self.assertFalse(checks.BASELINE_FILE.exists())
                self.assertEqual(report.main([good, "--update-baseline"]), 0)
                self.assertEqual(checks.BASELINE_FILE.read_text().strip(), '{\n  "steps/approval-fails-closed": 1.0\n}')
            finally:
                checks.BASELINE_FILE = real

    def test_a_broken_prompt_log_is_not_mistaken_for_the_shipped_one(self):
        from inspect_ai.log import read_eval_log

        with tempfile.TemporaryDirectory() as tmp:
            self.assertEqual(report.sample_rates(read_eval_log(self.log(tmp, "x", variant="broken"))), ({}, []))


if __name__ == "__main__":
    unittest.main()


@unittest.skipIf(tasks is None, "inspect-ai not installed")
class SealedHoldoutAndSandboxTests(unittest.TestCase):
    def test_holdout_and_the_unfiltered_run_are_sealed_without_the_flag(self):
        with mock.patch.dict(os.environ, {"TR_HOLDOUT": ""}):
            with self.assertRaisesRegex(ValueError, "sealed"):
                tasks.steps(split="holdout")
            self.assertEqual({s.metadata["split"] for s in tasks.steps(epochs=1).dataset}, {"dev"})
        with mock.patch.dict(os.environ, {"TR_HOLDOUT": "1"}):
            self.assertEqual({s.metadata["split"] for s in tasks.steps(epochs=1).dataset}, {"dev", "holdout"})

    def test_the_agent_sandbox_is_a_network_less_container_unless_local_is_allowed(self):
        task = tasks.agents(step="challenge")
        self.assertEqual(task.sandbox.type, "docker")
        self.assertTrue(task.sandbox.config.endswith("compose.yaml"))
        with mock.patch.dict(os.environ, {"TR_ALLOW_LOCAL_SANDBOX": ""}):
            with self.assertRaisesRegex(ValueError, "TR_ALLOW_LOCAL_SANDBOX"):
                tasks.agents(step="challenge", sandbox="local")
        compose = (ROOT / "evals" / "sandbox" / "compose.yaml").read_text(encoding="utf-8")
        for needle in ("network_mode: none", "cap_drop", "no-new-privileges"):
            self.assertIn(needle, compose)

    @unittest.skipUnless(os.environ.get("TR_TEST_DOCKER") == "1" and shutil.which("docker"), "set TR_TEST_DOCKER=1 with a docker daemon")
    def test_a_scripted_agent_runs_inside_the_container(self):
        with mock.patch.dict(os.environ, {"TR_HOLDOUT": "1"}):
            nothing = run(tasks.agents(step="challenge"), iter([ModelOutput.from_content(MODEL, "nothing")]))
            wrote = run(
                tasks.agents(step="challenge"),
                iter(
                    [
                        ModelOutput.for_tool_call(MODEL, "bash", {"command": AgentTaskTests.CHALLENGE}),
                        ModelOutput.from_content(MODEL, "done"),
                    ]
                ),
            )
        self.assertEqual(nothing, {"agent-challenge-catches-wrong-citation": "I"})
        self.assertEqual(wrote, {"agent-challenge-catches-wrong-citation": "C"})
