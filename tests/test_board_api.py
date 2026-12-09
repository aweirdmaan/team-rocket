"""The Timeline screens' API (/board/*), served from team-rocket stories."""
import unittest

from test_routes import RouteCase, routes, web  # noqa: F401

if web is None:  # pragma: no cover
    raise unittest.SkipTest("aiohttp is not installed")

B = "/board"


class BoardCase(RouteCase):
    async def new(self, story="PROJ-1", **extra):
        status, _ = await self.post("/stories", {"text": f"{story} build a thing", **extra})
        self.assertEqual(status, 200)

    async def questions(self, text):
        (self.stories / "PROJ-1" / "planning").mkdir(parents=True, exist_ok=True)
        (self.stories / "PROJ-1" / "planning" / "questions.md").write_text(text)

    async def get(self, path):
        r = await self.client.get(B + path)
        return r.status, await r.json()


class ListingTests(BoardCase):
    async def test_phases_are_the_v3_steps_including_the_amigos_and_the_build_gates(self):
        _, body = await self.get("/phases")
        steps = body["phases"][0]["tasks"]
        self.assertEqual(body["phases"][0]["key"], "pipeline")
        for s in ("amigo-product", "amigo-dev", "amigo-test", "amigos-answer", "handover", "implement", "wrap-up"):
            self.assertIn(s, steps)
        self.assertNotIn("rocket-ideate", steps)

    async def test_stories_map_to_board_rows_with_a_project_so_the_screen_is_not_empty(self):
        await self.new()
        _, body = await self.get("/stories")
        row = body["stories"][0]
        self.assertEqual((row["id"], row["phase"], row["epic_id"]), ("PROJ-1", "pipeline", "PROJ-1"))
        self.assertEqual(body["project_paths"], ["default"])
        self.assertIsNone(row["start_date"])
        self.assertFalse(row["pending_open_questions"])

    async def test_history_marks_steps_before_the_current_one_completed(self):
        await self.new()
        (self.stories / "PROJ-1" / "pipeline-state.json").write_text('{"state": "needs_human", "step": "design", "reason": "x"}')
        _, body = await self.get("/stories/PROJ-1/history")
        by = {h["task_key"]: h["status"] for h in body["history"] + [body["current_run"]]}
        self.assertEqual((by["gather"], by["analyze"], by["design"]), ("completed", "completed", "gate_failed"))
        self.assertNotIn("critique", by)
        self.assertEqual(body["current_run"]["task_key"], "design")
        self.assertNotIn("design", [h["task_key"] for h in body["history"]])  # the screen adds current_run: no duplicate try

    async def test_each_agent_turn_is_its_own_try_with_a_readable_log(self):
        import json
        await self.new()
        (self.stories / "PROJ-1" / "pipeline-state.json").write_text('{"state": "needs_human", "step": "gather", "reason": "x"}')
        run = self.data / "runs" / "PROJ-1"
        run.mkdir(parents=True)
        rows = [{"n": 1, "step": "gather", "agent": "meowth", "event": "start", "at": "t1"},
                {"n": 1, "step": "gather", "event": "end", "status": "completed", "reply": "first reply", "at": "t2"},
                {"n": 2, "step": "gather", "agent": "meowth", "event": "start", "at": "t3"},
                {"n": 2, "step": "gather", "event": "end", "status": "failed", "error": "boom", "at": "t4"}]
        (run / "turns.jsonl").write_text("\n".join(json.dumps(r) for r in rows))
        _, body = await self.get("/stories/PROJ-1/history")
        tries = [h for h in body["history"] + [body["current_run"]] if h["task_key"] == "gather"]
        self.assertEqual([(h["iteration"], h["task_id"]) for h in tries], [(0, "gather:0"), (1, "gather:1")])
        _, first = await self.get("/stories/PROJ-1/log?task_id=gather:0")
        self.assertIn("first reply", first["text"])
        _, second = await self.get("/stories/PROJ-1/log?task_id=gather:1")
        self.assertIn("FAILED: boom", second["text"])
        self.assertEqual((await self.get("/stories/PROJ-1/log?task_id=nope:9"))[1], {"running": False, "text": ""})

    async def test_a_step_no_agent_ran_says_why_the_pipeline_stopped(self):
        await self.new()
        (self.stories / "PROJ-1" / "pipeline-state.json").write_text('{"state": "needs_human", "step": "gather", "reason": "cannot prepare the repository: nope"}')
        _, body = await self.get("/stories/PROJ-1/history")
        self.assertEqual(body["current_run"]["task_id"], "gather:-")
        _, log = await self.get("/stories/PROJ-1/log?task_id=gather:-")
        self.assertIn("No agent ran for gather", log["text"])
        self.assertIn("cannot prepare the repository: nope", log["text"])

    async def test_a_tilde_repo_is_stored_as_an_absolute_path(self):
        import os
        await self.new(repo="~/work/x")
        self.assertEqual((self.stories / "PROJ-1" / "repo-source").read_text().strip(), os.path.expanduser("~/work/x"))

    async def test_the_leveled_log_is_served_filtered_by_step_and_try(self):
        import json
        await self.new()
        run = self.data / "runs" / "PROJ-1"
        run.mkdir(parents=True)
        rows = [{"at": "t1", "level": "info", "step": "gather", "try": 0, "msg": "a"},
                {"at": "t2", "level": "error", "step": "gather", "try": 1, "msg": "b"},
                {"at": "t3", "level": "warn", "step": "gather", "try": None, "msg": "step-wide"},
                {"at": "t4", "level": "info", "step": "groom", "try": 0, "msg": "other step"}]
        (run / "log.jsonl").write_text("\n".join(json.dumps(r) for r in rows))
        _, all_ = await self.get("/stories/PROJ-1/logs")
        self.assertEqual([e["msg"] for e in all_["entries"]], ["a", "b", "step-wide", "other step"])
        _, step = await self.get("/stories/PROJ-1/logs?step=gather")
        self.assertEqual([e["msg"] for e in step["entries"]], ["a", "b", "step-wide"])
        _, one = await self.get("/stories/PROJ-1/logs?step=gather&try=1")
        self.assertEqual([e["msg"] for e in one["entries"]], ["b", "step-wide"])
        self.assertEqual((await self.get("/stories/nope/logs"))[0], 404)

    async def test_a_line_belongs_to_the_turn_that_was_current_when_it_was_written_whatever_its_stored_try(self):
        import json
        await self.new()
        run = self.data / "runs" / "PROJ-1"
        run.mkdir(parents=True)
        turn = lambda n, ev, at, **x: {"n": n, "step": "implement", "event": ev, "at": at, **x}
        (run / "turns.jsonl").write_text("\n".join(json.dumps(r) for r in [
            turn(1, "start", "2026-12-08T10:00:00+00:00"), turn(1, "end", "2026-12-08T10:00:10+00:00", status="completed"),
            turn(1, "start", "2026-12-08T11:00:00+00:00"), turn(1, "end", "2026-12-08T11:00:10+00:00", status="completed"),
            turn(2, "start", "2026-12-08T12:00:00+00:00")]))
        line = lambda at, msg, try_: {"at": at, "level": "info", "step": "implement", "try": try_, "msg": msg}
        # every line carries the stale try 0, as logs written before tries were counted across runs did
        (run / "log.jsonl").write_text("\n".join(json.dumps(r) for r in [
            line("2026-12-08T10:00:00+00:00", "first start", 0), line("2026-12-08T10:00:10+00:00", "first reply", 0),
            line("2026-12-08T10:00:11+00:00", "first stop", None), line("2026-12-08T11:00:00+00:00", "second start", 0),
            line("2026-12-08T12:00:05+00:00", "third", 0)]))
        for k, want in ((0, ["first start", "first reply", "first stop"]), (1, ["second start"]), (2, ["third"])):
            _, body = await self.get(f"/stories/PROJ-1/logs?step=implement&try={k}")
            self.assertEqual([e["msg"] for e in body["entries"]], want, k)
        _, everything = await self.get("/stories/PROJ-1/logs?step=implement")
        self.assertEqual([e["try"] for e in everything["entries"]], [0, 0, 0, 1, 2])

    async def test_a_try_that_ended_in_a_stop_is_not_shown_as_completed(self):
        import json
        await self.new()
        d = self.stories / "PROJ-1"
        (d / "pipeline-state.json").write_text('{"state": "needs_human", "step": "implement", "reason": "PARKED"}')
        run = self.data / "runs" / "PROJ-1"
        run.mkdir(parents=True)
        turn = lambda ev, at, **x: {"n": 1, "step": "implement", "event": ev, "at": at, **x}
        (run / "turns.jsonl").write_text("\n".join(json.dumps(r) for r in [
            turn("start", "2026-12-08T10:00:00+00:00"), turn("end", "2026-12-08T10:00:10+00:00", status="completed"),
            turn("start", "2026-12-08T11:00:00+00:00"), turn("end", "2026-12-08T11:00:10+00:00", status="completed")]))
        ev = lambda at, level, msg: {"at": at, "level": level, "step": "implement", "try": None, "msg": msg}
        (run / "log.jsonl").write_text("\n".join(json.dumps(r) for r in [
            ev("2026-12-08T10:00:11+00:00", "warn", "needs_human: PARKED"), ev("2026-12-08T11:00:11+00:00", "warn", "needs_human: PARKED")]))
        _, body = await self.get("/stories/PROJ-1/history")
        _, listing = await self.get("/stories")
        tries = [r["status"] for r in body["history"] if r["task_key"] == "implement"] + [listing["stories"][0]["current_run"]["status"]]
        self.assertEqual(tries, ["gate_failed", "gate_failed"])

    async def test_an_older_run_without_a_leveled_log_still_shows_its_turns(self):
        import json
        await self.new()
        run = self.data / "runs" / "PROJ-1"
        run.mkdir(parents=True)
        rows = [{"n": 1, "step": "gather", "agent": "meowth", "event": "start", "at": "t1"},
                {"n": 1, "step": "gather", "event": "end", "status": "completed", "reply": "did it", "at": "t2"},
                {"n": 2, "step": "gather", "agent": "meowth", "event": "start", "at": "t3"},
                {"n": 2, "step": "gather", "event": "end", "status": "failed", "error": "boom", "at": "t4"}]
        (run / "turns.jsonl").write_text("\n".join(json.dumps(r) for r in rows))
        _, body = await self.get("/stories/PROJ-1/logs?step=gather&try=0")
        self.assertEqual([(e["level"], e["msg"]) for e in body["entries"]],
                         [("info", "meowth started turn 1"), ("info", "replied:\ndid it")])
        _, second = await self.get("/stories/PROJ-1/logs?step=gather&try=1")
        self.assertEqual(second["entries"][-1]["level"], "error")

    async def test_a_story_remembers_its_workspace(self):
        await self.new(workspace="crew-rocket", repo="/tmp/r")
        _, body = await self.get("/stories")
        self.assertEqual(body["stories"][0]["workspace"], "crew-rocket")
        self.assertEqual((self.stories / "PROJ-1" / "repo-source").read_text().strip(), "/tmp/r")

    async def test_a_finished_pipeline_is_the_done_phase(self):
        await self.new()
        (self.stories / "PROJ-1" / "pipeline-state.json").write_text('{"state": "done", "step": "dev-done", "reason": ""}')
        _, body = await self.get("/stories")
        self.assertEqual((body["stories"][0]["phase"], body["stories"][0]["current_run"]), ("done", None))

    async def test_unknown_story_is_404(self):
        self.assertEqual((await self.get("/stories/nope/detail"))[0], 404)
        self.assertEqual((await self.get("/stories/nope/history"))[0], 404)


