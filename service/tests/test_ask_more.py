import unittest

from circleai import ask
from circleai.notes import Refused

from .test_memory import DANIEL, LUKAS, MAYA, OPEN, PRIYA, Case, Model, Orbit, note


class Members(Orbit):
    def __call__(self, path, method="GET", body=None):
        if "/members" in path:
            return {"items": [{"user_id": r.user_id, "role": r.role, "display_name": r.user_id.title()} for r in (MAYA, DANIEL, PRIYA, LUKAS)], "next_cursor": None}
        if method == "GET" and path.endswith("/tasks/f1"):
            return self.feature
        return super().__call__(path, method, body)


def reply(*sentences, **more):
    return {"sentences": [{"text": text, "sources": [1]} for text in sentences], **more}


class More(Case):
    def setUp(self):
        super().setUp()
        self.orbit = Members()
        note(self.db, "n1", ["The budget is five"])
        self.use()

    def later(self):
        self.jobs = []
        return self.jobs.append

    def start(self, later, reader=MAYA, **body):
        return ask.ask(self.db, reader, "p1", {"question": "What is the budget?", **body}, self.orbit, "/base", OPEN, later)["id"]

    def test_research_keeps_headings_and_gaps(self):
        Model.reply = {"sections": [{"heading": "Money", "sentences": [{"text": "It is five.", "sources": [1]}]}], "missing": ["Who pays."]}
        first = self.ask("What is the budget?")
        made = ask.deeper(self.db, MAYA, first["id"], self.orbit, "/base", OPEN, lambda job: job(self.db))
        found = self.answer(made["id"])
        self.assertEqual((found["kind"], found["state"]), ("research", "done"))
        self.assertEqual([(s["text"], s.get("heading"), s.get("gap")) for s in found["sentences"]],
                         [("It is five.", "Money", None), ("Who pays.", None, True)])

    def test_stop_keeps_the_late_reply_out(self):
        Model.reply = reply("It is five.")
        question_id = self.start(self.later())
        ask.stop(self.db, MAYA, question_id, OPEN)
        self.jobs[0](self.db)
        found = self.answer(question_id)
        self.assertEqual((found["state"], found["sentences"]), ("stopped", []))
        with self.assertRaises(Refused):
            ask.stop(self.db, MAYA, question_id, OPEN)

    def test_only_the_asker_may_stop_send_or_accept(self):
        question_id = self.start(self.later())
        for call in (lambda: ask.stop(self.db, DANIEL, question_id, OPEN),
                     lambda: ask.send(self.db, DANIEL, question_id, {"to": "priya"}, self.orbit, "/base", OPEN),
                     lambda: ask.accept(self.db, DANIEL, question_id, {"n": 0}, self.orbit, "/base", OPEN)):
            with self.assertRaises(Refused) as refused:
                call()
            self.assertEqual(refused.exception.status, 404)

    def test_send_checks_the_passages_for_that_person(self):
        note(self.db, "n2", ["The secret budget is nine"], "one_to_one", second="daniel")
        Model.reply = reply("It is five.")
        question_id = self.ask("What is the budget?")["id"]
        send = lambda to, **body: ask.send(self.db, MAYA, question_id, {"to": to, **body}, self.orbit, "/base", OPEN)
        self.assertEqual(send("priya"), {"check": "a private 1:1", "name": "Priya"})
        self.assertEqual(ask.listing(self.db, PRIYA, "p1", OPEN)["questions"], [])
        self.assertEqual(send("daniel"), {"sent": "Daniel"})
        Model.sent.clear()
        self.assertEqual(send("priya", rewrite=True), {"sent": "Priya"})
        self.assertNotIn("secret", str(Model.sent))
        got = ask.listing(self.db, PRIYA, "p1", OPEN)["questions"][0]
        self.assertEqual((got["sent_by"], self.answer(got["id"], PRIYA)["state"]), ("Maya", "done"))
        for to in ("lukas", "maya", "nobody"):
            with self.assertRaises(Refused):
                send(to)

    def test_suggested_work_becomes_a_task_only_when_accepted(self):
        Model.reply = {"tasks": [{"title": "Ask for the budget", "reason": "Nobody owns it.", "sources": [1]}, {"title": "Invented", "reason": "x", "sources": [99]},
                                 {"title": "Keep it", "reason": "It was said.", "sources": [1]}]}
        question_id = self.start(lambda job: job(self.db), kind="suggest", question="")
        rows = self.answer(question_id)["sentences"]
        self.assertEqual([row["title"] for row in rows], ["Ask for the budget", "Keep it"])
        self.assertEqual(self.orbit.written, [])
        made = ask.accept(self.db, MAYA, question_id, {"n": 0}, self.orbit, "/base", OPEN)
        method, path, body = self.orbit.written[0]
        self.assertEqual((method, path, body["title"], body["assignee_ids"]), ("POST", "/base/tasks", "Ask for the budget", ["maya"]))
        self.assertEqual(self.answer(question_id)["sentences"][0]["task_id"], made["task_id"])
        with self.assertRaises(Refused):
            ask.accept(self.db, MAYA, question_id, {"n": 0}, self.orbit, "/base", OPEN)
        ask.decline(self.db, MAYA, question_id, {"n": 1}, OPEN)
        self.assertTrue(self.answer(question_id)["sentences"][1]["declined"])

    def test_a_draft_uses_the_headings_of_its_template(self):
        Model.reply = {"sections": [{"heading": "Goal", "sentences": [{"text": "Spend five.", "sources": [1]}]}]}
        question_id = self.start(lambda job: job(self.db), kind="draft", question="PRD for Billing", headings=["Goal", "Scope"])
        self.assertIn("Goal", str(Model.sent))
        self.assertEqual(self.answer(question_id)["sentences"][0]["heading"], "Goal")


    def test_a_draft_enters_the_feature_doc_only_on_keep(self):
        Model.reply = {"sections": [{"heading": "Goal", "sentences": [{"text": "Spend five.", "sources": [1]}]}]}
        question_id = self.start(lambda job: job(self.db), kind="draft", question="PRD for Billing", headings=["Goal"], target="f1")
        self.orbit.feature = {"id": "f1", "project_id": "p1", "version": 3, "description": "Old words"}
        put = lambda **body: ask.put(self.db, MAYA, question_id, body, self.orbit, "/base", OPEN)
        self.assertEqual(put(), {"draft": "## Goal\nSpend five.", "task_id": "f1"})
        self.assertEqual(self.orbit.written, [])
        put(keep=True)
        self.assertEqual(self.orbit.written[0], ("PATCH", "/base/tasks/f1", {"expected_version": 3, "description": "Old words\n\n## Goal\nSpend five."}))
        self.orbit.feature["project_id"] = "p2"
        with self.assertRaises(Refused):
            put(keep=True)


if __name__ == "__main__":
    unittest.main()
