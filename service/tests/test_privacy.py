import io
import json
import re
import tempfile
import unittest
import zipfile
from pathlib import Path

from circleai import notes, privacy
from circleai.db import connect
from circleai.models import FakeTranscriber
from circleai.readers import Reader

MAYA, DANIEL, PRIYA = Reader("maya", "w1", "owner"), Reader("daniel", "w1", "member"), Reader("priya", "w1", "member")


class Privacy(unittest.TestCase):
    def setUp(self):
        self.db, self.files = connect(":memory:"), tempfile.mkdtemp()
        self.note("Weekly sync", "meeting", "maya")
        self.note("Daniel and Priya", "one_to_one", "daniel", second="priya")

    def note(self, title, kind, by, second=None):
        reader = Reader(by, "w1", "member")
        made = notes.create(self.db, reader, {"title": title, "type": kind, "consent": True, "size": 3, "project_id": "p1", "second_person": second, "file_name": "a.wav"}, lambda _: True)
        notes.add_chunk(self.db, self.files, notes.recording(self.db, reader, made["recording_id"]), 0, b"abc")

    def test_every_logged_action_has_words(self):
        source = "".join(file.read_text(encoding="utf-8") for file in Path(privacy.__file__).parent.glob("*.py") if file.name != "privacy.py")
        kinds = "context|data|decision|feature|insight|key_result|milestone|note|objective|period|project|proposal|scope|settings|share|template"
        self.assertEqual(sorted(set(re.findall(rf'"((?:{kinds})\.[a-z_]+)"', source)) - set(privacy.WORDS)), [])

    def test_the_log_hides_a_private_title_from_anyone_outside_its_2_people(self):
        rows = [row["what"] for row in privacy.audit_log(self.db, MAYA, lambda _: True)]
        self.assertEqual(rows, ["Added the recording of A private note", "Added the recording of Weekly sync"])
        self.assertEqual([row["what"] for row in privacy.audit_log(self.db, Reader("priya", "w1", "admin"), lambda _: True, person="daniel")],
                         ["Added the recording of Daniel and Priya"])

    def test_export_has_guest_replies_and_monthly_counts(self):
        self.db.execute("INSERT INTO shares (id, workspace_id, project_id, token_hash, guest_name, snapshot, by_name, expires_at) "
                        "VALUES ('s1', 'w1', 'p1', 'h', 'Lukas', '{}', 'Maya', '2999-01-01T00:00:00Z')")
        self.db.execute("INSERT INTO guest_replies (share_id, item, kind, text) VALUES ('s1', 't1', 'comment', 'Looks right')")
        self.db.execute("INSERT INTO audit_events (workspace_id, actor_id, action, target) VALUES ('w1', 'maya', 'ask.answer', 'p1')")
        data = zipfile.ZipFile(io.BytesIO(privacy.export(self.db, self.files, MAYA, lambda _: True)))
        self.assertEqual([r["text"] for r in json.loads(data.read("guest-replies.json"))], ["Looks right"])
        self.assertEqual(data.read("question-counts.csv").decode().splitlines()[1].split(",")[1:], ["answer", "1"])
        data = zipfile.ZipFile(io.BytesIO(privacy.export(self.db, self.files, MAYA, lambda _: False)))
        self.assertEqual(json.loads(data.read("guest-replies.json")), [])

    def test_audit_log_csv_does_not_start_a_formula(self):
        for actor in ("=1+1", "\t@x", "-3"):
            self.db.execute("INSERT INTO audit_events (workspace_id, actor_id, action, target) "
                            "VALUES ('w1', ?, 'ask.answer', 'p1')", (actor,))
        data = zipfile.ZipFile(io.BytesIO(privacy.export(self.db, self.files, MAYA, lambda _: True)))
        cells = [line.split(",")[1] for line in data.read("audit-log.csv").decode().splitlines()[1:]]
        self.assertTrue({"'=1+1", "'\t@x", "'-3"} <= set(cells), cells)

    def test_members_cannot_read_the_log_or_export(self):
        for call in (lambda: privacy.audit_log(self.db, DANIEL, lambda _: True), lambda: privacy.export(self.db, self.files, DANIEL, lambda _: True)):
            with self.assertRaises(notes.Refused):
                call()

    def test_export_leaves_out_private_1_1_notes_and_says_how_many(self):
        self.assertEqual(privacy.summary(self.db, MAYA)["private_notes"], 0)  # the owner is in neither 1:1
        data = zipfile.ZipFile(io.BytesIO(privacy.export(self.db, self.files, MAYA, lambda _: True)))
        self.assertIn("Weekly sync", data.read("notes.json").decode())
        self.assertNotIn("Daniel and Priya", b"".join(data.read(name) for name in data.namelist()).decode(errors="ignore"))
        self.assertEqual(len([name for name in data.namelist() if name.startswith("audio/")]), 1)