class AnswerTests(BoardCase):
    async def test_open_questions_come_back_as_the_numbered_comment_the_answer_form_reads(self):
        await self.new()
        await self.questions("## Q1 first?\n> Answer:\n## Q2 second?\n> Answer: done\n## Q3 third?\n> Answer:\n")
        _, detail = await self.get("/stories/PROJ-1/detail")
        last = detail["comments"][-1]["text"]
        self.assertTrue(last.startswith("## OPEN QUESTIONS"))
        self.assertIn("1. Q1: first?", last)
        self.assertIn("2. Q3: third?", last)
        _, listing = await self.get("/stories")
        self.assertTrue(listing["stories"][0]["pending_open_questions"])

    async def test_the_numbered_answers_close_the_matching_questions(self):
        await self.new()
        await self.questions("## Q1 first?\n> Answer:\n## Q2 second?\n> Answer: done\n## Q3 third?\n> Answer:\n")
        status, _ = await self.post(f"{B}/stories/PROJ-1/comments",
                                    {"text": "Answers to the open questions:\n\n1. yes\n2. no\n  more"})
        self.assertEqual(status, 200)
        text = (self.stories / "PROJ-1" / "planning" / "questions.md").read_text()
        self.assertEqual(routes.tr.parse_questions(text)[0]["answer"], "yes")
        self.assertEqual(routes.tr.parse_questions(text)[2]["answer"], "no\nmore")

    async def test_an_answer_to_a_question_that_is_not_open_is_404_and_changes_nothing(self):
        await self.new()
        await self.questions("## Q1 first?\n> Answer:\n")
        status, _ = await self.post(f"{B}/stories/PROJ-1/comments", {"text": "Answers to the open questions:\n\n5. x"})
        self.assertEqual(status, 404)

    async def test_a_free_text_note_is_attached_to_the_epic_or_refused_never_dropped(self):
        await self.new()
        status, body = await self.post(f"{B}/stories/PROJ-1/comments", {"text": "use DeepEval instead"})
        self.assertIn(status, (200, 409))  # 200 when the tracker took it, 409 (no epic) otherwise
        if status == 409:
            self.assertEqual(body["code"], "no_epic")

    async def test_the_owners_notes_show_in_the_stories_thread_but_the_agents_do_not(self):
        await self.new()
        notes = [{"id": "a", "author": "owner", "text": "use DeepEval", "created_at": "2026-12-08T17:57:44Z"},
                 {"id": "b", "author": "Some Agent", "text": "DECISION: x", "created_at": "2026-12-08T17:31:36Z"}]
        original = routes.board_api.epic_notes
        routes.board_api.epic_notes = lambda host, ctx, d: ("tr-1", notes)
        self.addCleanup(setattr, routes.board_api, "epic_notes", original)
        _, detail = await self.get("/stories/PROJ-1/detail")
        texts = [c["text"] for c in detail["comments"]]
        self.assertIn("use DeepEval", texts)
        self.assertNotIn("DECISION: x", texts)

    async def test_writes_are_refused_for_a_non_owner(self):
        await self.new()
        await self.start(type(self.ctx)(self.data, owner=False, turns=self.turns))
        status, _ = await self.post(f"{B}/stories/PROJ-1/comments", {"text": "Answers to the open questions:\n\n1. x"})
        self.assertEqual(status, 403)
        status, _ = await self.post(f"{B}/stories/PROJ-1/run")
        self.assertEqual(status, 403)


