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


if __name__ == "__main__":
    unittest.main()
