import sqlite3
import tempfile
import unittest
from pathlib import Path

from circleai.db import connect


class Database(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("INSERT INTO audit_events (id, workspace_id, actor_id, action) VALUES (1, 'w', 'u', 'a')")

    def test_audit_rows_cannot_be_changed_or_removed(self):
        for sql in (
            "UPDATE audit_events SET action = 'b'",
            "DELETE FROM audit_events",
            "INSERT OR REPLACE INTO audit_events (id, workspace_id, actor_id, action) VALUES (1, 'w', 'u', 'b')",
        ):
            with self.assertRaises(sqlite3.DatabaseError, msg=sql):
                self.db.execute(sql)
        self.assertEqual(self.db.execute("SELECT action FROM audit_events").fetchone()[0], "a")

    def test_project_rules_refuse_unknown_values(self):
        with self.assertRaises(sqlite3.IntegrityError):
            self.db.execute("INSERT INTO project_rules (workspace_id, project_id, access) VALUES ('w', 'p', 'anyone')")

    def test_a_file_database_lets_readers_read_while_a_job_writes(self):
        with tempfile.TemporaryDirectory() as folder:
            db = connect(Path(folder, "ai.sqlite"))
            mode = db.execute("PRAGMA journal_mode").fetchone()[0]
            db.close()
        self.assertEqual(mode, "wal")

    def test_a_commit_does_not_wait_for_the_disk(self):
        with tempfile.TemporaryDirectory() as folder:
            db = connect(Path(folder, "ai.sqlite"))
            level = db.execute("PRAGMA synchronous").fetchone()[0]
            db.close()
        self.assertEqual(level, 1)  # NORMAL: a sync on each commit held the write lock for seconds on an SD card


if __name__ == "__main__":
    unittest.main()