class ApprovalTests(BoardCase):
    async def test_a_ready_plan_asks_for_approval_and_only_the_word_approve_approves(self):
        await self.new()
        (self.stories / "PROJ-1" / "pipeline-state.json").write_text('{"state": "awaiting_approval", "step": "approval", "reason": "ok"}')
        _, detail = await self.get("/stories/PROJ-1/detail")
        self.assertIn("Type APPROVE", detail["comments"][-1]["text"])
        status, body = await self.post(f"{B}/stories/PROJ-1/comments", {"text": "Answers to the open questions:\n\n1. maybe"})
        self.assertEqual((status, body["code"]), (400, "not_approved"))


class EditTests(BoardCase):
    async def test_schedule_and_title_edits_persist_beside_the_story_and_show_in_the_listing(self):
        await self.new()
        status, _ = await self.post(f"{B}/stories/PROJ-1/update", {"start_date": "2026-12-01", "due_date": "2026-12-09", "title": "Renamed", "story_points": 3})
        self.assertEqual(status, 200)
        _, body = await self.get("/stories")
        row = body["stories"][0]
        self.assertEqual((row["start_date"], row["due_date"], row["title"], row["story_points"]), ("2026-12-01", "2026-12-09", "Renamed", 3))

    async def test_dependencies_are_stored_and_removed(self):
        await self.new()
        await self.new("PROJ-2")
        await self.post(f"{B}/stories/PROJ-2/dependencies", {"depends_on_id": "PROJ-1"})
        self.assertEqual((await self.get("/stories"))[1]["stories"][1]["depends_on"], ["PROJ-1"])
        r = await self.client.delete(f"{B}/stories/PROJ-2/dependencies/PROJ-1")
        self.assertEqual(r.status, 200)
        self.assertEqual((await self.get("/stories"))[1]["stories"][1]["depends_on"], [])

    async def test_a_dependency_on_an_unknown_story_is_refused(self):
        await self.new()
        status, _ = await self.post(f"{B}/stories/PROJ-1/dependencies", {"depends_on_id": "nope"})
        self.assertEqual(status, 400)


