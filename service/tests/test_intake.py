import hashlib
import json
import shutil
import tempfile
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from unittest import mock

from circleai import intake
from circleai.api import server
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader
from tests.test_inbox import FakeOrbit
from tests.test_shares import base_app
from tests.test_notes import run

OWNER, MEMBER = Reader("olga", "w1", "owner"), Reader("maya", "w1", "member")
OUTSIDER = Reader("zed", "w2", "owner")
OPEN = lambda project_id: project_id == "p1"
FIELDS = [{"id": "severity", "label": "Severity", "type": "dropdown", "required": True,
           "options": ["Low", "Medium", "High", "Blocker"]},
          {"id": "steps", "label": "Steps", "type": "longtext"}]


class Intake(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")
        self.calls = []
        self.down = False
        self.form = intake.add(self.db, OWNER, "p1", {"title": "Bug report", "fields": FIELDS, "milestone_id": "m1",
                                                      "post_to": "c1"}, OPEN, self.orbit, "/base")["id"]

    def orbit(self, path, method="GET", body=None):
        self.calls.append((method, path, body))
        if path.endswith("/milestones"):
            return {"items": [{"id": "m1"}]}
        if path.endswith("/statuses"):
            return {"items": [{"id": "s0", "name": "Backlog", "category": "unstarted"}]}
        if self.down and path.endswith("/tasks"):
            raise urllib.error.URLError("down")
        return {"id": "t9"}

    def send(self, who=MEMBER, severity="Blocker", **more):
        body = {"title": "Cannot save", "description": "Nothing happens", "answers": {"severity": severity}, **more}
        return intake.submit(self.db, who, self.form, body, OPEN, self.orbit, "/base", who.user_id.title(), "m@x.example")

    def test_only_owners_and_admins_set_up_forms(self):
        with self.assertRaises(Refused) as error:
            intake.add(self.db, MEMBER, "p1", {"title": "X"}, OPEN, self.orbit, "/base")
        self.assertEqual(error.exception.status, 403)
        for bad in ({"title": "X", "access": "public"}, {"title": "X", "fields": [{"id": "a", "label": "A", "type": "dropdown"}]},
                    {"title": "X", "milestone_id": "nope"}, {}):
            with self.assertRaises(Refused):
                intake.add(self.db, OWNER, "p1", bad, OPEN, self.orbit, "/base")
        with self.assertRaises(Refused):
            intake.change(self.db, Reader("ann", "w1", "admin"), self.form, {"show_email": True}, OPEN, self.orbit, "/base")

    def test_a_ticket_is_checked_counted_and_posted_without_the_email(self):
        with self.assertRaises(Refused):
            self.send(severity="")
        with mock.patch.dict("os.environ", {"CIRCLEAI_PUBLIC_URL": "https://app.example/"}):
            first = self.send()
        self.assertEqual(first["code"], "REQ-1")
        post = [call for call in self.calls if call[1].endswith("/chat/conversations/c1/messages")][0][2]["body"]
        self.assertIn("Blocker", post)
        self.assertIn("\nhttps://app.example/inbox?tab=tickets", post)
        self.assertNotIn("](", post)
        self.assertIn("REQ-1, Blocker, Bug report", post)
        self.assertNotIn("m@x.example", post)
        for _ in range(4):
            self.send()
        with self.assertRaises(Refused) as error:
            self.send()
        self.assertEqual(error.exception.status, 429)
        self.assertEqual(self.send(OWNER)["code"], "REQ-6")

    def test_a_closed_form_takes_nothing(self):
        intake.change(self.db, OWNER, self.form, {"closed": True}, OPEN, self.orbit, "/base")
        with self.assertRaises(Refused) as error:
            self.send()
        self.assertEqual(error.exception.status, 403)

    def test_who_reads_which_ticket(self):
        mine, other = self.send()["id"], self.send(OWNER)["id"]
        self.assertEqual(len(intake.listing_tickets(self.db, MEMBER, OPEN)["waiting"]), 1)
        self.assertNotIn("email", intake.listing_tickets(self.db, MEMBER, OPEN)["waiting"][0])
        self.assertEqual(intake.listing_tickets(self.db, OWNER, OPEN)["waiting"][0]["email"], "m@x.example")
        with self.assertRaises(Refused):
            intake.one_ticket(self.db, MEMBER, other, OPEN)
        with self.assertRaises(Refused):
            intake.one_ticket(self.db, OUTSIDER, mine, OPEN)
        self.assertEqual(intake.listing_tickets(self.db, OUTSIDER, OPEN)["waiting"], [])
        with self.assertRaises(Refused):
            intake.accept(self.db, MEMBER, mine, OPEN, self.orbit, "/base")

    def test_accept_makes_the_task_once(self):
        ticket = self.send()["id"]
        self.down = True
        with self.assertRaises(urllib.error.URLError):
            intake.accept(self.db, OWNER, ticket, OPEN, self.orbit, "/base")
        self.assertEqual(intake.one_ticket(self.db, OWNER, ticket, OPEN)["status"], "new")
        self.down = False
        self.assertEqual(intake.accept(self.db, OWNER, ticket, OPEN, self.orbit, "/base"), {"task_id": "t9"})
        task = [call for call in self.calls if call[0] == "POST" and call[1] == "/base/tasks"][-1][2]
        self.assertEqual((task["priority"], task["milestone_id"], task["title"]), ("urgent", "m1", "Cannot save"))
        self.assertNotIn("m@x.example", task["description"])
        with self.assertRaises(Refused) as error:
            intake.accept(self.db, OWNER, ticket, OPEN, self.orbit, "/base")
        self.assertEqual(error.exception.status, 409)

    def test_reject_needs_a_reply_and_a_duplicate_points_at_the_first(self):
        first, second, third = self.send()["id"], self.send()["id"], self.send()["id"]
        with self.assertRaises(Refused):
            intake.reject(self.db, OWNER, first, {"reply": " "}, OPEN)
        intake.reject(self.db, OWNER, first, {"reply": "Not planned"}, OPEN)
        self.assertEqual(intake.one_ticket(self.db, MEMBER, first, OPEN)["reply"], "Not planned")
        intake.accept(self.db, OWNER, second, OPEN, self.orbit, "/base")
        intake.duplicate(self.db, OWNER, third, {"of": second}, OPEN)
        found = intake.one_ticket(self.db, OWNER, third, OPEN)
        self.assertEqual((found["status"], found["duplicate_of"], found["task_id"]), ("duplicate", "REQ-2", "t9"))
        self.assertEqual(found["duplicate_of_id"], second)
        # a ticket of another project cannot be the original
        elsewhere = intake.add(self.db, OWNER, "p2", {"title": "Other"}, lambda project_id: True, self.orbit, "/base")["id"]
        sent = intake.submit(self.db, OWNER, elsewhere, {"title": "T", "description": "D"}, lambda project_id: True, self.orbit, "/base", "O", None)
        fourth = self.send()["id"]
        with self.assertRaises(Refused):
            intake.duplicate(self.db, OWNER, fourth, {"of": sent["id"]}, lambda project_id: True)
        # a declined ticket can be the original
        intake.duplicate(self.db, OWNER, fourth, {"of": first}, OPEN)
        with self.assertRaises(Refused):
            intake.duplicate(self.db, OWNER, second, {"of": second}, OPEN)

    def test_an_invited_guest_files_a_ticket_for_their_project_only(self):
        share = {"id": "g1", "workspace_id": "w1", "project_id": "p1", "guest_name": "Linh", "email": None}
        with mock.patch.object(intake.shares, "link", return_value=share), mock.patch.object(intake.shares, "exists", return_value=True):
            self.assertEqual(intake.guest_form(self.db, "t", self.form)["title"], "Bug report")
            sent = intake.guest_submit(self.db, "t", self.form, {"title": "T", "description": "D", "answers": {"severity": "Low"}})
            self.assertEqual(sent["code"], "REQ-1")
            self.assertEqual(intake.listing_tickets(self.db, OWNER, OPEN)["waiting"][0]["guest"], True)
            members = intake.add(self.db, OWNER, "p1", {"title": "Staff", "access": "members"}, OPEN, self.orbit, "/base")["id"]
            with self.assertRaises(Refused):
                intake.guest_form(self.db, "t", members)
            share["project_id"] = "p2"
            with self.assertRaises(Refused):
                intake.guest_form(self.db, "t", self.form)
        with self.assertRaises(Refused):
            intake.submit(self.db, Reader("lukas", "w1", "guest"), self.form, {}, OPEN, self.orbit, "/base", "L", None)


class Routes(unittest.TestCase):
    """The same flow over HTTP, so that the routes and who may call them are checked."""

    def setUp(self):
        orbit = ThreadingHTTPServer(("127.0.0.1", 0), FakeOrbit)
        orbit.store = {"tasks": {}, "milestones": {}}
        files = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, files, True)
        self.url_of_orbit = run(self, orbit)
        self.httpd = server(self.url_of_orbit, 0, files=files, inline=True)
        self.url = run(self, self.httpd)

    def call(self, method, path, body=None, who="maya"):
        request = urllib.request.Request(f"{self.url}/ai/workspaces/w1/{path}", method=method,
                                         data=None if body is None else json.dumps(body).encode(),
                                         headers={"Cookie": f"session={who}", "Origin": "http://app.test",
                                                  "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            return error.code, json.load(error)

    def test_a_member_files_and_the_owner_accepts(self):
        self.assertEqual(self.call("POST", "projects/p1/intake", {"title": "Bug"}, "daniel")[0], 403)
        made = self.call("POST", "projects/p1/intake", {"title": "Bug", "fields": FIELDS})[1]["id"]
        self.assertEqual(len(self.call("GET", "projects/p1/intake", None, "daniel")[1]["forms"]), 1)
        status, sent = self.call("POST", f"intake/{made}/tickets", {"title": "T", "description": "D",
                                                                      "answers": {"severity": "High"}}, "daniel")
        self.assertEqual((status, sent["code"]), (200, "REQ-1"))
        self.assertEqual(len(self.call("GET", "intake/tickets")[1]["waiting"]), 1)
        self.assertEqual(self.call("POST", f"intake/tickets/{sent['id']}/accept", {}, "daniel")[0], 403)
        self.assertEqual(self.call("POST", f"intake/tickets/{sent['id']}/accept", {})[0], 200)
        self.assertEqual(self.call("GET", "intake/tickets", None, "lukas")[0], 403)


    def test_a_reply_typed_with_accept_is_kept(self):
        made = self.call("POST", "projects/p1/intake", {"title": "Bug", "fields": FIELDS})[1]["id"]
        sent = self.call("POST", f"intake/{made}/tickets", {"title": "T", "description": "D", "answers": {"severity": "High"}}, "daniel")[1]
        self.assertEqual(self.call("POST", f"intake/tickets/{sent['id']}/accept", {"reply": "On it"})[0], 200)
        self.assertEqual(self.call("GET", f"intake/tickets/{sent['id']}")[1]["replies"][0]["body"], "On it")

    def test_files_csv_and_delete_over_http(self):
        png = b"\x89PNG\r\n\x1a\n" + b"0" * 9
        made = self.call("POST", "projects/p1/intake", {"title": "Bug", "fields": FIELDS + [{"id": "shot", "label": "Shot", "type": "file"}]})[1]["id"]
        request = urllib.request.Request(f"{self.url}/ai/workspaces/w1/intake/{made}/files", method="POST", data=png,
                                         headers={"Cookie": "session=daniel", "Origin": "http://app.test", "X-File-Name": "a%20b.png"})
        with urllib.request.urlopen(request) as response:
            file = json.load(response)
        self.assertEqual(file["name"], "a b.png")
        sent = self.call("POST", f"intake/{made}/tickets", {"title": "T", "description": "D", "answers": {"severity": "High"}, "files": [file["id"]]}, "daniel")[1]
        download = urllib.request.Request(f"{self.url}/ai/workspaces/w1/intake/tickets/{sent['id']}/files/{file['id']}",
                                          headers={"Cookie": "session=maya", "Origin": "http://app.test"})
        with urllib.request.urlopen(download) as response:
            self.assertEqual((response.read(), response.headers["Content-Disposition"], response.headers["X-Content-Type-Options"]),
                             (png, 'attachment; filename="a b.png"', "nosniff"))
        export = urllib.request.Request(f"{self.url}/ai/workspaces/w1/intake/export", headers={"Cookie": "session=maya", "Origin": "http://app.test"})
        with urllib.request.urlopen(export) as response:
            self.assertIn("REQ-1", response.read().decode())
        self.assertEqual(self.call("GET", "intake/export", None, "daniel")[0], 403)
        self.assertEqual(self.call("DELETE", f"intake/{made}", None, "maya")[1], {"deleted_tickets": 1})
        self.assertEqual(self.call("GET", f"intake/tickets/{sent['id']}")[0], 404)

class GuestRoutes(unittest.TestCase):
    """A real guest link over HTTP: the route has to reach the intake code."""

    def setUp(self):
        base_app(self)
        self.httpd = server("http://127.0.0.1:9", 0)
        self.url = run(self, self.httpd)
        self.db = connect(self.httpd.db_path)
        self.addCleanup(self.db.close)
        self.db.execute("INSERT INTO project_rules (workspace_id, project_id, guests) VALUES ('w1', 'p1', 1)")
        self.db.execute("INSERT INTO shares (id, workspace_id, project_id, token_hash, guest_name, by_name, expires_at) "
                        "VALUES ('g1', 'w1', 'p1', ?, 'Linh', 'Maya', '2099-01-01T00:00:00Z')", (hashlib.sha256(b"tok").hexdigest(),))
        owner = Reader("olga", "w1", "owner")
        orbit = lambda path, method="GET", body=None: {"items": []}
        add = lambda body: intake.add(self.db, owner, "p1", body, OPEN, orbit, "/base")["id"]
        self.open = add({"title": "Bug", "fields": FIELDS})
        self.staff = add({"title": "Staff", "access": "members"})
        self.closed = add({"title": "Old"})
        intake.change(self.db, owner, self.closed, {"closed": True}, OPEN, orbit, "/base")

    def call(self, form, method="GET", body=None):
        request = urllib.request.Request(f"{self.url}/ai/guest/tok/intake/{form}", method=method,
                                         data=None if body is None else json.dumps(body).encode(),
                                         headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            return error.code, json.load(error)

    def list(self):
        try:
            with urllib.request.urlopen(f"{self.url}/ai/guest/tok/intake") as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            return error.code, json.load(error)

    def test_a_guest_files_a_ticket_through_the_link(self):
        self.assertEqual(self.call(self.open)[1]["title"], "Bug")
        status, sent = self.call(self.open, "POST", {"title": "T", "description": "D", "answers": {"severity": "Low"}})
        self.assertEqual((status, sent["code"]), (200, "REQ-1"))
        self.assertEqual(self.call(self.staff)[0], 404)
        self.assertEqual(self.call(self.staff, "POST", {"title": "T", "description": "D"})[0], 404)
        self.assertEqual(self.call(self.closed)[1]["closed_at"] is not None, True)
        self.assertEqual(self.call(self.closed, "POST", {"title": "T", "description": "D"})[0], 403)


    def test_the_guest_list_and_a_guest_upload(self):
        shown = self.list()
        self.assertEqual([form["title"] for form in shown[1]["forms"]], ["Bug"])  # not the members-only one, not the closed one
        png = b"\x89PNG\r\n\x1a\n" + b"0" * 9
        plain = self.call(self.open, "POST", {"title": "T", "description": "D", "answers": {"severity": "Low"}, "files": ["nope"]})
        self.assertEqual(plain[0], 400)
        request = urllib.request.Request(f"{self.url}/ai/guest/tok/intake/{self.open}/files", method="POST", data=png, headers={"X-File-Name": "a.png"})
        with self.assertRaises(urllib.error.HTTPError) as error:  # this form has no file field
            urllib.request.urlopen(request)
        self.assertEqual(error.exception.code, 400)

if __name__ == "__main__":
    unittest.main()
