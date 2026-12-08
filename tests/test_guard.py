import importlib.util
import json
import subprocess
import sys
import unittest
from pathlib import Path

GUARD = Path(__file__).resolve().parents[1] / "interfaces" / "claude" / "hooks" / "guard.py"
spec = importlib.util.spec_from_file_location("guard", GUARD)
guard = importlib.util.module_from_spec(spec)
spec.loader.exec_module(guard)


def bash(cmd):
    return {"tool_name": "Bash", "tool_input": {"command": cmd}}


class DecideTests(unittest.TestCase):
    def test_denies_the_spellings_an_agent_would_use(self):
        for cmd in (
            "python3 tr.py approve S-1",
            "python3 /plugins/x/bin/tr.py --root .team-rocket/stories approve S-1 --by me",
            "tr approve S-1",
            "cd repo && python3 bin/tr.py approve S-1",
            "echo done; tr approve S-1",
            'sh -c "python3 tr.py approve S-1"',
        ):
            self.assertIn("human's act", guard.decide(bash(cmd)), cmd)

    def test_allows_every_other_tr_command(self):
        for cmd in (
            "python3 tr.py gate approval S-1",
            "python3 tr.py status --epic e1",
            "python3 tr.py answer S-1 Q1 yes",
            "git commit -m 'approve the design'",
            "grep approve README.md",
            "ls",
        ):
            self.assertEqual(guard.decide(bash(cmd)), "", cmd)

    def test_ignores_other_tools(self):
        self.assertEqual(guard.decide({"tool_name": "Write", "tool_input": {"command": "tr approve S-1"}}), "")

    def test_cli_exit_codes(self):
        def run(stdin):
            return subprocess.run([sys.executable, str(GUARD)], input=stdin, capture_output=True, text=True)

        denied = run(json.dumps(bash("tr approve S-1")))
        self.assertEqual((denied.returncode, "human's act" in denied.stderr), (2, True))
        self.assertEqual(run(json.dumps(bash("ls"))).returncode, 0)
        self.assertEqual(run("not json").returncode, 0)


if __name__ == "__main__":
    unittest.main()
