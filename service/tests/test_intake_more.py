import csv
import io
import json
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock

from circleai import intake
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader
from tests.test_intake_public import FIELDS, ORBIT, ORBIT_TASK, OPEN, OWNER, solve

MEMBER = Reader("maya", "w1", "member")
PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 20
WITH_FILE = FIELDS + [{"id": "shot", "label": "Screenshot", "type": "file", "required": False, "options": []}]


class Base(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")
        self.files = tempfile.mkdtemp()
        self.addCleanup(__import__("shutil").rmtree, self.files)
        for patch in (mock.patch.object(intake.mail, "account", return_value=("key", "a@x.example")),
                      mock.patch.object(intake.mail, "send", side_effect=lambda using, to, subject, text: self.sent.append((to, subject, text))),
                      mock.patch.dict("os.environ", {"CIRCLEAI_PUBLIC_URL": "https://app.example"})):
            patch.start()
            self.addCleanup(patch.stop)
        self.sent = []
        self.form = intake.add(self.db, OWNER, "p1", {"title": "Bug", "fields": WITH_FILE, "public": True}, OPEN, ORBIT, "/base")["id"]
        self.slug = intake.one(self.db, OWNER, self.form, OPEN)["public_link"].removeprefix("/f/")

    def member_ticket(self, **more):
        return intake.submit(self.db, MEMBER, self.form, {"title": "T", "description": "D", "answers": {"severity": "High"}, **more}, OPEN, ORBIT, "/base", "Maya", "m@x.example")


class Files(Base):
    def test_a_file_goes_with_the_ticket_and_downloads_for_the_owner_only(self):
        made = intake.upload_member(self.db, self.files, MEMBER, self.form, OPEN, "shot.PNG", PNG)
        sent = self.member_ticket(files=[made["id"]])
        found = intake.one_ticket(self.db, OWNER, sent["id"], OPEN)
        self.assertEqual(found["files"], [{"id": made["id"], "name": "shot.PNG", "size": len(PNG)}])
        self.assertEqual(intake.download(self.db, self.files, OWNER, sent["id"], made["id"], OPEN), ("shot.PNG", PNG))
        with self.assertRaises(Refused):
            intake.download(self.db, self.files, Reader("lukas", "w1", "member"), sent["id"], made["id"], OPEN)
        with self.assertRaises(Refused):  # the same file cannot ride on a second ticket
            self.member_ticket(files=[made["id"]])

    def test_the_rules_for_what_is_stored(self):
        up = lambda name, data: intake.upload_member(self.db, self.files, MEMBER, self.form, OPEN, name, data)
        for name, data in (("run.exe", b"MZ"), ("a.png", b"not a png"), ("a.pdf", b"x" * 10), ("a.txt", b"a\x00b"), ("", PNG), ("a.png", b"")):
            with self.assertRaises(Refused, msg=name):
                up(name, data)
        with self.assertRaises(Refused) as error:
            up("big.txt", b"a" * (intake.MAX_FILE + 1))
        self.assertEqual(error.exception.status, 413)
        self.assertTrue(up("../../etc/pass wd.log", b"line\n")["name"].endswith("pass wd.log"))
        self.assertEqual([p.name for p in (Path(self.files) / "intake").iterdir()][0].count("."), 0)  # no extension, so nothing runs from disk

    def test_a_form_without_a_file_field_takes_none(self):
        plain = intake.add(self.db, OWNER, "p1", {"title": "Plain", "fields": FIELDS}, OPEN, ORBIT, "/base")["id"]
        with self.assertRaises(Refused):
            intake.upload_member(self.db, self.files, MEMBER, plain, OPEN, "a.png", PNG)

    def test_a_public_sender_uploads_then_sends_with_the_captcha(self):
        made = intake.upload_public(self.db, self.files, self.slug, "1.1.1.1", "a.png", PNG)
        body = {"title": "T", "description": "D", "email": "m@x.example", "answers": {"severity": "Low"}, "files": [made["id"]], "altcha": solve(self.db)}
        with self.assertRaises(Refused):  # another address cannot use the file
            intake.public_submit(self.db, self.slug, body, "2.2.2.2", lambda job: job())
        intake.public_submit(self.db, self.slug, {**body, "altcha": solve(self.db)}, "1.1.1.1", lambda job: job())
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM intake_files WHERE ticket_id IS NOT NULL").fetchone()[0], 1)


class Admin(Base):
    def test_merge_shows_the_status_of_the_ticket_it_was_merged_into(self):
        first, second = self.member_ticket(), self.member_ticket()
        intake.accept(self.db, OWNER, first["id"], OPEN, ORBIT_TASK, "/base")
        intake.duplicate(self.db, OWNER, second["id"], {"of": first["id"]}, OPEN, lambda job: job())
        self.assertEqual(intake.one_ticket(self.db, OWNER, second["id"], OPEN)["duplicate_of"], "REQ-1")

    def test_a_public_sender_hears_about_a_duplicate_with_the_status_of_the_twin(self):
        body = lambda: {"title": "T", "description": "D", "email": "m@x.example", "answers": {"severity": "Low"}, "altcha": solve(self.db)}
        first = intake.public_submit(self.db, self.slug, body(), "1.1.1.1", lambda job: job())["code"]
        second = intake.public_submit(self.db, self.slug, body(), "2.2.2.2", lambda job: job())["code"]
        tokens = [mail[2].split("/status/")[1].split()[0] for mail in self.sent]
        for token in tokens:
            intake.confirm(self.db, token)
        ids = {row["code"]: row["id"] for row in intake.listing_tickets(self.db, OWNER, OPEN)["waiting"]}
        intake.accept(self.db, OWNER, ids[first], OPEN, ORBIT_TASK, "/base", later=lambda job: job())
        intake.duplicate(self.db, OWNER, ids[second], {"of": ids[first]}, OPEN, lambda job: job())
        seen = intake.status(self.db, tokens[1])
        self.assertEqual((seen["status"], seen["twin"]), ("duplicate", {"code": first, "status": "accepted"}))
        self.assertIn(first, self.sent[-1][2])

    def test_only_the_owner_deletes_a_form_and_its_tickets_and_files_go_with_it(self):
        made = intake.upload_member(self.db, self.files, MEMBER, self.form, OPEN, "a.png", PNG)
        sent = self.member_ticket(files=[made["id"]])
        intake.reject(self.db, OWNER, sent["id"], {"reply": "No"}, OPEN, name="Hana")  # leaves a reply row to delete
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM intake_replies").fetchone()[0], 1)
        with self.assertRaises(Refused):
            intake.remove(self.db, Reader("adam", "w1", "admin"), self.form, OPEN, self.files)
        self.assertEqual(intake.remove(self.db, OWNER, self.form, OPEN, self.files), {"deleted_tickets": 1})
        for table in ("intake_forms", "intake_tickets", "intake_files", "intake_replies"):
            self.assertEqual(self.db.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0], 0, table)
        self.assertEqual(list((Path(self.files) / "intake").iterdir()), [])
        with self.assertRaises(Refused):
            intake.one_ticket(self.db, OWNER, sent["id"], OPEN)

    def test_the_csv_is_for_managers_and_text_cannot_run_as_a_formula(self):
        self.member_ticket(title="=HYPERLINK(1)")
        with self.assertRaises(Refused):
            intake.export_csv(self.db, MEMBER, OPEN)
        rows = list(csv.reader(io.StringIO(intake.export_csv(self.db, OWNER, OPEN))))
        self.assertEqual(rows[0][:4], ["Code", "Form", "Title", "Status"])
        self.assertEqual(rows[1][:4], ["REQ-1", "Bug", "'=HYPERLINK(1)", "new"])

    def test_rejected_tickets_go_after_90_days_and_stray_files_after_a_day(self):
        kept, gone = self.member_ticket(), self.member_ticket()
        intake.reject(self.db, OWNER, gone["id"], {"reply": "No"}, OPEN)
        intake.reject(self.db, OWNER, kept["id"], {"reply": "No"}, OPEN)
        stray = intake.upload_member(self.db, self.files, MEMBER, self.form, OPEN, "a.png", PNG)["id"]
        old = lambda days: (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")
        self.db.execute("UPDATE intake_tickets SET decided_at = ? WHERE id = ?", (old(91), gone["id"]))
        self.db.execute("UPDATE intake_tickets SET decided_at = ? WHERE id = ?", (old(89), kept["id"]))
        self.db.execute("UPDATE intake_files SET created_at = ? WHERE id = ?", (old(2), stray))
        intake.sweep(self.db, self.files)
        self.assertEqual([r[0] for r in self.db.execute("SELECT id FROM intake_tickets")], [kept["id"]])
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM intake_files").fetchone()[0], 0)
        self.assertEqual(list((Path(self.files) / "intake").iterdir()), [])

    def test_answers_go_after_90_days_whatever_the_status(self):
        old, new = self.member_ticket(), self.member_ticket()
        for i, days in ((old["id"], 91), (new["id"], 89)):
            when = (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")
            self.db.execute("UPDATE intake_tickets SET answers_json = '{\"a\": 1}', created_at = ? WHERE id = ?", (when, i))
        intake.sweep(self.db, self.files)
        got = lambda i: self.db.execute("SELECT answers_json FROM intake_tickets WHERE id = ?", (i,)).fetchone()[0]
        self.assertEqual((got(old["id"]), got(new["id"])), ("{}", '{"a": 1}'))


if __name__ == "__main__":
    unittest.main()
