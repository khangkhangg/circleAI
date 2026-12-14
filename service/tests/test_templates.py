import unittest

from circleai import templates
from circleai.db import connect
from circleai.notes import Refused
from tests.test_portfolio import DANIEL, HANA


def is_open(project_id):
    return project_id == "p1"


class Templates(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def add(self, reader=DANIEL, **more):
        return templates.add(self.db, reader, {"kind": "task", "name": "Bug", "tasks": ["Fix it"], **more}, is_open, "Daniel")["id"]

    def names(self, reader):
        return [t["name"] for t in templates.listing(self.db, reader, is_open)["templates"]]

    def test_own_template_stays_own_until_a_lead_or_admin_widens_it(self):
        made = self.add(project_id="p1")
        self.assertEqual((self.names(DANIEL), self.names(HANA)), (["Bug"], []))
        templates.change(self.db, DANIEL, made, {"scope": "project"}, is_open, "Daniel")
        self.assertEqual(self.names(HANA), ["Bug"])
        with self.assertRaises(Refused):
            templates.change(self.db, DANIEL, made, {"scope": "workspace"}, is_open, "Daniel")
        templates.change(self.db, HANA, made, {"scope": "workspace"}, is_open, "Hana")
        with self.assertRaises(Refused):
            templates.remove(self.db, DANIEL, made, is_open)
        templates.remove(self.db, HANA, made, is_open)
        self.assertEqual(self.names(HANA), [])

    def test_a_private_note_task_and_a_note_outline_are_refused(self):
        self.db.execute("INSERT INTO notes (id, workspace_id, title, type, created_by) VALUES ('n1', 'w1', 't', 'one_to_one', 'daniel')")
        self.db.execute("INSERT INTO proposals (id, note_id, kind, title, own) VALUES ('q1', 'n1', 'task', 't', 0)")
        self.db.execute("INSERT INTO changes (proposal_id, orbit_id, target, version) VALUES ('q1', 'secret', 'created', 1)")
        with self.assertRaises(Refused):
            self.add(source_task_id="secret", scope="project", project_id="p1")
        self.add(source_task_id="secret")
        with self.assertRaises(Refused):
            self.add(kind="note", scope="project", project_id="p1")
        with self.assertRaises(Refused):
            self.add(headings=[{"owner": "maya"}])
