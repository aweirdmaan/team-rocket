"""The Timeline UI (interfaces/kirocrew/ui) is the KiroCrew Story Board's screens, standing alone: every string key
must exist in the bundled catalog, and the committed bundle must run in a browser."""
import json
import re
import unittest
from pathlib import Path

APP = Path(__file__).resolve().parent.parent / "interfaces" / "kirocrew"
UI = APP / "ui"


class BoardUi(unittest.TestCase):
    def test_every_ui_string_key_is_in_the_catalog(self):
        cat = json.loads((UI / "src/host/en.json").read_text(encoding="utf-8"))
        keys = set()
        for p in [f for f in list((UI / "src/board").glob("*.ts*")) + list((UI / "src/host").glob("*.ts*")) if ".test." not in f.name]:
            keys |= set(re.findall(r"""['"]((?:apps\.board|pages\.aidlc\.\w+)\.[a-z0-9_]+)['"]""", p.read_text(encoding="utf-8")))
        missing = sorted(k for k in keys if k not in cat and f"{k}_other" not in cat)
        self.assertEqual(missing, [])

    def test_bundle_has_no_node_globals(self):
        # A browser has no `process`; a bundled dependency that reads process.env.NODE_ENV breaks the page.
        bundle = (UI / "dist" / "index.mjs").read_text(encoding="utf-8")
        self.assertNotIn("process.env", bundle)

    def test_the_screens_call_this_apps_board_routes(self):
        api = (UI / "src/board/boardApi.ts").read_text(encoding="utf-8")
        self.assertIn("const CORE_API_BASE = '/api/apps/team-rocket/board'", api)
        self.assertEqual(re.findall(r"/api/apps/(?!team-rocket/board)[\w-]+", api), [])

    def test_the_app_ships_the_attribution_for_the_files_it_took_from_kirocrew(self):
        self.assertTrue((APP / "LICENSE-APACHE-2.0").is_file())
        notice = (APP / "NOTICE").read_text(encoding="utf-8")
        for name in ("DagView.tsx", "theme.css"):
            self.assertIn(name, notice)
            self.assertTrue(list(UI.rglob(name)))


if __name__ == "__main__":
    unittest.main()


class AgentToolsTest(unittest.TestCase):
    def test_agents_get_a_shell_and_file_tools(self):
        import json
        from pathlib import Path
        for f in (Path(__file__).resolve().parent.parent / "interfaces/kirocrew/agents").glob("*.json"):
            spec = json.loads(f.read_text())
            tools = spec["tools"]
            for t in ("execute_bash", "fs_write"):
                self.assertIn(t, spec["allowedTools"], f"{f.name}: {t} would prompt and stall the pipeline")
            for t in ("execute_bash", "fs_read", "fs_write"):
                self.assertIn(t, tools, f"{f.name} lacks {t}: its turns could not run tr/bd")


class ChatAgentsTest(unittest.TestCase):
    def test_every_agent_the_story_chats_menu_can_start_is_declared_for_chat_launch(self):
        import json
        src = (UI / "src" / "board" / "StoryChats.tsx").read_text(encoding="utf-8")
        used = set(re.findall(r"'([a-z-]+)'", re.search(r"const AGENTS = \[(.*?)\]", src).group(1)))
        used.add(re.search(r"const NORMAL_AGENT = '([a-z-]+)'", src).group(1))
        declared = set(json.loads((APP / "app.json").read_text())["permissions"]["chatLaunch"]["agents"])
        self.assertEqual(used - declared, set(), "the host refuses a chat with an agent the manifest does not declare")


class PipelineStagesTest(unittest.TestCase):
    def test_every_step_has_an_sdlc_label_and_sits_in_exactly_one_stage(self):
        import json
        d = json.loads((APP / "backend" / "pipeline.json").read_text())  # the nodes the board runs
        g = d["graph"]
        steps = set(d["plan"]) | set(d["build"]) | set(g["extra"])
        staged = [s for st in g["stages"] for s in st["steps"]]
        self.assertEqual(sorted(staged), sorted(steps), "each step belongs to one stage")
        self.assertEqual(set(g["labels"]), steps)
        self.assertTrue(all(v.strip() for v in g["labels"].values()))
