"""The lead's scope check: a reviewer may change files under planning/ and nothing else."""
import importlib.util
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

HOOK = Path(__file__).resolve().parents[1] / "interfaces" / "claude" / "hooks" / "review_scope.py"
spec = importlib.util.spec_from_file_location("review_scope", HOOK)
scope = importlib.util.module_from_spec(spec)
spec.loader.exec_module(scope)


def git(repo, *args):
    subprocess.run(["git", "-c", "user.name=t", "-c", "user.email=t@t", *args], cwd=repo, check=True, capture_output=True)


class AllowedTests(unittest.TestCase):
    def test_only_planning_runs_and_beads_are_allowed(self):
        for p in (
            "planning/grape-t1.md",
            ".team-rocket/projects/acme/work-items/S-1/planning/grape-t1.md",
            ".team-rocket/runs/S-1/scope.json",
            ".beads/issues.jsonl",
        ):
            self.assertTrue(scope.allowed(p), p)
        for p in ("src/app.py", "tests/test_app.py", "planning.py", "docs/planning-notes.md", "x/notplanning/a.md"):
            self.assertFalse(scope.allowed(p), p)


class RepoTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = self.tmp.name
        git(self.repo, "init", "-q")
        (Path(self.repo) / "app.py").write_text("x = 1\n")
        git(self.repo, "add", "-A")
        git(self.repo, "commit", "-qm", "init")
        self.snap = Path(self.repo) / ".team-rocket" / "runs" / "S-1" / "scope.json"  # where the command puts it

    def tearDown(self):
        self.tmp.cleanup()

    def run_hook(self, mode):
        return subprocess.run([sys.executable, str(HOOK), mode, str(self.snap)], cwd=self.repo, capture_output=True, text=True)

    def test_a_review_file_alone_passes(self):
        self.assertEqual(self.run_hook("snapshot").returncode, 0)
        plan = Path(self.repo) / "wi" / "planning"
        plan.mkdir(parents=True)
        (plan / "grape-t1.md").write_text("review\n")
        self.assertEqual(self.run_hook("check").returncode, 0)

    def test_editing_a_tracked_file_is_refused(self):
        self.assertEqual(self.run_hook("snapshot").returncode, 0)
        (Path(self.repo) / "app.py").write_text("x = 2\n")
        r = self.run_hook("check")
        self.assertEqual(r.returncode, 1)
        self.assertIn("app.py", r.stderr)

    def test_a_file_already_dirty_at_the_snapshot_is_refused_when_edited_again(self):
        (Path(self.repo) / "app.py").write_text("x = 2\n")
        self.assertEqual(self.run_hook("snapshot").returncode, 0)
        self.assertEqual(self.run_hook("check").returncode, 0)  # unchanged since the snapshot
        (Path(self.repo) / "app.py").write_text("x = 3\n")  # same porcelain status, different content
        self.assertEqual(self.run_hook("check").returncode, 1)

    def test_a_new_file_outside_planning_is_refused(self):
        self.assertEqual(self.run_hook("snapshot").returncode, 0)
        (Path(self.repo) / "probe.py").write_text("print(1)\n")
        self.assertEqual(self.run_hook("check").returncode, 1)

    def test_deleting_a_tracked_file_is_refused(self):
        self.assertEqual(self.run_hook("snapshot").returncode, 0)
        (Path(self.repo) / "app.py").unlink()
        self.assertEqual(self.run_hook("check").returncode, 1)


if __name__ == "__main__":
    unittest.main()