class RunTests(BoardCase):
    async def test_run_starts_the_v3_pipeline(self):
        await self.new(repo=str(self.turns.repo))
        status, body = await self.post(f"{B}/stories/PROJ-1/run")
        self.assertEqual((status, body["ok"]), (200, True))
        await routes._tasks["PROJ-1"]
        self.assertEqual({a for _, a in self.turns.calls}, {"meowth", "jessie"})

    async def test_create_goes_through_the_same_gate_and_repo_handling(self):
        status, body = await self.post(f"{B}/stories", {"text": "PROJ-9 x", "repo": "/some/repo"})
        self.assertEqual((status, body["story"]), (200, "PROJ-9"))
        self.assertEqual((self.stories / "PROJ-9" / "repo-source").read_text().strip(), "/some/repo")


class ReplanArchiveTests(BoardCase):
    async def test_looping_to_planning_archives_the_plan_and_deletes_nothing(self):
        await self.new(repo=str(self.turns.repo))
        d = self.stories / "PROJ-1"
        (d / "planning").mkdir(exist_ok=True)
        (d / "planning" / "scope.md").write_text("# scope v1\n")
        (d / "planning" / "approval.md").write_text("APPROVED\n")
        (d / "pipeline-state.json").write_text('{"state": "needs_human", "step": "implement", "reason": ""}')
        await self.post(f"{B}/stories/PROJ-1/resume-planning")
        await routes._tasks["PROJ-1"]
        self.assertFalse((d / "planning" / "approval.md").exists())  # the old approval does not carry over to the new plan
        self.assertEqual((d / "planning" / "scope.md").read_text(), "# scope v1\n")  # still there to amend
        kept = list((d / "planning" / "history").glob("*/planning/scope.md"))
        self.assertEqual([k.read_text() for k in kept], ["# scope v1\n"])
        _, body = await self.get("/stories/PROJ-1/artifacts")
        self.assertTrue(any(a["group"] == "history" for a in body["artifacts"]))
        _, one = await self.get(f"/stories/PROJ-1/artifact?path=planning/history/{kept[0].parts[-3]}/planning/scope.md")
        self.assertEqual(one["text"], "# scope v1\n")


