import json
import threading
import unicodedata
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from circleai import ask, memory, notes, providers
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

MAYA = Reader("maya", "w1", "owner")
DANIEL = Reader("daniel", "w1", "member")
PRIYA = Reader("priya", "w1", "member")
LUKAS = Reader("lukas", "w1", "guest")
OPEN = lambda project_id: project_id in ("p1", "p2")


class Model(BaseHTTPRequestHandler):
    """A fake local provider. `reply` is what /chat/completions answers, `sent` what reached it."""
    reply, sent, embeddings = {"sentences": []}, [], None

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        Model.sent.append((self.path, body))
        if self.path.endswith("/embeddings"):
            # 2 meanings: money and everything else
            found = Model.embeddings or {"data": [{"embedding": [1, 0] if "invoice" in text or "bill" in text else [0, 1]}
                                                  for text in body["input"]]}
        else:
            found = {"choices": [{"message": {"content": json.dumps(Model.reply)}}]}
        data = json.dumps(found).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, *args):
        pass


class Orbit:
    def __init__(self):
        self.tasks, self.pages, self.written = {}, [], []

    def __call__(self, path, method="GET", body=None):
        if method != "GET":
            self.written.append((method, path, body))
            return {"id": "new-page", "version": 1}
        if path.split("?")[0].endswith("/comments"):
            return {"items": [], "next_cursor": None}
        if path.endswith("/statuses"):
            return {"items": [{"id": "s1", "name": "Todo", "category": "unstarted"}]}
        if "/tasks?" in path:
            return {"items": self.tasks.get(path.split("project_id=")[1].split("&")[0], []), "next_cursor": None}
        if path.endswith("/milestones"):
            return {"items": []}
        if path.endswith("/teamspaces"):
            return {"items": [{"id": "ts1", "project_id": "p1"}]}
        if path.endswith("/pages"):
            return {"items": [{key: page[key] for key in ("id", "title", "teamspace_id", "private", "version", "updated_at")} for page in self.pages]}
        return next(page for page in self.pages if path.endswith(page["id"]))


def note(db, note_id, lines, kind="meeting", project="p1", second=None, named=1, title=None):
    db.execute("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by, second_person, names_confirmed) "
               "VALUES (?, 'w1', ?, ?, ?, 'maya', ?, ?)", (note_id, project, title or f"Note {note_id}", kind, second, named))
    db.execute("INSERT INTO jobs (note_id, state) VALUES (?, 'done')", (note_id,))
    db.executemany("INSERT INTO transcript_lines VALUES (?, ?, 'Speaker 1', ?, ?, ?)",
                   [(note_id, seq, seq * 10, seq * 10 + 5, text) for seq, text in enumerate(lines)])


