import unittest
from unittest import mock

from circleai import ask, context, decisions, mail, memory, privacy
from circleai.notes import Refused

from .test_memory import DANIEL, LUKAS, MAYA, OPEN, Case, Model, Orbit, note
from .test_shares import base_app


class Comments(Orbit):
    comments = ["The vendor is Acme"]

    def __call__(self, path, method="GET", body=None):
        if path.split("?")[0].endswith("/comments"):
            return {"items": [{"body": text} for text in self.comments], "next_cursor": None}
        if "/members" in path:
            return {"items": [{"user_id": "maya", "role": "owner", "email": "maya@x.example"},
                              {"user_id": "daniel", "role": "member", "email": "daniel@x.example"}],
                    "next_cursor": None}
        return super().__call__(path, method, body)


class More(Case):
    def test_table_cells_are_read(self):
        table = {"type": "table", "content": {"type": "tableContent", "rows": [
            {"cells": [[{"type": "text", "text": "Vendor"}], {"type": "tableCell", "content": [{"type": "text", "text": "Acme"}]}]}]}}
        self.assertEqual(list(memory.block_texts([table])), ["Vendor | Acme"])

    def test_task_comments_are_searched(self):
        orbit = Comments()
        orbit.tasks = {"p1": [{"id": "t1", "title": "Booking", "status_id": "s1", "updated_at": "2026-12-01"}]}
        hits = memory.find(self.db, MAYA, "p1", "vendor", orbit, "/base", OPEN)["hits"]
        self.assertIn("The vendor is Acme", [hit["text"] for hit in hits])

    def test_search_without_a_model_reads_decisions_tasks_and_context_rules(self):
        decisions.add(self.db, MAYA, "p1", {"title": "Pay by card", "why": "Idempotency keys stop double charges"}, "Maya", OPEN)
        context.add(self.db, MAYA, "p1", {"text": "Every call goes through the Gateway", "section": "rules"}, "Maya", OPEN)
        orbit = Orbit()
        orbit.tasks = {"p1": [{"id": "t1", "title": "Booking", "description": "Needs a webhook endpoint", "status_id": "s1", "updated_at": "2026-12-01"}]}
        for words, kind in (("idempotency", "Decisions"), ("GATEWAY", "Context"), ("webhook", "Tasks"), ("decisions", "Decisions")):
            hits = memory.find(self.db, MAYA, "p1", words, orbit, "/base", OPEN)["hits"]
            self.assertIn(kind, [hit["kind"] for hit in hits], words)

    def test_a_note_is_found_by_its_title_and_private_ones_only_by_their_reader(self):
        note(self.db, "n1", ["Linh sends the quote"], title="Project kickoff")
        note(self.db, "n2", ["Budget talk"], named=0, title="Kickoff prep")
        note(self.db, "n3", ["Notes to self"], kind="voice_memo", title="Kickoff nerves")
        titles = lambda reader: sorted({hit["title"] for hit in memory.find(
            self.db, reader, "p1", "kickoff", Orbit(), "/base", OPEN)["hits"]})
        self.assertEqual(titles(MAYA), ["Kickoff nerves", "Kickoff prep", "Project kickoff"])
        self.assertEqual(titles(DANIEL), ["Kickoff prep", "Project kickoff"])

    def test_questions_are_counted_by_kind_for_admins(self):
        note(self.db, "n1", ["The budget is five"])
        self.use()
        ask.ask(self.db, MAYA, "p1", {"question": "budget", "kind": "research"}, self.orbit, "/base", OPEN, lambda job: None)
        found = privacy.summary(self.db, MAYA)
        self.assertEqual([(row["kind"], row["n"]) for row in found["questions"]], [("research", 1)])
        self.assertEqual(found["memory_projects"], 1)
        self.assertNotIn("questions", privacy.summary(self.db, DANIEL))

    def test_asking_for_access_mails_the_admins_once_a_day(self):
        base_app(self).execute("INSERT INTO projects VALUES ('p9', 'w1', NULL)")
        self.db.execute("INSERT INTO settings (workspace_id, data) VALUES ('w1', ?)",
                        ('{"mail": {"key": "k", "from": "a@x.example", "app_url": "https://app.example"}}',))
        with mock.patch.object(mail, "send") as send:
            for _ in range(2):
                self.assertEqual(privacy.ask_access(self.db, DANIEL, "p9", "Daniel", Comments(), lambda job: job()), {"sent": True})
            self.assertEqual(send.call_count, 1)
            self.assertEqual(send.call_args.args[1], "maya@x.example")
            self.assertIn("https://app.example/projects/p9", send.call_args.args[3])
            with self.assertRaises(Refused):
                privacy.ask_access(self.db, LUKAS, "p9", "Lukas", Comments(), lambda job: job())


