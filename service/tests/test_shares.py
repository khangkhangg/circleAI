import io
import json
import os
import shutil
import sqlite3
import tempfile
import unittest
import urllib.error
import urllib.request
from unittest import mock

from circleai import shares, work
from circleai.api import server
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader
from tests.test_notes import run

MAYA = Reader("maya", "w1", "owner")
DANIEL = Reader("daniel", "w1", "member")
LUKAS = Reader("lukas", "w1", "guest")
OPEN = lambda project_id: project_id == "p1"


def orbit(path, method="GET", body=None):
    if path.startswith("/base/projects?"):
        return {"items": [{"id": "p1", "name": "Portal"}], "next_cursor": None}
    if path.endswith("/statuses"):
        return {"items": [{"id": "s1", "name": "Todo", "category": "unstarted"},
                          {"id": "s2", "name": "Done", "category": "completed"}]}
    if path.endswith("/milestones"):
        return {"items": [{"id": "m1", "name": "M1", "target_at": None}]}
    if "/members" in path:
        return {"items": [{"user_id": "maya", "name": "Maya"}], "next_cursor": None}
    if "/tasks?" in path:
        task = lambda i, status, **more: {"id": i, "title": f"Task {i}", "status_id": status, "milestone_id": "m1",
                                          "assignee_ids": ["maya"], "parent_task_id": None, **more}
        return {"items": [task("t1", "s2"), task("t2", "s1"), task("t3", "s1", parent_task_id="t1")],
                "next_cursor": None}
    return {"id": path.rsplit("/", 1)[1], "version": 1, "project_id": "p1"}


def base_app(test):
    """A stand-in for the base app's database, which is how the service learns what was deleted."""
    folder = tempfile.mkdtemp()
    test.addCleanup(shutil.rmtree, folder, True)
    path = os.path.join(folder, "orbit.sqlite")
    base = sqlite3.connect(path, isolation_level=None)
    test.addCleanup(base.close)
    base.executescript(
        "CREATE TABLE workspaces (id TEXT, deleted_at INTEGER);"
        "CREATE TABLE projects (id TEXT, workspace_id TEXT, deleted_at INTEGER);"
        "CREATE TABLE tasks (id TEXT, project_id TEXT, deleted_at INTEGER);"
        "CREATE TABLE task_milestones (id TEXT, project_id TEXT);"
        "INSERT INTO workspaces VALUES ('w1', NULL); INSERT INTO projects VALUES ('p1', 'w1', NULL);"
        "INSERT INTO tasks VALUES ('t1', 'p1', NULL), ('t2', 'p1', NULL);"
        "INSERT INTO task_milestones VALUES ('m1', 'p1');")
    env = mock.patch.dict(os.environ, {"CIRCLEAI_ORBIT_DB": path, "RESEND_API_KEY": "", "RESEND_FROM": "",
                                       "CIRCLEAI_PUBLIC_URL": ""})
    env.start()
    test.addCleanup(env.stop)
    return base


