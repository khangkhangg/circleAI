import json
import unittest

from circleai import activity, context, decisions, switches
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

MAYA = Reader("maya", "w1", "owner")
DANIEL = Reader("daniel", "w1", "member")
PRIYA = Reader("priya", "w1", "member")
LUKAS = Reader("lukas", "w1", "guest")
OPEN = lambda project_id: project_id == "p1"


class Orbit:
    def __init__(self):
        self.tasks = []

    def __call__(self, path, method="GET", body=None):
        if path.endswith("/statuses"):
            return {"items": [{"id": "s1", "name": "Todo", "category": "unstarted"},
                              {"id": "s2", "name": "Done", "category": "completed"}]}
        if method == "POST":
            self.tasks.append({"id": f"t{len(self.tasks) + 1}", "assignee_ids": [], "due_at": None, **body})
            return self.tasks[-1]
        return {"items": self.tasks, "next_cursor": None}


def note(db, note_id, kind, people=("maya", "daniel")):
    db.execute("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by, second_person) "
               "VALUES (?, 'w1', 'p1', 'Weekly sync', ?, ?, ?)", (note_id, kind, *people))


class Decisions(unittest.TestCase):
    def setUp(self):
        self.db, self.orbit = connect(":memory:"), Orbit()

    def add(self, reader=MAYA, **body):
        return decisions.add(self.db, reader, "p1", {"title": "Upload moves to phase 2", **body}, "Maya", OPEN)

    def listed(self, reader=MAYA):
        return decisions.listing(self.db, reader, "p1", OPEN, self.orbit, "/base")["decisions"]

    def test_state_follows_the_linked_tasks(self):
        made = self.add()["id"]
        self.assertEqual(self.listed()[0]["state"], "Not started")
        for title in ("One", "Two"):
            decisions.add_task(self.db, MAYA, made, {"title": title}, self.orbit, "/base", OPEN)
        self.orbit.tasks[0]["status_id"] = "s2"
        self.assertEqual(self.listed()[0]["state"], "In progress 1 of 2")
        self.orbit.tasks[1]["status_id"] = "s2"
        self.assertEqual(self.listed()[0]["state"], "Done")

    def test_a_decision_is_replaced_and_never_edited(self):
        old = self.add()["id"]
        self.add(title="Upload stays", replaces=old)
        new, first = self.listed()
        self.assertEqual((new["replaces"]["id"], first["replaced_by"]["id"]), (old, new["id"]))
        with self.assertRaises(Refused):
            self.add(replaces=old)

    def test_a_decision_can_be_edited_and_removed_by_staff_only(self):
        made = self.add()["id"]
        decisions.change(self.db, MAYA, made, {"title": "Upload stays", "why": "Cheaper"}, OPEN)
        row = self.listed()[0]
        self.assertEqual((row["title"], row["why"]), ("Upload stays", "Cheaper"))
        with self.assertRaises(Refused):
            decisions.change(self.db, MAYA, made, {"title": " "}, OPEN)
        with self.assertRaises(Refused):
            decisions.remove(self.db, LUKAS, made, OPEN)
        self.add(title="Newer", replaces=made)
        decisions.remove(self.db, MAYA, made, OPEN)
        self.assertEqual([r["title"] for r in self.listed()], ["Newer"])
        self.assertIsNone(self.listed()[0]["replaces"])
        with self.assertRaises(Refused):
            decisions.remove(self.db, MAYA, made, OPEN)

    def test_a_quoted_why_says_where_the_clip_starts(self):
        note(self.db, "n1", "meeting")
        quote = "Move it to phase two."
        self.db.execute("INSERT INTO recordings (id, note_id, file_name, size) VALUES ('r1', 'n1', 'a.m4a', 5)")
        self.db.execute("INSERT INTO transcript_lines (note_id, seq, speaker, start_s, end_s, text) VALUES ('n1', 0, 'Maya', 12.5, 20, ?)", (quote,))
        self.db.execute("INSERT INTO proposals (id, note_id, kind, title, own) VALUES ('q1', 'n1', 'task', 'Move', 0)")
        self.db.execute("INSERT INTO proofs (proposal_id, seq, quote) VALUES ('q1', 0, ?)", (quote,))
        self.add(note_id="n1", why=quote)
        self.add(note_id="n1", why="Something else.", title="Other")
        found = {d["title"]: d for d in self.listed()}
        self.assertEqual((found["Upload moves to phase 2"]["quote_at"], found["Upload moves to phase 2"]["audio"]), (12.5, True))
        self.assertEqual((found["Other"]["quote_at"], found["Other"]["audio"]), (None, False))

    def test_a_private_decision_shows_to_its_2_people_only(self):
        note(self.db, "n1", "one_to_one")
        self.add(note_id="n1")
        self.assertEqual([len(self.listed(r)) for r in (MAYA, DANIEL, PRIYA)], [1, 1, 0])
        self.assertEqual(activity.feed(self.db, PRIYA, "p1", OPEN)["events"], [])
        with self.assertRaises(Refused):
            self.add(PRIYA, note_id="n1")

    def test_guests_and_closed_projects_are_refused(self):
        for call in (lambda: self.listed(LUKAS), lambda: self.add(LUKAS),
                     lambda: decisions.add(self.db, MAYA, "p2", {"title": "x"}, "Maya", OPEN)):
            with self.assertRaises(Refused):
                call()

    def test_activity_has_a_decision_line(self):
        self.add()
        [event] = activity.feed(self.db, PRIYA, "p1", OPEN)["events"]
        self.assertEqual((event["decision"], event["by"]), (True, "Maya"))

    def test_a_context_entry_counts_only_the_decisions_the_reader_may_see(self):
        note(self.db, "n1", "one_to_one")
        entry = context.add(self.db, MAYA, "p1", {"section": "rules", "text": "Ship booking first"}, "Maya", OPEN)["id"]
        self.add(entry_id=entry, note_id="n1")
        used = lambda reader: len(context.view(self.db, reader, "p1", OPEN)["entries"][0]["used_by"])
        self.assertEqual((used(MAYA), used(PRIYA)), (1, 0))

    def test_context_keeps_versions_and_only_the_lead_changes_it(self):
        entry = context.add(self.db, MAYA, "p1", {"section": "brief", "text": "A portal"}, "Maya", OPEN)["id"]
        context.change(self.db, MAYA, entry, {"text": "A patient portal"}, "Maya", OPEN)
        found = context.view(self.db, DANIEL, "p1", OPEN)
        self.assertFalse(found["can_edit"])
        self.assertEqual([v["text"] for v in found["entries"][0]["versions"]], ["A patient portal", "A portal"])
        for call in (lambda: context.add(self.db, DANIEL, "p1", {"section": "brief", "text": "x"}, "D", OPEN),
                     lambda: context.remove(self.db, DANIEL, entry, OPEN),
                     lambda: context.view(self.db, LUKAS, "p1", OPEN)):
            with self.assertRaises(Refused):
                call()
        context.remove(self.db, MAYA, entry, OPEN)
        self.assertEqual(context.view(self.db, MAYA, "p1", OPEN)["entries"], [])

    def test_only_an_admin_turns_a_feature_off(self):
        self.assertEqual(switches.off(self.db, "w1"), [])
        with self.assertRaises(Refused):
            switches.switch(self.db, DANIEL, {"feature": "context", "on": False})
        switches.switch(self.db, MAYA, {"feature": "context", "on": False})
        with self.assertRaises(Refused):
            switches.require(self.db, "w1", "context")
        switches.require(self.db, "w1", "decisions")
        self.assertEqual(switches.switch(self.db, MAYA, {"feature": "my_tasks", "on": False}), {"off": ["context", "my_tasks"]})

    def test_english_off_means_vietnamese_and_only_an_admin_can_set_it(self):
        self.assertNotIn("english", switches.off(self.db, "w1"))
        with self.assertRaises(Refused):
            switches.switch(self.db, DANIEL, {"feature": "english", "on": False})
        self.assertEqual(switches.switch(self.db, MAYA, {"feature": "english", "on": False}), {"off": ["english"]})
        self.assertEqual(switches.switch(self.db, MAYA, {"feature": "english", "on": True}), {"off": []})