class TurnLogReplayTests(unittest.TestCase):
    def test_turns_with_a_repeated_number_from_replays_stay_separate(self):
        import json as _json, tempfile
        from pathlib import Path
        rows = [{"n": 1, "step": "implement", "event": "start"}, {"n": 1, "step": "implement", "event": "end", "status": "completed"},
                {"n": 1, "step": "implement", "event": "start"}, {"n": 1, "step": "implement", "event": "end", "status": "failed"},
                {"n": 2, "step": "implement", "event": "start"}]
        with tempfile.TemporaryDirectory() as t:
            (Path(t) / "turns.jsonl").write_text("\n".join(_json.dumps(r) for r in rows))
            turns = routes.board_api.read_turns(Path(t))
        self.assertEqual([x["status"] for x in turns], ["completed", "failed", "running"])


class ArtifactTests(BoardCase):
    async def test_the_plan_documents_are_listed_in_reading_order_and_readable(self):
        await self.new()
        d = self.stories / "PROJ-1"
        (d / "planning").mkdir(exist_ok=True)
        (d / "specs").mkdir(exist_ok=True)
        (d / "planning" / "design.md").write_text("# design\n")
        (d / "planning" / "scope.md").write_text("# scope\n")
        (d / "specs" / "spec.md").write_text("# spec\n")
        (d / "planning" / "notes.txt").write_text("not markdown")
        _, body = await self.get("/stories/PROJ-1/artifacts")
        names = [a["name"] for a in body["artifacts"]]
        self.assertEqual([n for n in names if n in ("scope", "design", "spec")], ["scope", "design", "spec"])
        self.assertNotIn("notes", names)
        _, one = await self.get("/stories/PROJ-1/artifact?path=planning/design.md")
        self.assertEqual(one["text"], "# design\n")

    async def test_only_the_work_items_own_documents_can_be_read(self):
        await self.new()
        for path in ("../../config.json", "planning/../story.md", "/etc/passwd", "pipeline-state.json", "planning/x/y.md"):
            r = await self.client.get(f"{B}/stories/PROJ-1/artifact", params={"path": path})
            self.assertEqual(r.status, 404, path)

    async def test_notes_are_empty_rather_than_an_error_when_the_story_has_no_epic(self):
        await self.new()
        _, body = await self.get("/stories/PROJ-1/notes")
        self.assertEqual(body["notes"], [])


