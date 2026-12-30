import os
import sqlite3
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path
from unittest import mock

from circleai import calendar_feed, dates, workload
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader
from tests.test_workload import FakeBase, task


class CalendarFeedTest(unittest.TestCase):
    def setUp(self):
        clock = mock.patch.object(dates, "now", lambda: datetime(2026, 12, 25, 12, tzinfo=timezone.utc))  # the fixtures are due around Christmas
        clock.start()
        self.addCleanup(clock.stop)
        self.db = connect(":memory:")
        self.reader = Reader("maya", "w1", "member")
        self.db.execute("INSERT INTO release (id, workspace_id, project_id, name, launch_date, status, created_at) "
                        "VALUES ('r1', 'w1', 'p1', 'Beta, public', '2027-01-20', 'planned', 'x')")

    def base(self, tasks=(), milestones=(), reader=None):
        base = FakeBase(self.db, reader or self.reader, list(tasks))
        base.work = lambda pid: (base.tasks, list(milestones))
        return base

    def make(self, **kwargs):
        base = self.base(**kwargs)
        return calendar_feed.create(self.db, base, self.reader)["token"]

    def feed(self, token):
        return calendar_feed.feed(self.db, token, "https://app.test").decode()

    def test_only_the_hash_is_stored_and_rotating_replaces_the_link(self):
        first = self.make()
        stored = self.db.execute("SELECT token_hash FROM calendar_tokens").fetchall()
        self.assertEqual(len(stored), 1)
        self.assertNotIn(first, stored[0][0])
        self.assertEqual(len(stored[0][0]), 64)
        second = self.make()
        self.assertNotEqual(first, second)
        with self.assertRaises(Refused):
            self.feed(first)
        self.feed(second)

    def test_revoke_and_a_wrong_token_are_not_found(self):
        token = self.make()
        calendar_feed.revoke(self.db, self.reader)
        for wrong in (token, "nope"):
            with self.assertRaises(Refused) as caught:
                self.feed(wrong)
            self.assertEqual(caught.exception.status, 404)

    def test_feed_lists_my_open_tasks_milestones_and_launches(self):
        tasks = [task("a", "maya", "2026-12-24", 1), task("b", "priya", "2026-12-24"), task("c", "maya", None),
                 task("d", "maya", "2026-12-25", done=True)]
        text = self.feed(self.make(tasks=tasks, milestones=[{"id": "m1", "name": "Alpha", "target_at": "2027-01-05T00:00:00Z"}]))
        self.assertIn("X-WR-CALNAME:CircleAI due dates", text)
        self.assertIn("DTSTART;VALUE=DATE:20261224", text)
        self.assertIn("UID:task-a@circleai", text)
        self.assertIn("URL:https://app.test/projects/p1/work/a", text)
        self.assertNotIn("task-b", text)
        self.assertNotIn("task-c", text)
        self.assertNotIn("task-d", text)
        self.assertIn("UID:milestone-m1@circleai", text)
        self.assertIn("SUMMARY:Beta\\, public (One)", text.replace("Launch: ", ""))
        self.assertIn("DTSTART;VALUE=DATE:20270120", text)

    def test_a_guest_gets_only_the_projects_the_base_app_shows(self):
        guest = Reader("maya", "w1", "guest")
        base = self.base(tasks=[task("a", "maya", "2026-12-24")], reader=guest)
        base.projects = {}
        token = calendar_feed.create(self.db, base, guest)["token"]
        text = self.feed(token)
        self.assertNotIn("VEVENT", text)

    def test_escaping_and_folding(self):
        self.assertEqual(calendar_feed.escape("a,b;c\\d\ne"), "a\\,b\\;c\\\\d\\ne")
        line = "SUMMARY:" + "é" * 60
        folded = calendar_feed.fold(line).split("\r\n")
        self.assertTrue(all(len(p.encode()) <= 75 for p in folded))
        self.assertTrue(all(p.startswith(" ") for p in folded[1:]))
        self.assertEqual("".join(p[1:] if i else p for i, p in enumerate(folded)), line)

    def test_a_member_who_left_gets_not_found_and_the_link_is_deleted(self):
        orbit = Path(tempfile.mkdtemp()) / "orbit.sqlite"
        base = sqlite3.connect(orbit)
        base.executescript("CREATE TABLE workspaces (id TEXT, deleted_at INTEGER);"
                           "CREATE TABLE memberships (workspace_id TEXT, user_id TEXT);"
                           "INSERT INTO workspaces VALUES ('w1', NULL); INSERT INTO memberships VALUES ('w1', 'maya');")
        base.commit()
        token = self.make()
        with mock.patch.dict(os.environ, {"CIRCLEAI_ORBIT_DB": str(orbit)}):
            calendar_feed._members.clear()
            self.assertIn("BEGIN:VCALENDAR", self.feed(token))
            base.execute("DELETE FROM memberships")
            base.commit()
            self.assertIn("BEGIN:VCALENDAR", self.feed(token))  # the answer is kept for 5 minutes
            calendar_feed._members.clear()
            with self.assertRaises(Refused) as caught:
                self.feed(token)
            self.assertEqual((caught.exception.status, caught.exception.message), (404, "Not found"))
            self.assertEqual(self.db.execute("SELECT COUNT(*) FROM calendar_tokens").fetchone()[0], 0)
        base.close()
        calendar_feed._members.clear()

    def test_stale_only_with_a_link(self):
        self.assertFalse(calendar_feed.stale(self.db, self.reader))
        self.make()
        self.assertFalse(calendar_feed.stale(self.db, self.reader))
        self.db.execute("UPDATE calendar_tokens SET refreshed_at = '2020-01-01T00:00:00+00:00'")
        self.assertTrue(calendar_feed.stale(self.db, self.reader))


