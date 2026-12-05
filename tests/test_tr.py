import importlib.util
import json
import os
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("tr", ROOT / "core" / "tr" / "tr.py")
tr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tr)


def fake_bd(tasks, ready):
    def run(args):
        if args[0] == "list":
            return json.dumps(tasks)
        if args[0] == "ready":
            return json.dumps([t for t in tasks if t["id"] in ready])
        raise AssertionError(args)

    return run


def task(id, status, labels=()):
    return {"id": id, "status": status, "labels": list(labels)}


class StoryCase(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.d = tr.init_story(self.root, "PROJ-1", "title")

    def write(self, name, text):
        (self.d / name).write_text(text, encoding="utf-8")


class InitTests(StoryCase):
    def test_init_scaffolds_three_files_and_keeps_existing_edits(self):
        self.assertEqual(sorted(p.name for p in self.d.iterdir()), ["grapes.md", "questions.md", "story.md"])
        self.write("story.md", "mine")
        tr.init_story(self.root, "PROJ-1")
        self.assertEqual((self.d / "story.md").read_text(), "mine")

    def test_story_id_cannot_escape_the_root(self):
        with self.assertRaises(tr.GateFailure):
            tr.story_dir(self.root, "../x")


class ScaffoldTests(StoryCase):
    def test_a_fresh_story_passes_the_questions_gate(self):
        tr.gate_questions(self.d)

    def test_epic_is_read_from_story_md_and_refused_while_unset(self):
        with self.assertRaisesRegex(tr.GateFailure, "Beads epic"):
            tr.story_epic(self.d)
        self.write("story.md", "# s\n\n- Beads epic: proj-ab1\n- External id:\n")
        self.assertEqual(tr.story_epic(self.d), "proj-ab1")


class QuestionTests(StoryCase):
    def test_parse_reads_ids_text_and_multiline_answers(self):
        got = tr.parse_questions(
            "## Q1 first\nevidence\n> Answer: yes\nmore\n\n## ASK2 second\n> Answer:\n"
        )
        self.assertEqual([e["id"] for e in got], ["Q1", "ASK2"])
        self.assertEqual(got[0]["answer"], "yes\nmore")
        self.assertEqual(got[0]["text"], "first evidence")
        self.assertEqual(got[1]["answer"], "")

    def test_gate_fails_naming_every_unanswered_question(self):
        self.write("questions.md", "## Q1 a\n> Answer: ok\n## Q2 b\n> Answer:\n## ASK3 c\n")
        with self.assertRaisesRegex(tr.GateFailure, r"Q2, ASK3"):
            tr.gate_questions(self.d)

    def test_gate_passes_when_all_answered(self):
        self.write("questions.md", "## Q1 a\n> Answer: ok\n")
        tr.gate_questions(self.d)


class SetAnswerTests(StoryCase):
    def test_answer_replaces_the_blank_and_leaves_other_entries(self):
        self.write("questions.md", "# t\n\n## Q1 a\nevidence\n> Answer:\n\n## Q2 b\n> Answer: old\nmore\n\n## Q3 c\n")
        tr.set_answer(self.d, "Q1", "yes")
        tr.set_answer(self.d, "Q2", "new")
        tr.set_answer(self.d, "Q3", "third")
        got = {e["id"]: e["answer"] for e in tr.parse_questions((self.d / "questions.md").read_text())}
        self.assertEqual(got, {"Q1": "yes", "Q2": "new", "Q3": "third"})
        self.assertIn("evidence", (self.d / "questions.md").read_text())
        tr.gate_questions(self.d)

    def test_unknown_question_is_refused(self):
        with self.assertRaisesRegex(tr.GateFailure, "no question Q9"):
            tr.set_answer(self.d, "Q9", "x")


class ApprovalTests(StoryCase):
    def setUp(self):
        super().setUp()
        self.write("questions.md", "## Q1 a\n> Answer: ok\n")
        self.write("grapes.md", "## G1 do it\n")

    def test_no_approval_file_fails(self):
        with self.assertRaisesRegex(tr.GateFailure, "awaiting human approval"):
            tr.gate_approval(self.d)

    def test_approve_then_gate_passes(self):
        tr.approve(self.d, "amaan")
        tr.gate_approval(self.d)

    def test_editing_grapes_after_approval_invalidates_it(self):
        tr.approve(self.d, "amaan")
        self.write("grapes.md", "## G1 do it\n## G2 more\n")
        with self.assertRaisesRegex(tr.GateFailure, "changed after the approval"):
            tr.gate_approval(self.d)

    def test_cannot_approve_with_unanswered_question(self):
        self.write("questions.md", "## Q1 a\n> Answer:\n")
        with self.assertRaisesRegex(tr.GateFailure, "unanswered"):
            tr.approve(self.d, "amaan")

    def test_cannot_approve_empty_grapes(self):
        self.write("grapes.md", "  \n")
        with self.assertRaisesRegex(tr.GateFailure, "grapes.md"):
            tr.approve(self.d, "amaan")

    def test_unanswered_question_after_approval_fails_the_gate(self):
        tr.approve(self.d, "amaan")
        self.write("questions.md", "## Q1 a\n> Answer: ok\n## Q2 new\n> Answer:\n")
        with self.assertRaisesRegex(tr.GateFailure, "Q2"):
            tr.gate_approval(self.d)


class LoopStatusTests(unittest.TestCase):
    def status(self, tasks, ready):
        return tr.loop_status("e", fake_bd(tasks, ready))

    def test_continue_while_something_is_ready(self):
        state, counts = self.status([task("a", "open"), task("b", "closed")], ["a"])
        self.assertEqual((state, counts["open"], counts["closed"]), ("CONTINUE", 1, 1))

    def test_complete_when_everything_is_closed(self):
        self.assertEqual(self.status([task("a", "closed")], [])[0], "COMPLETE")

    def test_parks_when_only_blocked_work_remains(self):
        self.assertEqual(self.status([task("a", "closed"), task("b", "blocked")], [])[0], "PARKED")

    def test_parks_when_open_work_is_waiting_on_a_blocked_grape(self):
        self.assertEqual(self.status([task("a", "open"), task("b", "blocked")], [])[0], "PARKED")

    def test_ready_work_wins_over_a_blocked_sibling(self):
        self.assertEqual(self.status([task("a", "open"), task("b", "blocked")], ["a"])[0], "CONTINUE")

    def test_stuck_when_open_but_nothing_ready_and_nothing_blocked(self):
        self.assertEqual(self.status([task("a", "open")], [])[0], "STUCK")

    def test_accepts_the_wrapped_issues_shape(self):
        run = lambda args: json.dumps({"issues": [task("a", "closed")]})  # noqa: E731
        self.assertEqual(tr.loop_status("e", run)[0], "COMPLETE")


class GateTests(StoryCase):
    def test_grapes_closed_fails_on_blocked(self):
        with self.assertRaisesRegex(tr.GateFailure, "PARKED"):
            tr.gate_grapes_closed("e", fake_bd([task("a", "blocked")], []))

    def test_dev_done_names_open_review_subtasks(self):
        run = fake_bd([task("a", "closed"), task("R1", "open", ["review"])], ["R1"])
        with self.assertRaisesRegex(tr.GateFailure, r"R1 \[review:open\]"):
            tr.gate_dev_done(self.d, "e", run)

    def test_dev_done_fails_on_open_question_even_if_tasks_closed(self):
        self.write("questions.md", "## Q1 a\n")
        with self.assertRaisesRegex(tr.GateFailure, "Q1"):
            tr.gate_dev_done(self.d, "e", fake_bd([task("a", "closed")], []))

    def test_dev_done_passes_when_nothing_is_owed(self):
        tr.gate_dev_done(self.d, "e", fake_bd([task("a", "closed"), task("R1", "closed", ["review"])], []))


class BdRunnerTests(unittest.TestCase):
    def test_runner_targets_one_database_and_reports_failures(self):
        with tempfile.TemporaryDirectory() as tmp:
            stub = Path(tmp) / "bd"
            stub.write_text('#!/bin/sh\nif [ "$1" = fail ]; then echo boom >&2; exit 3; fi\necho "$BEADS_DIR"\n')
            stub.chmod(0o755)
            os.environ["TR_BD"] = str(stub)
            self.addCleanup(os.environ.pop, "TR_BD", None)
            self.assertEqual(tr.make_bd_runner("/db/one")(["x"]).strip(), "/db/one")
            with self.assertRaisesRegex(tr.GateFailure, "boom"):
                tr.make_bd_runner("/db/one")(["fail"])


class CliTests(StoryCase):
    def test_gate_exit_codes(self):
        self.write("questions.md", "## Q1 a\n")
        self.assertEqual(tr.run(["--root", str(self.root), "gate", "questions", "PROJ-1"]), 1)
        self.write("questions.md", "## Q1 a\n> Answer: ok\n")
        self.assertEqual(tr.run(["--root", str(self.root), "gate", "questions", "PROJ-1"]), 0)

    def test_status_prints_state_only_on_stdout(self):
        out = self.capture(lambda: tr.run(["status", "--epic", "e"], fake_bd([task("a", "closed")], [])))
        self.assertEqual(out, "COMPLETE\n")

    def capture(self, fn):
        import contextlib
        import io

        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            fn()
        return buf.getvalue()


class JiraTests(unittest.TestCase):
    seen = []

    @classmethod
    def setUpClass(cls):
        class H(BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def _send(self, obj, code=200):
                body = json.dumps(obj).encode()
                self.send_response(code)
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)

            def do_GET(self):
                if "/transitions" in self.path:
                    self._send({"transitions": [{"id": "31", "name": "Done"}]})
                elif "NOPE" in self.path:
                    self._send({}, 404)
                else:
                    self._send(
                        {
                            "key": "PROJ-1",
                            "fields": {
                                "summary": "S",
                                "status": {"name": "To Do"},
                                "description": {
                                    "type": "doc",
                                    "content": [{"type": "paragraph", "content": [{"type": "text", "text": "hello"}]}],
                                },
                            },
                        }
                    )

            def do_POST(self):
                n = int(self.headers["Content-Length"])
                JiraTests.seen.append((self.path, self.headers["Authorization"], json.loads(self.rfile.read(n))))
                self._send({})

        cls.srv = HTTPServer(("127.0.0.1", 0), H)
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()
        os.environ.update(
            JIRA_BASE_URL=f"http://127.0.0.1:{cls.srv.server_port}", JIRA_EMAIL="a@b.c", JIRA_API_TOKEN="tok"
        )

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()
        cls.srv.server_close()
        for k in ("JIRA_BASE_URL", "JIRA_EMAIL", "JIRA_API_TOKEN"):
            os.environ.pop(k, None)

    def setUp(self):
        JiraTests.seen.clear()

    def test_get_flattens_the_description(self):
        self.assertEqual(
            tr.jira_get("PROJ-1"),
            {"key": "PROJ-1", "summary": "S", "status": "To Do", "description": "hello"},
        )

    def test_comment_posts_adf_with_basic_auth(self):
        tr.jira_comment("PROJ-1", "one\n\ntwo")
        path, auth, body = self.seen[0]
        self.assertEqual(path, "/rest/api/3/issue/PROJ-1/comment")
        self.assertEqual(auth, "Basic YUBiLmM6dG9r")
        self.assertEqual([p["content"][0]["text"] for p in body["body"]["content"]], ["one", "two"])

    def test_transition_resolves_the_name_to_an_id(self):
        tr.jira_transition("PROJ-1", "done")
        self.assertEqual(self.seen[0][2], {"transition": {"id": "31"}})

    def test_unknown_transition_lists_the_options(self):
        with self.assertRaisesRegex(tr.GateFailure, r"\['Done'\]"):
            tr.jira_transition("PROJ-1", "Nope")

    def test_http_error_is_a_gate_failure(self):
        with self.assertRaisesRegex(tr.GateFailure, "HTTP 404"):
            tr.jira_get("NOPE-1")

    def test_missing_credentials_fail_before_any_request(self):
        saved = os.environ.pop("JIRA_API_TOKEN")
        self.addCleanup(os.environ.__setitem__, "JIRA_API_TOKEN", saved)
        with self.assertRaisesRegex(tr.GateFailure, "JIRA_API_TOKEN"):
            tr.jira_get("PROJ-1")


if __name__ == "__main__":
    unittest.main()