class QuestionPauseTests(BoardCase):
    async def test_answering_the_last_question_resumes_a_plan_that_was_waiting_for_it(self):
        await self.new(repo=str(self.turns.repo))
        await self.questions("## Q1 first?\n> Answer:\n")
        (self.stories / "PROJ-1" / "pipeline-state.json").write_text(
            '{"state": "needs_human", "step": "challenge", "reason": "answer the open questions (Q1), then press Play"}')
        routes._tasks.pop("PROJ-1", None)
        status, _ = await self.post(f"{B}/stories/PROJ-1/comments", {"text": "Answers to the open questions:\n\n1. yes"})
        self.assertEqual(status, 200)
        self.assertIn("PROJ-1", routes._tasks)  # play was started

    async def test_a_half_answered_form_does_not_resume(self):
        await self.new(repo=str(self.turns.repo))
        await self.questions("## Q1 first?\n> Answer:\n## Q2 second?\n> Answer:\n")
        (self.stories / "PROJ-1" / "pipeline-state.json").write_text(
            '{"state": "needs_human", "step": "challenge", "reason": "answer the open questions (Q1, Q2), then press Play"}')
        routes._tasks.pop("PROJ-1", None)
        await self.post(f"{B}/stories/PROJ-1/comments", {"text": "Answers to the open questions:\n\n1. yes"})
        self.assertNotIn("PROJ-1", routes._tasks)


class ControlTests(BoardCase):
    async def test_pause_stops_a_story_the_pipeline_is_running(self):
        await self.new(repo=str(self.turns.repo))
        routes._pipelines.pop("PROJ-1", None)
        status, body = await self.post(f"{B}/stories/PROJ-1/pause")
        self.assertEqual((status, body["ok"]), (200, True))

    async def test_looping_back_to_implementation_restarts_at_the_approval_check(self):
        await self.new(repo=str(self.turns.repo))
        (self.stories / "PROJ-1" / "pipeline-state.json").write_text('{"state": "done", "step": "dev-done", "reason": ""}')
        status, _ = await self.post(f"{B}/stories/PROJ-1/resume-implementation")
        self.assertEqual(status, 200)
        await routes._tasks["PROJ-1"]
        state = routes.engine.Pipeline(self.stories / "PROJ-1", self.data / "runs" / "PROJ-1", None, routes.tr, routes.PIPELINE).read()
        self.assertEqual(state["step"], "approval")  # a story with no plan stops at the approval check, never at implement
        self.assertNotIn("gather", [c[0].split("-")[-2] for c in self.turns.calls])

    async def test_looping_back_to_planning_restarts_after_gather(self):
        await self.new(repo=str(self.turns.repo))
        (self.stories / "PROJ-1" / "pipeline-state.json").write_text('{"state": "done", "step": "dev-done", "reason": ""}')
        await self.post(f"{B}/stories/PROJ-1/resume-planning")
        await routes._tasks["PROJ-1"]
        self.assertTrue(self.turns.calls[0][0].startswith("team-rocket-PROJ-1-analyze"))

    async def test_a_loop_back_while_the_pipeline_runs_is_refused(self):
        await self.new(repo=str(self.turns.repo))

        class Alive:
            def done(self):
                return False

        routes._tasks["PROJ-1"] = Alive()
        try:
            status, body = await self.post(f"{B}/stories/PROJ-1/resume-implementation")
        finally:
            routes._tasks.pop("PROJ-1", None)
        self.assertEqual((status, body["code"]), (409, "running"))


