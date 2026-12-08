import asyncio
import importlib.util
import json
import os
import subprocess
import sys
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

try:
    from aiohttp import web
    from aiohttp.test_utils import TestClient, TestServer
except ImportError:  # pragma: no cover
    web = None

ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "interfaces" / "kirocrew" / "backend"
routes = None
if web is not None:
    spec = importlib.util.spec_from_file_location("team_rocket_routes_under_test", BACKEND / "routes.py")
    routes = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = routes  # dataclasses resolve string annotations through sys.modules
    spec.loader.exec_module(routes)


class FakeTurns:
    def __init__(self):
        self.calls = []

    async def run(self, key, text, agent=""):
        self.calls.append((key, agent))
        step = text.split("skill team-rocket-")[1].split(".")[0]
        if step == "gather":  # the agent records the epic, as the gather skill says
            story = text.split("story=")[1].split(".")[0]
            routes.tr.set_story_field(Path(self.stories) / story, "beads_epic", "e1")
        return ""


class Ctx:
    def __init__(self, data, owner=True, turns=None):
        self.data_dir = data
        self._owner = owner
        if turns is not None:
            self.turns = turns

    async def require_owner(self, request, op):
        if not self._owner:
            return web.json_response({"code": "owner_only"}, status=403)
        return None

    def gateway_origin(self):
        return os.environ.get("TEST_GATEWAY_ORIGIN", "")

    async def app_token(self):
        return "tok"


