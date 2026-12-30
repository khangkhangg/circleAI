import gzip
import json
import os
import sqlite3
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest import mock

from circleai import api, backup
from circleai.db import connect


def fresh(folder, rows=3):
    path = Path(folder) / "live.sqlite"
    db = connect(path)
    db.execute("CREATE TABLE IF NOT EXISTS probe (id INTEGER PRIMARY KEY, v TEXT)")
    for n in range(rows):
        db.execute("INSERT INTO probe (v) VALUES (?)", (f"row {n}",))
    db.close()
    return path


def scalar(path, sql):
    db = sqlite3.connect(path)
    try:
        return db.execute(sql).fetchone()[0]
    finally:
        db.close()


def orbit_as(role):
    class Fake(BaseHTTPRequestHandler):
        def do_GET(self):
            body = {"id": "u1", "name": "Maya", "email": "maya@example.test"} if self.path == "/api/v1/auth/me" \
                else [{"id": "w1", "role": role}]
            self.send_response(200)
            self.end_headers()
            self.wfile.write(json.dumps(body).encode())

        def log_message(self, *args):
            pass
    return Fake


class Base(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        self.addCleanup(tmp.cleanup)
        self.tmp = Path(tmp.name)
        self.dest = self.tmp / "backups"
        self.live = fresh(self.tmp)


class Backup(Base):
    def test_backup_writes_a_verified_copy_and_manifest(self):
        made = backup.backup(self.live, self.dest)
        manifest = json.loads(Path(made["manifest"]).read_text())
        self.assertEqual(manifest["counts"]["probe"], 3)
        self.assertIn("_skeleton.sql", " ".join(manifest["migrations"]))
        self.assertEqual(manifest["integrity"], "ok")
        self.assertEqual(len(manifest["sha256"]), 64)
        self.assertTrue(Path(made["file"]).name.startswith("circleai-"))

    def test_gzip_backup_restores(self):
        made = backup.backup(self.live, self.dest, gz=True)
        self.assertTrue(made["file"].endswith(".sqlite.gz"))
        target = self.tmp / "out.sqlite"
        backup.restore(made["file"], target)
        self.assertEqual(scalar(target, "SELECT COUNT(*) FROM probe"), 3)

    def test_backup_is_consistent_while_another_connection_writes(self):
        stop = threading.Event()

        def writer():
            db = connect(self.live)
            while not stop.is_set():
                db.execute("BEGIN")
                db.execute("INSERT INTO probe (v) VALUES ('a')")
                db.execute("INSERT INTO probe (v) VALUES ('b')")
                db.execute("COMMIT")
            db.close()
        thread = threading.Thread(target=writer)
        thread.start()
        try:
            made = backup.backup(self.live, self.dest)
        finally:
            stop.set()
            thread.join()
        total = scalar(made["file"], "SELECT COUNT(*) FROM probe")
        self.assertEqual((total - 3) % 2, 0)  # only whole transactions
        self.assertEqual(total, json.loads(Path(made["manifest"]).read_text())["counts"]["probe"])
        self.assertEqual(scalar(made["file"], "PRAGMA integrity_check"), "ok")

    def test_nightly_skips_when_a_backup_is_under_24_hours_old(self):
        now = datetime(2026, 3, 1, 3, 0, tzinfo=timezone.utc)
        self.assertIsNotNone(backup.nightly(self.live, self.dest, now=now))
        self.assertIsNone(backup.nightly(self.live, self.dest, now=now + timedelta(hours=23)))
        self.assertIsNotNone(backup.nightly(self.live, self.dest, now=now + timedelta(hours=25)))

    def test_retention_keeps_daily_and_weekly_and_the_newest(self):
        start = datetime(2026, 1, 1, 12, tzinfo=timezone.utc)
        for day in range(30):
            backup.backup(self.live, self.dest, now=start + timedelta(days=day), keep_daily=99, keep_weekly=99)
        backup.prune(self.dest, keep_daily=3, keep_weekly=2)
        left = sorted(e["name"][9:17] for e in backup.entries(self.dest))
        self.assertEqual(left, ["20260125", "20260128", "20260129", "20260130"])
        backup.prune(self.dest, keep_daily=0, keep_weekly=0)
        self.assertEqual([e["name"][9:17] for e in backup.entries(self.dest)], ["20260130"])


class Restore(Base):
    def test_hash_mismatch_is_refused(self):
        made = backup.backup(self.live, self.dest)
        with open(made["file"], "r+b") as f:
            f.seek(5000)
            f.write(b"\x00\xff\x00\xff")
        with self.assertRaises(backup.BackupError):
            backup.restore(made["file"], self.tmp / "out.sqlite")
        self.assertFalse((self.tmp / "out.sqlite").exists())

    def test_integrity_failure_is_found_even_when_the_hash_matches(self):
        made = backup.backup(self.live, self.dest)
        data = bytearray(Path(made["file"]).read_bytes())
        data[0:16] = b"\xff" * 16
        Path(made["file"]).write_bytes(bytes(data))
        manifest = Path(made["manifest"])
        info = json.loads(manifest.read_text())
        info["sha256"] = backup.sha256(made["file"])
        manifest.write_text(json.dumps(info))
        with self.assertRaisesRegex(backup.BackupError, "integrity"):
            backup.restore(made["file"], self.tmp / "out.sqlite")
        self.assertFalse(backup.drill(made["file"], quiet=True)["ok"])

    def test_refuses_to_overwrite_without_force_then_moves_the_old_file_aside(self):
        made = backup.backup(self.live, self.dest)
        before = self.live.read_bytes()
        with self.assertRaises(backup.Refused):
            backup.restore(made["file"], self.live)
        self.assertEqual(self.live.read_bytes(), before)
        backup.restore(made["file"], self.live, force=True)
        aside = list(self.tmp.glob("live.sqlite.pre-restore-*"))
        self.assertEqual(len(aside), 1)
        self.assertEqual(scalar(self.live, "PRAGMA integrity_check"), "ok")
        self.assertEqual(list(self.tmp.glob("*.part")), [])


class Drill(Base):
    def test_drill_passes_on_a_fresh_database(self):
        made = backup.backup(self.live, self.dest)
        report = backup.drill(made["file"], quiet=True)
        self.assertTrue(report["ok"], report)
        names = [c["name"] for c in report["checks"]]
        for needed in ("integrity", "row counts", "migrate forward", "smoke probe"):
            self.assertIn(needed, names)

    def test_drill_fails_when_the_manifest_counts_do_not_match(self):
        made = backup.backup(self.live, self.dest)
        manifest = Path(made["manifest"])
        info = json.loads(manifest.read_text())
        info["counts"]["probe"] = 99
        manifest.write_text(json.dumps(info))
        report = backup.drill(made["file"], quiet=True)
        self.assertFalse(report["ok"])


class Cli(Base):
    def test_exit_codes(self):
        base = ["--db", str(self.live), "--dir", str(self.dest)]
        self.assertEqual(backup.main(["backup", *base]), 0)
        self.assertEqual(backup.main(["list", *base]), 0)
        self.assertEqual(backup.main(["drill", *base]), 0)
        self.assertEqual(backup.main(["restore", *base]), 3)  # target exists
        self.assertEqual(backup.main(["restore", *base, "--force"]), 0)
        self.assertEqual(backup.main(["drill", "--db", str(self.live), "--dir", str(self.tmp / "none")]), 1)


class Routes(Base):
    def call(self, role, method, path):
        orbit = ThreadingHTTPServer(("127.0.0.1", 0), orbit_as(role))
        threading.Thread(target=orbit.serve_forever, daemon=True).start()
        httpd = api.server(f"http://127.0.0.1:{orbit.server_port}", 0, db_path=str(self.live))
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        for stop in (httpd.startup,):
            self.addCleanup(stop.close)
        for stop in (orbit, httpd):
            self.addCleanup(stop.shutdown)
        request = urllib.request.Request(f"http://127.0.0.1:{httpd.server_port}{path}?workspace=w1",
                                         method=method, headers={"Cookie": "session=maya"})
        try:
            with urllib.request.urlopen(request) as answer:
                return answer.status, json.loads(answer.read())
        except urllib.error.HTTPError as error:
            return error.code, None

    def setUp(self):
        super().setUp()
        patch = mock.patch.dict(os.environ, {"CIRCLEAI_BACKUP_DIR": str(self.dest), "CIRCLEAI_DRILL_SYNC": "1"})
        patch.start()
        self.addCleanup(patch.stop)
        backup.backup(self.live, self.dest)

    def test_member_and_guest_are_refused(self):
        for role in ("member", "guest"):
            self.assertEqual(self.call(role, "GET", "/ai/admin/backups")[0], 403)
            self.assertEqual(self.call(role, "POST", "/ai/admin/backups/drill")[0], 403)

    def test_owner_and_admin_can_list(self):
        for role in ("owner", "admin"):
            status, body = self.call(role, "GET", "/ai/admin/backups")
            self.assertEqual(status, 200)
            self.assertEqual(set(body["backups"][0]), {"name", "size", "created_at", "verified"})
            self.assertTrue(body["backups"][0]["verified"])

    def test_only_the_owner_can_run_the_drill(self):
        self.assertEqual(self.call("admin", "POST", "/ai/admin/backups/drill")[0], 403)
        status, body = self.call("owner", "POST", "/ai/admin/backups/drill")
        self.assertEqual(status, 200)
        self.assertTrue(body["ok"], body)

    def test_off_when_no_folder_is_set(self):
        with mock.patch.dict(os.environ):
            del os.environ["CIRCLEAI_BACKUP_DIR"]
            self.assertEqual(self.call("owner", "GET", "/ai/admin/backups"), (200, {"backups": None}))


    def test_unset_folder_answers_200_with_null_for_admins_and_403_for_members(self):
        with mock.patch.dict(os.environ):
            del os.environ["CIRCLEAI_BACKUP_DIR"]
            self.assertEqual(self.call("admin", "GET", "/ai/admin/backups"), (200, {"backups": None}))
            self.assertEqual(self.call("member", "GET", "/ai/admin/backups")[0], 403)

    def test_backup_admins_list_replaces_the_role_rule(self):
        with mock.patch.dict(os.environ, {"CIRCLEAI_BACKUP_ADMINS": "u2, u3"}):
            self.assertEqual(self.call("owner", "GET", "/ai/admin/backups")[0], 403)
        with mock.patch.dict(os.environ, {"CIRCLEAI_BACKUP_ADMINS": "u2, u1"}):
            self.assertEqual(self.call("member", "GET", "/ai/admin/backups")[0], 200)
            self.assertEqual(self.call("member", "POST", "/ai/admin/backups/drill")[0], 200)

    def test_drill_runs_in_the_background_one_at_a_time(self):
        with mock.patch.dict(os.environ):
            del os.environ["CIRCLEAI_DRILL_SYNC"]
            status, body = self.call("owner", "POST", "/ai/admin/backups/drill")
            self.assertEqual((status, body["status"]), (202, "running"))
            for _ in range(100):
                status, found = self.call("owner", "GET", "/ai/admin/backups/drill/" + body["id"])
                if found["status"] != "running":
                    break
                time.sleep(0.1)
            self.assertEqual((status, found["status"], found["report"]["ok"]), (200, "done", True))
            self.assertEqual(self.call("owner", "GET", "/ai/admin/backups/drill/nope")[0], 404)
            self.mark("x", "running", backup._stamp(1))
            self.assertEqual(self.call("owner", "POST", "/ai/admin/backups/drill")[0], 409)

    def mark(self, drill_id, state, started, report=None):
        db = connect(str(self.live))
        db.execute("INSERT INTO drill_runs (id, state, report, started_at) VALUES (?, ?, ?, ?)",
                   (drill_id, state, report, started))
        db.close()

    def test_drill_status_is_read_from_the_database_not_process_memory(self):
        self.mark("y", "done", backup._stamp(), '{"report": {"ok": true}}')
        status, found = self.call("owner", "GET", "/ai/admin/backups/drill/y")
        self.assertEqual((status, found["status"], found["report"]), (200, "done", {"ok": True}))

    def test_a_drill_running_for_over_15_minutes_does_not_block_a_new_one(self):
        self.mark("old", "running", backup._stamp(16))
        self.assertIsNotNone(backup.start_drill(str(next(self.dest.glob("*.sqlite"))), str(self.live)))

    @unittest.skipUnless(os.name == "posix", "file modes are a POSIX thing")
    def test_backup_files_are_private(self):
        self.assertEqual(os.stat(self.dest).st_mode & 0o777, 0o700)
        for path in self.dest.iterdir():
            self.assertEqual(os.stat(path).st_mode & 0o777, 0o600, path.name)


if __name__ == "__main__":
    unittest.main()