if __name__ == "__main__":
    unittest.main()


class MembershipFailureTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.dir.cleanup)
        self.path = Path(self.dir.name) / "orbit.sqlite"
        db = sqlite3.connect(self.path)
        db.execute("CREATE TABLE workspaces (id TEXT, deleted_at TEXT)")
        db.execute("CREATE TABLE memberships (workspace_id TEXT, user_id TEXT)")
        db.execute("INSERT INTO workspaces VALUES ('w1', NULL)")
        db.execute("INSERT INTO memberships VALUES ('w1', 'maya')")
        db.commit()
        db.close()
        env = mock.patch.dict(os.environ, {"CIRCLEAI_ORBIT_DB": str(self.path)})
        env.start()
        self.addCleanup(env.stop)
        calendar_feed._members.clear()
        calendar_feed._warned[0] = None
        self.clock = [1000.0]
        clock = mock.patch.object(calendar_feed.time, "monotonic", lambda: self.clock[0])
        clock.start()
        self.addCleanup(clock.stop)

    def break_db(self):
        self.path.write_bytes(b"not a database" * 100)

    def test_a_failing_check_keeps_the_last_answer_for_10_minutes_then_denies(self):
        self.assertTrue(calendar_feed._is_member("maya", "w1"))
        self.break_db()
        self.clock[0] += 6 * 60  # cache expired, the check must run and fail
        with self.assertLogs("circleai.calendar_feed", "WARNING"):
            self.assertTrue(calendar_feed._is_member("maya", "w1"))
        self.clock[0] += 5 * 60
        self.assertFalse(calendar_feed._is_member("maya", "w1"))

    def test_the_warning_is_logged_once_a_minute(self):
        self.break_db()
        with self.assertLogs("circleai.calendar_feed", "WARNING") as logs:
            for _ in range(3):
                calendar_feed._is_member("maya", "w1")
            self.clock[0] += 61
            calendar_feed._is_member("maya", "w1")
        self.assertEqual(len(logs.records), 2)

    def test_unset_env_still_allows(self):
        with mock.patch.dict(os.environ):
            del os.environ["CIRCLEAI_ORBIT_DB"]
            self.assertTrue(calendar_feed._is_member("anyone", "w9"))