class Case(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.model = ThreadingHTTPServer(("127.0.0.1", 0), Model)
        threading.Thread(target=cls.model.serve_forever, daemon=True).start()
        cls.url = f"http://127.0.0.1:{cls.model.server_port}/v1"

    @classmethod
    def tearDownClass(cls):
        cls.model.shutdown()
        cls.model.server_close()

    def setUp(self):
        self.db, self.orbit = connect(":memory:"), Orbit()
        Model.reply, Model.sent, Model.embeddings = {"sentences": []}, [], None

    def use(self, provider="local", **more):
        config = {"provider": provider, "base_url": self.url, "model": "fake", "key": None, **more}
        self.db.execute("INSERT OR REPLACE INTO settings (workspace_id, data) VALUES ('w1', ?)", (json.dumps({"language": config}),))

    def off(self, project="p1"):
        self.db.execute("INSERT INTO project_rules (workspace_id, project_id, ai) VALUES ('w1', ?, 'off')", (project,))

    def find(self, words, reader=MAYA, project="p1"):
        return [hit["text"] for hit in memory.find(self.db, reader, project, words, self.orbit, "/base", OPEN)["hits"]]

    def ask(self, question, reader=MAYA, project="p1"):
        made = ask.ask(self.db, reader, project, {"question": question}, self.orbit, "/base", OPEN, lambda job: job(self.db))
        return self.answer(made["id"], reader)

    def answer(self, question_id, reader=MAYA):
        return ask.view(self.db, reader, question_id, self.orbit, "/base", OPEN)


class Search(Case):
    def test_rights_are_checked_when_asked_and_1_project_only(self):
        note(self.db, "n1", ["The secret budget is 5"], "one_to_one", second="daniel")
        note(self.db, "n2", ["The budget of the other project"], project="p2")
        self.assertEqual([self.find("budget", who) for who in (MAYA, DANIEL, PRIYA)],
                         [["The secret budget is 5"], ["The secret budget is 5"], []])
        self.db.execute("UPDATE notes SET second_person = 'priya' WHERE id = 'n1'")
        self.assertEqual(self.find("budget", DANIEL), [])

    def test_guests_and_closed_projects_are_refused(self):
        for reader, project in ((LUKAS, "p1"), (MAYA, "p9")):
            with self.assertRaises(Refused):
                self.find("budget", reader, project)

    def test_vietnamese_matches_in_any_case(self):
        note(self.db, "n1", ["Đặt lịch khám cho bệnh nhân"])
        for words in ("ĐẶT LỊCH", "đặt lịch", unicodedata.normalize("NFD", "Bệnh Nhân")):
            self.assertEqual(len(self.find(words)), 1, words)
            self.assertEqual(len(notes.search(self.db, MAYA, words, OPEN)), 1, words)

    def test_tasks_docs_and_waiting_recordings(self):
        note(self.db, "n1", ["Reminders wait"], named=0)
        self.orbit.tasks["p1"] = [{"id": "t1", "title": "Write reminder copy", "status_id": "s1"}]
        self.orbit.pages = [{"id": "d1", "title": "SMS rules", "teamspace_id": "ts1", "private": False, "version": 1, "updated_at": "2026-12-01",
                             "content": [{"content": [{"text": "Reminders go out 24 hours before"}], "children": []}]}]
        self.assertEqual(len(self.find("reminder")), 2)
        seen = memory.view(self.db, MAYA, "p1", self.orbit, "/base", OPEN)
        counts = {row["kind"]: row["count"] for row in seen["rows"]}
        self.assertEqual((counts["Tasks"], counts["Docs"], counts["Meeting notes"], seen["waiting"]), (1, 1, 1, ["n1"]))

    def test_the_panel_lists_every_source_and_a_recording_shows_when_it_was_read(self):
        note(self.db, "n1", ["Reminders wait"])
        self.db.execute("UPDATE notes SET met_on = '2026-12-14', created_at = '2026-12-14T12:41:00Z'")
        self.orbit.tasks["p1"] = [{"id": f"t{n}", "title": f"Task {n}", "status_id": "s1"} for n in range(84)]
        rows = {row["kind"]: row for row in memory.view(self.db, MAYA, "p1", self.orbit, "/base", OPEN)["rows"]}
        self.assertEqual(len(rows["Tasks"]["sources"]), 84)
        self.assertEqual(rows["Meeting notes"]["last"], "2026-12-14T12:41:00Z")

    def test_features_and_their_sub_tasks_are_all_counted(self):
        features = [{"id": f"f{n}", "title": f"Feature {n}", "status_id": "s1"} for n in range(15)]
        children = [{"id": f"c{n}", "title": f"Child {n}", "status_id": "s1", "parent_task_id": f"f{n % 15}"} for n in range(144)]
        plain = [{"id": f"p{n}", "title": f"Plain {n}", "status_id": "s1"} for n in range(25)]
        self.orbit.tasks["p1"] = features + children + plain
        for task in features:
            self.db.execute("INSERT INTO feature_marks (workspace_id, task_id, project_id, marked_by) VALUES ('w1', ?, 'p1', 'u1')", (task["id"],))
        rows = {row["kind"]: row["count"] for row in memory.view(self.db, MAYA, "p1", self.orbit, "/base", OPEN)["rows"]}
        self.assertEqual((rows["Features"], rows["Tasks"]), (15, 169))

    def test_deleting_a_recording_deletes_its_passages(self):
        note(self.db, "n1", ["Budget line"])
        self.find("budget")
        kept = lambda: self.db.execute("SELECT COUNT(*) FROM memory_passages").fetchone()[0]
        self.assertEqual(kept(), 2)  # the line and the title
        self.db.execute("DELETE FROM transcript_lines WHERE note_id = 'n1'")
        self.assertEqual(kept(), 0)

    def test_meaning_through_the_provider_and_words_only_with_ai_off(self):
        note(self.db, "n1", ["Send the invoice on Friday", "Lunch is at noon"])
        self.use("openai")
        self.assertEqual(self.find("bill"), ["Send the invoice on Friday"])
        self.off()
        Model.sent = []
        self.assertEqual(self.find("bill"), [])
        self.assertEqual(self.find("invoice"), ["Send the invoice on Friday"])
        self.assertEqual(Model.sent, [])
        self.assertIsNone(self.db.execute("SELECT MAX(embedding) FROM memory_passages").fetchone()[0])


class LocalMeaning(Case):
    def test_an_embedding_model_name_turns_on_search_by_meaning_for_a_local_provider(self):
        note(self.db, "n1", ["Send the invoice on Friday", "Lunch is at noon"])
        self.use()
        self.assertEqual(self.find("bill"), [])
        self.use(embedding="nomic-embed-text")
        self.assertEqual(self.find("bill"), ["Send the invoice on Friday"])
        self.assertEqual({body["model"] for path, body in Model.sent if path.endswith("/embeddings")}, {"nomic-embed-text"})

    def test_search_goes_back_to_words_when_the_embeddings_call_fails(self):
        note(self.db, "n1", ["Send the invoice on Friday"])
        for name, found in (("broken", {"data": []}), ("unreadable", {"data": [{"embedding": "x"}]})):
            self.use(embedding=name)
            Model.embeddings = found
            self.assertEqual(self.find("invoice"), ["Send the invoice on Friday"], name)
            self.assertEqual(self.find("bill"), [], name)

    def test_the_admin_can_name_the_embedding_model(self):
        saved = providers.configure(self.db, MAYA, {"part": "language", "provider": "local", "base_url": self.url,
                                                    "model": "fake", "embedding": " nomic "}, server_owner=True)
        self.assertEqual(saved["language"]["embedding"], "nomic")


class Ask(Case):
    def setUp(self):
        super().setUp()
        note(self.db, "n1", ["Staff cannot test before the twenty-first", "The budget is 5"])
        self.use()

    def test_the_quote_comes_from_the_service(self):
        Model.reply = {"sentences": [{"text": "Staff test late.", "sources": [1], "quote": "made up words"},
                                     {"text": "They said so.", "sources": [1]}, {"text": "Invented.", "sources": [9]}]}
        seen = self.ask("Can staff test?")
        self.assertEqual((seen["state"], [s["text"] for s in seen["sentences"]], seen["removed"]),
                         ("done", ["Staff test late.", "They said so."], 1))
        self.assertEqual(seen["sources"][0]["text"], "Staff cannot test before the twenty-first")
        stored = str(self.db.execute("SELECT * FROM answers").fetchall())
        self.assertNotIn("made up", stored)
        self.assertNotIn("twenty-first", stored)

    def test_a_weak_answer_and_nothing_in_memory(self):
        Model.reply = {"sentences": [{"text": "Guess.", "sources": [7]}, {"text": "Staff.", "sources": [1]}]}
        seen = self.ask("Can staff test?")
        self.assertEqual((seen["state"], seen["sentences"], len(seen["sources"])), ("weak", [], 1))
        Model.sent = []
        self.assertEqual(self.ask("Zebra?")["state"], "nothing")
        self.assertEqual(Model.sent, [])

    def test_who_may_ask_and_read(self):
        with self.assertRaises(Refused):
            self.ask("Can staff test?", LUKAS)
        made = self.ask("Can staff test?")
        with self.assertRaises(Refused):
            self.answer(made["id"], PRIYA)
        self.off()
        with self.assertRaises(Refused):
            self.ask("Again?")
        self.assertEqual(self.answer(made["id"])["ai"], "off")

    def test_no_model_set(self):
        self.db.execute("DELETE FROM settings")
        with self.assertRaisesRegex(Refused, ""):
            self.ask("Can staff test?")
        self.assertEqual(memory.view(self.db, MAYA, "p1", self.orbit, "/base", OPEN)["ai"], "no_model")

    def test_a_deleted_source_removes_its_sentence(self):
        Model.reply = {"sentences": [{"text": "Staff test late.", "sources": [1]}]}
        made = self.ask("Can staff test?")
        self.db.execute("DELETE FROM transcript_lines")
        self.db.execute("DELETE FROM notes")
        seen = self.answer(made["id"])
        self.assertEqual((seen["sentences"], seen["deleted"]), ([], 1))

    def test_saving_writes_again_without_the_private_1_to_1(self):
        note(self.db, "n2", ["Private: staff are leaving"], "one_to_one", second="daniel")
        Model.reply = {"sentences": [{"text": "Staff.", "sources": [1]}]}
        made = self.ask("What about staff?")
        save = lambda body: ask.save(self.db, MAYA, made["id"], body, self.orbit, "/base", OPEN)
        self.assertEqual(save({}), {"check": "a private 1:1"})
        self.assertEqual(self.orbit.written, [])
        Model.sent = []
        self.assertEqual(save({"rewrite": True}), {"doc_id": "new-page"})
        self.assertNotIn("leaving", json.dumps(Model.sent))
        self.assertIn("Staff.", json.dumps(self.orbit.written[-1][2]))


if __name__ == "__main__":
    unittest.main()