class ChatTests(BoardCase):
    async def test_a_story_remembers_every_chat_started_about_it(self):
        await self.new()
        for key in ("team-rocket-proj-1-a", "team-rocket-proj-1-b"):
            status, _ = await self.post(f"{B}/stories/PROJ-1/chats", {"slot_key": key, "agent": "meowth", "title": key})
            self.assertEqual(status, 200)
        await self.post(f"{B}/stories/PROJ-1/chats", {"slot_key": "team-rocket-proj-1-a", "agent": "jessie", "title": "again"})
        _, detail = await self.get("/stories/PROJ-1/detail")
        self.assertEqual([c["slot_key"] for c in detail["chats"]], ["team-rocket-proj-1-b", "team-rocket-proj-1-a"])
        self.assertEqual(detail["chats"][-1]["agent"], "jessie")

    async def test_a_hostile_chat_key_is_refused(self):
        await self.new()
        status, _ = await self.post(f"{B}/stories/PROJ-1/chats", {"slot_key": "../x", "agent": "meowth"})
        self.assertEqual(status, 400)


if __name__ == "__main__":
    unittest.main()


class EnsureBeadsTest(unittest.TestCase):
    def test_initialises_once_without_littering(self):
        import shutil, tempfile
        from pathlib import Path
        if not shutil.which("bd"):
            self.skipTest("bd not installed")
        with tempfile.TemporaryDirectory() as d:
            data = Path(d) / "data"
            data.mkdir()
            beads = data / "beads"
            routes.ensure_beads(beads)
            self.assertTrue((beads / "metadata.json").exists())
            self.assertEqual(sorted(p.name for p in data.iterdir()), [".gitignore", "beads"])
            routes.ensure_beads(beads)  # idempotent


class TurnContextTest(unittest.TestCase):
    def test_spells_out_paths_and_the_tr_command(self):
        from pathlib import Path
        d = Path("/data/projects/default/work-items/S-1")
        text = routes.turn_context(d, Path("/data/projects"), Path("/data/beads"))
        self.assertIn(str(d), text)
        self.assertIn("export BEADS_DIR=/data/beads", text)
        self.assertIn("python3 ", text)
        self.assertIn("--root /data/projects --project default", text)
        self.assertIn("never the bare `tr`", text)
        self.assertIn("/data/runs/S-1/", text)
        scoped = routes.turn_context(d, Path("/data/projects"), Path("/data/beads"), Path("/data/projects/default/repos/S-1"))
        self.assertIn("/data/projects/default/repos/S-1", scoped)
        self.assertIn("Do not look anywhere else on this machine", scoped)


class ReplanContextTest(unittest.TestCase):
    def test_a_replanned_story_tells_the_agent_to_amend_the_archived_plan(self):
        import tempfile
        from pathlib import Path
        with tempfile.TemporaryDirectory() as t:
            d = Path(t) / "S-1"
            (d / "planning").mkdir(parents=True)
            (d / "planning" / "scope.md").write_text("x")
            plain = routes.turn_context(d, Path(t), Path(t) / "b")
            self.assertNotIn("REPLAN", plain)
            routes.tr.archive_plan(d, "20260101T000000Z")
            text = routes.turn_context(d, Path(t), Path(t) / "b")
            self.assertIn("REPLAN", text)
            self.assertIn("history/20260101T000000Z", text)
