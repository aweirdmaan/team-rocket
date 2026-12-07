"""grape-review.sh runs the reviewer on the @verifier alias's model, with the review prompt (stdlib only)."""
import os
import stat
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "interfaces" / "archon" / "grape-review.sh"


class GrapeReviewScriptTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.cwd = Path(self.tmp.name)
        (self.cwd / ".archon" / "commands").mkdir(parents=True)
        (self.cwd / ".archon" / "config.yaml").write_text(
            'aliases:\n  "@reviewer":\n    provider: claude\n    model: sonnet\n  "@verifier":\n    provider: claude\n    model: opus\n'
        )
        (self.cwd / ".archon" / "commands" / "team-rocket-grape-review.md").write_text(
            "---\ndescription: x\n---\n<!-- GENERATED -->\nreview Input: $ARGUMENTS\n"
        )
        self.fake = self.cwd / "claude"
        self.fake.write_text('#!/bin/sh\nprintf "%s\\n" "$@" > "$FAKE_OUT"\nprintf "STDIN:" >> "$FAKE_OUT"; cat >> "$FAKE_OUT"\n')
        self.fake.chmod(self.fake.stat().st_mode | stat.S_IXUSR)
        self.out = self.cwd / "args.txt"

    def run_script(self, *args, **env):
        e = dict(os.environ, CLAUDE_BIN_PATH=str(self.fake), FAKE_OUT=str(self.out), **env)
        e.pop("TR_VERIFIER_MODEL", None) if "TR_VERIFIER_MODEL" not in env else None
        return subprocess.run(["sh", str(SCRIPT), *args], cwd=self.cwd, env=e, capture_output=True, text=True)

    def test_runs_the_verifier_alias_model_with_the_prompt_and_arguments(self):
        r = self.run_script("S-1", "kiro-1.4", "review")
        self.assertEqual(r.returncode, 0, r.stderr)
        args = self.out.read_text().splitlines()
        self.assertEqual(args[args.index("--model") + 1], "opus")  # the @verifier alias, not @reviewer's sonnet
        self.assertIn("STDIN:review Input: S-1 kiro-1.4 review", self.out.read_text())
        self.assertEqual(args[-1].startswith("STDIN:") or "STDIN:" in self.out.read_text(), True)
        self.assertNotIn("review Input", self.out.read_text().split("STDIN:")[0])  # never an argument after --allowedTools
        self.assertNotIn("GENERATED", self.out.read_text())

    def test_refuses_a_bad_mode_and_a_missing_alias(self):
        self.assertEqual(self.run_script("S-1", "t", "approve").returncode, 2)
        (self.cwd / ".archon" / "config.yaml").write_text("aliases: {}\n")
        r = self.run_script("S-1", "t", "review")
        self.assertEqual(r.returncode, 1)
        self.assertIn("no @verifier model", r.stderr)

    def test_refuses_a_provider_it_cannot_run(self):
        r = self.run_script("S-1", "t", "review", TR_VERIFIER_PROVIDER="codex")
        self.assertEqual(r.returncode, 1)
        self.assertIn("not supported", r.stderr)


if __name__ == "__main__":
    unittest.main()