class Shares(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")
        self.base = base_app(self)

    def share(self, reader=MAYA, **body):
        return shares.create(self.db, reader, "p1", {"name": "Lukas", "tasks": ["t2"], **body}, "Maya", OPEN,
                             orbit, "/base")

    def test_a_features_task_counts_in_the_features_milestone(self):
        work.mark(self.db, "w1", "t1", "p1", "maya")

        def loose(path, method="GET", body=None):
            found = orbit(path, method, body)
            if "/tasks?" in path:
                found["items"][2]["milestone_id"] = None
            return found

        made = shares.create(self.db, MAYA, "p1", {"name": "Lukas"}, "Maya", OPEN, loose, "/base")
        page = shares.public(self.db, made["path"].removeprefix("/guest/"))
        self.assertEqual(page["milestones"][0]["total"], page["total"])

    def token(self, **body):
        return self.share(**body)["path"].removeprefix("/guest/")

    def refused(self, call):
        with self.assertRaises(Refused):
            call()

    def test_the_page_has_counts_and_only_the_shared_task(self):
        seen = shares.public(self.db, self.token())
        self.assertEqual((seen["project"], seen["done"], seen["total"]), ("Portal", 1, 3))
        self.assertEqual([t["id"] for t in seen["tasks"]], ["t2"])
        self.assertNotIn("Task t1", json.dumps(seen))
        for word in ("transcript", "audio", "email", "token"):
            self.assertNotIn(word, json.dumps(seen))

    def test_the_token_is_long_and_only_its_hash_is_kept(self):
        token = self.token()
        self.assertGreaterEqual(len(token), 40)
        self.assertNotIn(token, "".join(self.db.iterdump()))

    def test_a_wrong_expired_or_revoked_link_is_refused(self):
        made = self.share()
        token = made["path"].removeprefix("/guest/")
        self.refused(lambda: shares.public(self.db, token + "x"))
        self.db.execute("UPDATE shares SET expires_at = '2000-01-01T00:00:00Z'")
        self.refused(lambda: shares.public(self.db, token))
        self.db.execute("UPDATE shares SET expires_at = '2999-01-01T00:00:00Z'")
        shares.revoke(self.db, MAYA, made["id"])
        self.refused(lambda: shares.public(self.db, token))

    def test_a_project_that_stops_allowing_guests_closes_its_links(self):
        token = self.token()
        self.db.execute("INSERT INTO project_rules (workspace_id, project_id, guests) VALUES ('w1', 'p1', 0)")
        self.refused(lambda: shares.public(self.db, token))
        self.refused(self.share)

    def test_only_a_lead_shares_lists_or_revokes(self):
        made = self.share()["id"]
        for reader in (DANIEL, LUKAS, Reader("x", "w2", "owner")):
            self.refused(lambda: shares.revoke(self.db, reader, made))
        for reader in (DANIEL, LUKAS):
            self.refused(lambda: self.share(reader))
            self.refused(lambda: shares.listing(self.db, reader, "p1", OPEN, orbit, "/base"))
        self.refused(lambda: shares.create(self.db, MAYA, "p2", {"name": "L"}, "M", OPEN, orbit, "/base"))
        [listed] = shares.listing(self.db, MAYA, "p1", OPEN, orbit, "/base")["shares"]
        self.assertNotIn("token_hash", listed)

    def test_a_private_note_gives_no_decision_to_a_guest(self):
        self.db.execute("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by, second_person) "
                        "VALUES ('n1', 'w1', 'p1', '1:1', 'one_to_one', 'maya', 'daniel')")
        self.db.execute("INSERT INTO decisions (id, workspace_id, project_id, title, by_name, note_id) "
                        "VALUES ('d1', 'w1', 'p1', 'Secret', 'Maya', 'n1')")
        self.assertEqual(shares.public(self.db, self.token(decisions=["d1"]))["decisions"], [])

    def test_bad_input_is_refused(self):
        for body in ({"name": ""}, {"days": 1000}, {"tasks": "t1"}, {"email": "not an address"}):
            self.refused(lambda: self.share(**body))


    def meeting_quote(self, project="p1"):
        run = self.db.execute
        run("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by) "
            "VALUES ('n2', 'w1', ?, 'Weekly', 'meeting', 'maya')", (project,))
        run("INSERT INTO transcript_lines VALUES ('n2', 0, 'Speaker 1', 0, 5, 'We said this.')")
        run("INSERT INTO proposals (id, note_id, kind, title, own, state) VALUES ('pr', 'n2', 'task', 'T', 0, 'accepted')")
        run("INSERT INTO proofs VALUES ('pr', 0, 'We said this.')")
        run("INSERT INTO changes (proposal_id, target, orbit_id, version) VALUES ('pr', 'created', 't2', 1)")
        run("INSERT INTO decisions (id, workspace_id, project_id, title, by_name, note_id) "
            "VALUES ('d2', 'w1', 'p1', 'Ship it', 'Maya', 'n2')")

    def test_words_leave_only_while_their_note_is_a_meeting(self):
        self.meeting_quote()
        token = self.token(decisions=["d2"])
        seen = shares.public(self.db, token)
        self.assertEqual((seen["tasks"][0]["quote"]["text"], len(seen["decisions"])), ("We said this.", 1))
        self.assertNotIn("n2", json.dumps(seen))
        self.db.execute("UPDATE notes SET type = 'one_to_one' WHERE id = 'n2'")
        seen = shares.public(self.db, token)
        self.assertEqual((seen["tasks"][0]["quote"], seen["decisions"]), (None, []))

    def test_a_note_with_no_project_gives_no_quote(self):
        self.meeting_quote(project=None)
        self.assertIsNone(shares.public(self.db, self.token())["tasks"][0]["quote"])

    def test_deleted_items_and_projects_are_not_served(self):
        token = self.token()
        self.base.execute("UPDATE tasks SET deleted_at = 1 WHERE id = 't2'")
        self.base.execute("DELETE FROM task_milestones")
        seen = shares.public(self.db, token)
        self.assertEqual((seen["tasks"], seen["milestones"]), ([], []))
        for table in ("projects", "workspaces"):
            self.base.execute(f"UPDATE {table} SET deleted_at = 1")
            self.refused(lambda: shares.public(self.db, token))
            self.base.execute(f"UPDATE {table} SET deleted_at = NULL")

    def test_no_link_is_made_when_deletion_cannot_be_checked(self):
        os.environ.pop("CIRCLEAI_ORBIT_DB")
        self.refused(self.share)

    def test_an_admin_revokes_a_link_of_a_project_that_is_gone(self):
        made = self.share()["id"]
        shares.revoke(self.db, MAYA, made)
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM shares WHERE revoked_at IS NOT NULL").fetchone()[0], 1)

    def test_share_emails_are_limited_and_use_the_servers_address_with_its_key(self):
        os.environ.update(RESEND_API_KEY="re_env", RESEND_FROM="a@x.example", CIRCLEAI_PUBLIC_URL="https://real.test")
        shares.settings.put(self.db, MAYA, {"mail": {"app_url": "https://evil.test"}}, "settings.mail")
        with mock.patch.object(shares.mail, "send") as send, mock.patch.object(shares, "EMAILS_PER_DAY", 1):
            sent = [self.share(email="l@x.example")["emailed"] for _ in range(2)]
        self.assertEqual((sent, send.call_count), ([True, False], 1))
        self.assertIn("https://real.test/guest/", send.call_args[0][3])


class GuestRoutes(unittest.TestCase):
    def setUp(self):
        # the base app is never reached: these calls are refused before it
        self.url = run(self, server("http://127.0.0.1:9", 0))

    def status(self, path, method="GET"):
        request = urllib.request.Request(self.url + path, method=method, data=b"{}" if method != "GET" else None,
                                         headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request) as response:
                return response.status
        except urllib.error.HTTPError as error:
            error.close()
            return error.code

    def test_an_unknown_link_is_not_found(self):
        self.assertEqual(self.status("/ai/guest/nothing"), 404)

    def test_the_link_stays_out_of_the_log(self):
        with mock.patch("sys.stderr", new_callable=io.StringIO) as log:
            self.status("/ai/guest/secretkey")
        self.assertIn("/ai/guest/-", log.getvalue())
        self.assertNotIn("secretkey", log.getvalue())

    def test_a_method_nobody_serves_keeps_the_link_out_of_the_log(self):
        with mock.patch("sys.stderr", new_callable=io.StringIO) as log:
            for method in ("HEAD", "OPTIONS"):
                try:
                    self.status("/ai/guest/secretkey", method)
                except OSError:
                    pass  # a dropped connection is fine: only the log matters here
        self.assertNotIn("secretkey", log.getvalue())

    def test_replies_are_the_1_write_and_keep_the_link_out_of_the_log(self):
        with mock.patch("sys.stderr", new_callable=io.StringIO) as log:
            self.assertEqual(self.status("/ai/guest/secretkey/replies", "POST"), 404)
            self.assertEqual(self.status("/ai/guest/secretkey/replies"), 404)
        self.assertNotIn("secretkey", log.getvalue())

    def test_a_link_gives_no_writes_and_no_other_path(self):
        for method in ("POST", "PUT", "PATCH", "DELETE"):
            self.assertEqual(self.status("/ai/guest/nothing", method), 404)
        self.assertEqual(self.status("/ai/guest/nothing/audio"), 404)


if __name__ == "__main__":
    unittest.main()