@unittest.skipIf(web is None, "aiohttp not installed")
class RouteCase(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.data = Path(self.tmp.name)
        self.stories = self.data / "projects" / "default" / "work-items"
        self.turns = FakeTurns()
        self.turns.stories = self.stories
        self.turns.repo = self.data / "origin"
        self.turns.repo.mkdir()
        for argv in (
            ["git", "init", "-q"],
            ["git", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-q", "--allow-empty", "-m", "init"],
        ):
            subprocess.run(argv, cwd=self.turns.repo, check=True, capture_output=True)
        await self.start(Ctx(self.data, turns=self.turns))

    async def start(self, ctx):
        self.ctx = ctx
        app = web.Application()
        for r in routes.register_routes(ctx):
            app.router.add_route(r.method, r.path, self._bind(r.handler))
        self.client = TestClient(TestServer(app))
        await self.client.start_server()
        self.addAsyncCleanup(self.client.close)

    def _bind(self, handler):
        async def h(request):
            return await handler(request, self.ctx)

        return h

    async def post(self, path, body=None):
        r = await self.client.post(path, json=body or {})
        return r.status, await r.json()


class StoryTests(RouteCase):
    async def test_create_uses_a_jira_key_as_the_story_id_and_stores_the_input(self):
        status, body = await self.post("/stories", {"text": "Please do PROJ-42 soon"})
        self.assertEqual((status, body["story"]), (200, "PROJ-42"))
        self.assertIn("PROJ-42", (self.stories / "PROJ-42" / "input.md").read_text())
        self.assertIn("# PROJ-42 Please do soon", (self.stories / "PROJ-42" / "story.md").read_text())
        self.assertIn("title: Please do soon", (self.stories / "PROJ-42" / "story.md").read_text())

    async def test_create_refuses_a_story_that_already_exists_and_keeps_its_input(self):
        await self.post("/stories", {"text": "PROJ-7 first"})
        status, body = await self.post("/stories", {"text": "PROJ-7 second"})
        self.assertEqual((status, body["code"]), (409, "exists"))
        self.assertIn("first", (self.stories / "PROJ-7" / "input.md").read_text())

    async def test_create_records_the_repository_to_clone(self):
        await self.post("/stories", {"text": "PROJ-8 x", "repo": "/some/repo"})
        self.assertEqual((self.stories / "PROJ-8" / "repo-source").read_text().strip(), "/some/repo")

    async def test_list_and_get_show_open_questions_and_pipeline(self):
        await self.post("/stories", {"text": "PROJ-1 a thing"})
        (self.stories / "PROJ-1" / "planning" / "questions.md").write_text("## Q1 a\n> Answer:\n## Q2 b\n> Answer: x\n")
        listing = await (await self.client.get("/stories")).json()
        row = listing["stories"][0]
        self.assertEqual(row["questions"], {"total": 2, "open": ["Q1"]})
        self.assertEqual(row["pipeline"]["step"], "gather")
        self.assertFalse(row["approved"])
        got = await (await self.client.get("/stories/PROJ-1")).json()
        self.assertEqual([q["id"] for q in got["questionList"]], ["Q1", "Q2"])
        self.assertIn("story.md", got["files"])
        self.assertIn("planning/questions.md", got["files"])

    async def test_unknown_or_hostile_story_ids_are_not_found(self):
        self.assertEqual((await self.client.get("/stories/nope")).status, 404)
        self.assertEqual((await self.client.get("/stories/..%2Fetc")).status, 404)


class WriteTests(RouteCase):
    async def asyncSetUp(self):
        await super().asyncSetUp()
        await self.post("/stories", {"text": "PROJ-1 a thing"})
        self.d = self.stories / "PROJ-1"
        self.d.joinpath("planning", "questions.md").write_text("## Q1 a\n> Answer:\n")

    async def test_answering_closes_the_question_and_approval_still_needs_a_passing_plan(self):
        status, body = await self.post("/stories/PROJ-1/approve")
        self.assertEqual((status, body["code"]), (409, "not_approvable"))
        self.assertEqual((await self.post("/stories/PROJ-1/answers", {"question": "Q1", "answer": "yes"}))[0], 200)
        row = (await (await self.client.get("/stories")).json())["stories"][0]
        self.assertEqual(row["questions"], {"total": 1, "open": []})
        self.assertIn("> Answer: yes", (self.d / "planning" / "questions.md").read_text())
        status, body = await self.post("/stories/PROJ-1/approve")  # the plan gate, not the answer, refuses now
        self.assertEqual((status, body["code"]), (409, "not_approvable"))
        self.assertFalse(row["approved"])

    async def test_answer_to_an_unknown_question_is_404(self):
        status, body = await self.post("/stories/PROJ-1/answers", {"question": "Q9", "answer": "x"})
        self.assertEqual((status, body["code"]), (404, "no_question"))

    async def test_writes_are_refused_for_a_non_owner(self):
        await self.start(Ctx(self.data, owner=False, turns=self.turns))
        for path, body in (
            ("/stories/PROJ-1/approve", {}),
            ("/stories/PROJ-1/answers", {"question": "Q1", "answer": "x"}),
            ("/stories/PROJ-1/pipeline", {"action": "play"}),
            ("/stories", {"text": "x"}),
        ):
            self.assertEqual((await self.post(path, body))[0], 403, path)

    async def test_writes_fail_closed_on_a_host_without_the_owner_gate(self):
        ctx = Ctx(self.data, turns=self.turns)
        ctx.require_owner = None
        await self.start(ctx)
        self.assertEqual((await self.post("/stories/PROJ-1/approve"))[0], 403)


class PipelineTests(RouteCase):
    async def test_play_runs_the_plan_in_the_background_and_a_missing_review_stops_it_for_a_person(self):
        await self.post("/stories", {"text": "PROJ-1 a thing", "repo": str(self.turns.repo)})
        status, _ = await self.post("/stories/PROJ-1/pipeline", {"action": "play"})
        self.assertEqual(status, 200)
        await routes._tasks["PROJ-1"]
        row = (await (await self.client.get("/stories")).json())["stories"][0]
        # The fake agents write no challenge.md, so the real challenge gate refuses at reconcile.
        self.assertEqual((row["pipeline"]["state"], row["pipeline"]["step"]), ("needs_human", "reconcile"))
        self.assertEqual({a for _, a in self.turns.calls}, {"meowth", "jessie"})
        self.assertTrue((self.data / "projects" / "default" / "repos" / "PROJ-1" / ".git").exists())

    async def test_review_round_needs_a_pr_and_the_owner_and_records_its_state(self):
        await self.post("/stories", {"text": "PROJ-9 x"})
        self.assertEqual((await self.post("/stories/PROJ-9/reviews", {}))[0], 400)
        status, _ = await self.post("/stories/PROJ-9/reviews", {"pr": "https://example/pr/1"})
        self.assertEqual(status, 200)
        await routes._tasks["PROJ-9#review"]
        got = await (await self.client.get("/stories/PROJ-9")).json()
        self.assertEqual({a for _, a in self.turns.calls}, {"meowth", "james"})
        self.assertEqual(got["reviewRound"]["state"], "needs_human")  # no epic recorded, so the gate refuses
        await self.start(Ctx(self.data, owner=False, turns=self.turns))
        self.assertEqual((await self.post("/stories/PROJ-9/reviews", {"pr": "u"}))[0], 403)

    async def test_a_running_state_with_no_live_task_is_reported_as_interrupted(self):
        await self.post("/stories", {"text": "PROJ-5 x"})
        (self.stories / "PROJ-5" / "pipeline-state.json").write_text(
            json.dumps({"state": "running", "step": "design", "reason": ""})
        )
        row = [s for s in (await (await self.client.get("/stories")).json())["stories"] if s["id"] == "PROJ-5"][0]
        self.assertEqual((row["pipeline"]["state"], row["pipeline"]["step"], row["pipeline"]["running"]), ("paused", "design", False))

    async def test_play_without_agent_turns_says_so(self):
        await self.start(Ctx(self.data, turns=None))
        await self.post("/stories", {"text": "PROJ-2 x"})
        status, body = await self.post("/stories/PROJ-2/pipeline", {"action": "play"})
        self.assertEqual((status, body["code"]), (501, "no_turns"))

    async def test_bad_action_is_rejected(self):
        await self.post("/stories", {"text": "PROJ-3 x"})
        self.assertEqual((await self.post("/stories/PROJ-3/pipeline", {"action": "explode"}))[0], 400)


class ProposalTests(RouteCase):
    def setUp(self):
        self.lessons = []

        outer = self

        class H(BaseHTTPRequestHandler):
            def log_message(self, *a):
                pass

            def do_POST(self):
                n = int(self.headers["Content-Length"])
                outer.lessons.append((self.path, self.headers.get("Cookie"), json.loads(self.rfile.read(n))))
                self.send_response(200)
                self.send_header("Content-Length", "0")
                self.end_headers()

        self.srv = HTTPServer(("127.0.0.1", 0), H)
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.addCleanup(self.srv.server_close)
        self.addCleanup(self.srv.shutdown)
        os.environ["TEST_GATEWAY_ORIGIN"] = f"http://127.0.0.1:{self.srv.server_port}"
        self.addCleanup(os.environ.pop, "TEST_GATEWAY_ORIGIN", None)
        self.stub = Path(tempfile.mkdtemp()) / "bd"
        self.log = self.stub.parent / "log"
        self.stub.write_text(
            "#!/bin/sh\n"
            'echo "$@" >> "' + str(self.log) + '"\n'
            'if [ "$1" = list ]; then echo \'[{"id":"p1","status":"open","title":"Prefer exact asserts","description":"quoted"}]\'; fi\n'
        )
        self.stub.chmod(0o755)
        os.environ["TR_BD"] = str(self.stub)
        self.addCleanup(os.environ.pop, "TR_BD", None)

    async def test_list_shows_open_proposals(self):
        got = await (await self.client.get("/proposals")).json()
        self.assertEqual([p["id"] for p in got["proposals"]], ["p1"])

    async def test_approve_saves_a_native_lesson_then_closes_the_issue(self):
        status, _ = await self.post("/proposals/p1/approve")
        self.assertEqual(status, 200)
        path, cookie, body = self.lessons[0]
        self.assertEqual(path, "/api/lessons")
        self.assertEqual(body["rule"], "Prefer exact asserts")
        self.assertTrue(cookie.endswith("=tok"))
        self.assertIn("close p1 --reason=approved by owner", self.log.read_text())

    async def test_reject_closes_without_saving_a_lesson(self):
        self.assertEqual((await self.post("/proposals/p1/reject"))[0], 200)
        self.assertEqual(self.lessons, [])
        self.assertIn("close p1 --reason=rejected by owner", self.log.read_text())

    async def test_unknown_proposal_is_404_and_closes_nothing(self):
        self.assertEqual((await self.post("/proposals/zzz/approve"))[0], 404)
        self.assertNotIn("close", self.log.read_text())


if __name__ == "__main__":
    unittest.main()