class BigProject(unittest.TestCase):
    def test_a_search_does_not_read_the_comments_of_300_tasks_one_after_another(self):
        import threading
        import time
        from circleai.db import connect
        from circleai.readers import Reader
        db, running, most, lock = connect(":memory:"), [0], [0], threading.Lock()

        def orbit(path, method="GET", body=None):
            path = path.split("?")[0]
            if path.endswith("/statuses"):
                return {"items": [{"id": "s1", "name": "Todo", "category": "unstarted"}], "next_cursor": None}
            if path.endswith("/tasks"):
                return {"items": [{"id": f"t{n}", "title": f"Gateway task {n}", "status_id": "s1"} for n in range(300)], "next_cursor": None}
            if path.endswith("/comments"):
                with lock:
                    running[0] += 1
                    most[0] = max(most[0], running[0])
                time.sleep(0.01)
                with lock:
                    running[0] -= 1
            return {"items": [], "next_cursor": None}

        found = memory.find(db, Reader("maya", "w1", "owner"), "p1", "gateway", orbit, "/b", lambda _: True)
        self.assertEqual(len(found["hits"]), memory.TOP)
        self.assertGreater(most[0], 1)


class SearchOverHttp(unittest.TestCase):
    def test_the_ask_page_search_finds_a_decision_a_rule_and_a_task_through_the_real_route(self):
        import json
        import threading
        import urllib.request
        from http.server import ThreadingHTTPServer
        from circleai import context, decisions
        from circleai.api import server
        from tests import test_permissions as base

        class Orbit(base.Fake):
            def do_GET(self):
                path = self.path.split("?")[0]
                if path.endswith("/statuses"):
                    return self.reply(200, {"items": [{"id": "s1", "name": "Todo", "category": "unstarted"}], "next_cursor": None})
                if path.endswith("/tasks"):
                    return self.reply(200, {"items": [{"id": "t1", "title": "Gateway timeout", "status_id": "s1", "updated_at": "2026-12-01T00:00:00Z"}], "next_cursor": None})
                super().do_GET()

        fake = ThreadingHTTPServer(("127.0.0.1", 0), Orbit)
        httpd = server(f"http://127.0.0.1:{fake.server_port}", 0)
        for each in (fake, httpd):
            threading.Thread(target=each.serve_forever, daemon=True).start()
            self.addCleanup(each.server_close)
            self.addCleanup(each.shutdown)
        decisions.add(httpd.memory, base.MAYA, "p1", {"title": "Gateway moves to phase 2"}, "Maya", base.OPEN)
        context.add(httpd.memory, base.MAYA, "p1", {"section": sorted(context.SECTIONS)[0], "text": "Gateway rules"}, "Maya", base.OPEN)
        request = urllib.request.Request(f"http://127.0.0.1:{httpd.server_port}/ai/workspaces/w1/projects/p1/search?q=gateway", headers={"Cookie": "session=maya"})
        with urllib.request.urlopen(request) as response:
            kinds = {hit["kind"] for hit in json.load(response)["hits"]}
        self.assertEqual(kinds, {"Decisions", "Context", "Tasks"})
        # a Context hit is titled by the entry's own first line, whole, with no section prefix
        titles = {hit["kind"]: hit["title"] for hit in json.load(urllib.request.urlopen(request))["hits"]}
        self.assertEqual(titles["Context"], "Gateway rules")


if __name__ == "__main__":
    unittest.main()
