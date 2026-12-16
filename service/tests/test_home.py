import unittest

from circleai import home
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

MAYA, DANIEL = Reader("maya", "w1", "owner"), Reader("daniel", "w1", "member")


class Home(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def lines(self):
        return home.view(self.db, MAYA, "p1")["scope"]

    def test_a_scope_item_appears_once_and_a_refused_one_stays_out_of_scope(self):
        home.add(self.db, MAYA, "p1", {"title": "Billing", "in_scope": False}, "Maya")
        with self.assertRaises(Refused):
            home.add(self.db, MAYA, "p1", {"title": " billing ", "in_scope": True}, "Maya")
        [line] = self.lines()
        self.assertEqual((line["title"], line["in_scope"]), ("Billing", 0))

    def test_moving_a_line_needs_a_note_and_keeps_who_said_why(self):
        home.add(self.db, MAYA, "p1", {"title": "Card upload", "in_scope": True}, "Maya")
        line = self.lines()[0]["id"]
        with self.assertRaises(Refused):
            home.move(self.db, MAYA, "p1", line, {"note": " "}, "Maya")
        home.move(self.db, MAYA, "p1", line, {"note": "Booking ships first", "moved_to": "Phase 2"}, "Maya")
        [moved] = self.lines()
        self.assertEqual((moved["in_scope"], moved["moved_to"], moved["history"][-1]["note"]), (0, "Phase 2", "Booking ships first"))

    def test_members_read_the_scope_but_do_not_change_it(self):
        with self.assertRaises(Refused):
            home.add(self.db, DANIEL, "p1", {"title": "Billing", "in_scope": True}, "Daniel")
        self.assertFalse(home.view(self.db, DANIEL, "p1")["can_edit"])

    def test_a_milestone_date_change_keeps_its_proof(self):
        sent = []

        def orbit(path, method="GET", body=None):
            if method == "GET":
                return {"items": [{"id": "m3", "version": 4, "target_at": "2026-12-18T12:00:00.000Z"}]}
            sent.append((path, body))
            return {}

        home.set_date(self.db, MAYA, "/base", "p1", "m3", {"date": "2026-12-22"}, orbit, "Maya Okafor")
        self.assertEqual(sent, [("/base/projects/p1/milestones/m3", {"expected_version": 4, "target_at": "2026-12-22T12:00:00.000Z"})])
        [change] = home.view(self.db, MAYA, "p1")["dates"]
        self.assertEqual((change["old_date"], change["new_date"], change["by_name"]), ("2026-12-18", "2026-12-22", "Maya Okafor"))

    def test_add_returns_the_line_id_and_a_line_can_be_renamed(self):
        line_id = home.add(self.db, MAYA, "p1", {"title": "Billing", "in_scope": True}, "Maya")
        self.assertEqual(line_id, self.lines()[0]["id"])
        home.rename(self.db, MAYA, "p1", line_id, {"title": " Invoicing "}, "Maya")
        line = self.lines()[0]
        self.assertEqual((line["title"], line["history"][-1]["what"]), ("Invoicing", "Renamed"))
        with self.assertRaises(Refused):
            home.rename(self.db, MAYA, "p1", line_id, {"title": " "}, "Maya")
        with self.assertRaises(Refused):
            home.rename(self.db, DANIEL, "p1", line_id, {"title": "Other"}, "Daniel")

    def test_a_line_can_be_deleted_with_its_history_and_only_by_the_lead(self):
        line_id = home.add(self.db, MAYA, "p1", {"title": "Billing", "in_scope": True}, "Maya")
        with self.assertRaises(Refused):
            home.delete(self.db, DANIEL, "p1", line_id)
        home.delete(self.db, MAYA, "p1", line_id)
        self.assertEqual(self.lines(), [])
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM scope_history WHERE line_id = ?", (line_id,)).fetchone()[0], 0)
        with self.assertRaises(Refused):
            home.delete(self.db, MAYA, "p1", line_id)
