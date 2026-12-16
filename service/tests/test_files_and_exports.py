"""Audio, exports, guest links, settings and AI keys: who can reach what (D18, D47, D149, D171)."""
import io
import json
import os
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
import zipfile
from http.server import ThreadingHTTPServer
from pathlib import Path

from circleai import home, notes, objectives, privacy, providers, retention, settings, shares
from circleai.api import server
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader
from tests import test_permissions as base
from tests.test_permissions import DANIEL, GUS, MAYA, OLGA, OPEN, PRIYA, SHUT, code

base.USERS.update({"priya": ("member", "w1"), "daniel": ("member", "w1")})


def make(db, files, reader, kind="meeting", file_name="a.mp3", data=b"SOUND", **more):
    made = notes.create(db, reader, {"title": "Weekly", "type": kind, "size": len(data), "project_id": "p1", "consent": True,
                                     "file_name": file_name, "second_person": more.get("second"), **more}, OPEN, reader.user_id.title())
    record = notes.recording(db, reader, made["recording_id"])
    notes.add_chunk(db, files, record, 0, data)
    return made


class Web(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.files = Path(self.tmp.name, "files")
        fake = ThreadingHTTPServer(("127.0.0.1", 0), base.Fake)
        self.httpd = server(f"http://127.0.0.1:{fake.server_port}", 0, files=str(self.files))
        for httpd in (fake, self.httpd):
            threading.Thread(target=httpd.serve_forever, daemon=True).start()
            self.addCleanup(httpd.server_close)
            self.addCleanup(httpd.shutdown)
        self.db = self.httpd.memory
        self.root = f"http://127.0.0.1:{self.httpd.server_port}/ai"

    def get(self, path, who="maya", workspace="w1", headers=False):
        request = urllib.request.Request(f"{self.root}/workspaces/{workspace}{path}", headers={"Cookie": f"session={who}"})
        try:
            with urllib.request.urlopen(request) as response:
                return (response.status, response.read(), response.headers) if headers else (response.status, response.read())
        except urllib.error.HTTPError as error:
            with error:
                return (error.code, error.read(), error.headers) if headers else (error.code, error.read())


class AudioAccess(Web):
    def setUp(self):
        super().setUp()
        self.note = make(self.db, self.files, MAYA)["note_id"]
        self.private = make(self.db, self.files, MAYA, "one_to_one", second="daniel")["note_id"]

    def test_the_author_gets_the_sound_with_safe_headers(self):
        status, body, headers = self.get(f"/notes/{self.note}/audio", headers=True)
        self.assertEqual((status, body), (200, b"SOUND"))
        self.assertEqual((headers["Content-Type"], headers["X-Content-Type-Options"]), ("audio/mpeg", "nosniff"))

    def test_a_file_name_that_looks_like_a_web_page_is_never_served_as_one(self):
        for name in ("x.html", "x.svg", "x.js", "../../x.html"):
            note = make(self.db, self.files, MAYA, file_name=name)["note_id"]
            _, _, headers = self.get(f"/notes/{note}/audio", headers=True)
            self.assertEqual(headers["Content-Type"], "application/octet-stream", name)
            self.assertEqual(headers["X-Content-Type-Options"], "nosniff")

    def test_a_third_member_another_workspace_and_a_stranger_get_404_or_401(self):
        for who, workspace, expected in (("priya", "w1", 404), ("olga", "w2", 404), ("nobody", "w1", 401)):
            self.assertEqual(self.get(f"/notes/{self.private}/audio", who, workspace)[0], expected, who)
        self.assertEqual(self.get(f"/notes/{self.private}/audio", "daniel")[0], 200)

    def test_a_guest_gets_no_audio_and_no_transcript_lines(self):
        self.db.execute("UPDATE notes SET second_person = 'gus' WHERE id = ?", (self.private,))
        self.db.execute("INSERT INTO transcript_lines (note_id, seq, speaker, start_s, end_s, text) VALUES (?, 0, 'Maya', 0, 1, 'secret words')", (self.private,))
        status, body = self.get(f"/notes/{self.private}/audio", "gus")
        self.assertIn(status, (403, 404))
        status, body = self.get(f"/notes/{self.private}", "gus")
        self.assertNotIn(b"secret words", body)

    def test_guessed_paths_reach_no_file(self):
        outside = Path(self.tmp.name, "secret.txt")
        outside.write_text("top secret")
        for path in ("/notes/../../secret.txt/audio", f"/notes/%2e%2e%2f%2e%2e%2fsecret.txt/audio", "/notes/..%2fsecret.txt/audio",
                     f"/notes/{outside}/audio", "/notes/%2Fetc%2Fpasswd/audio", "/recordings/../x/chunks", "/recordings/%2e%2e/chunks"):
            status, body = self.get(path)
            self.assertIn(status, (400, 404), path)
            self.assertNotIn(b"top secret", body)

    def test_the_upload_folder_name_never_comes_from_the_file_name(self):
        made = make(self.db, self.files, MAYA, file_name="../../escape.mp3")
        folders = {p.parent.resolve() for p in self.files.rglob("*") if p.is_file()}
        self.assertTrue(all(self.files.resolve() in folder.parents or folder == self.files.resolve() for folder in folders))
        self.assertFalse(Path(self.tmp.name, "escape.mp3").exists())


class AudioDeletion(unittest.TestCase):
    def test_deleted_means_the_file_is_gone_and_the_row_says_so(self):
        with tempfile.TemporaryDirectory() as tmp:
            db, files = connect(":memory:"), Path(tmp)
            made = make(db, files, MAYA)
            db.execute("UPDATE notes SET created_at = '2020-01-01T00:00:00Z' WHERE id = ?", (made["note_id"],))
            db.execute("INSERT INTO jobs (note_id, state) VALUES (?, 'done')", (made["note_id"],))
            db.execute("INSERT INTO project_rules (workspace_id, project_id, audio_delete_days) VALUES ('w1', 'p1', 7)")
            retention.sweep(db, files)
            self.assertEqual([p for p in files.rglob("*") if p.is_file() and p.name != "0"], [])
            row = db.execute("SELECT audio_deleted_at FROM recordings WHERE id = ?", (made["recording_id"],)).fetchone()
            self.assertIsNotNone(row[0])
            self.assertTrue(notes.view(db, MAYA, notes.readable(db, MAYA, made["note_id"], OPEN))["audio_deleted"])
            self.assertEqual(notes.audio(db, files, made["note_id"])[1], [])


class Exports(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.files = Path(self.tmp.name)
        self.db = connect(":memory:")

    def zip(self, reader=MAYA, open_=OPEN):
        return zipfile.ZipFile(io.BytesIO(privacy.export(self.db, self.files, reader, open_)))

    def text(self, **kw):
        archive = self.zip(**kw)
        return "\n".join(archive.read(name).decode("utf-8", "replace") for name in archive.namelist() if not name.startswith("audio/"))

    def test_the_setting_decides_who_may_export(self):
        for allowed, reader, ok in (("nobody", MAYA, False), ("owner", Reader("ada", "w1", "admin"), False), ("owner", MAYA, True),
                                    ("admins", DANIEL, False), ("admins", Reader("ada", "w1", "admin"), True)):
            settings.put(self.db, MAYA, {"export_by": allowed}, "settings.workspace")
            if ok:
                self.zip(reader)
            else:
                self.assertEqual(code(lambda: self.zip(reader))[0], 403, (allowed, reader.role))

    def test_private_things_and_closed_projects_stay_out(self):
        private = make(self.db, self.files, MAYA, "one_to_one", second="daniel", title="PRIVATEPAY")["note_id"]
        memo = make(self.db, self.files, DANIEL, "voice_memo", title="DANIELMEMO")["note_id"]
        from circleai import decisions
        decisions.add(self.db, MAYA, "p1", {"title": "PRIVATEDECISION", "note_id": private}, "Maya", OPEN)
        decisions.add(self.db, MAYA, "p2", {"title": "SHUTDECISION"}, "Maya", lambda _: True)
        home.add(self.db, MAYA, "p2", {"title": "SHUTSCOPE", "in_scope": True}, "Maya")
        home.add(self.db, MAYA, "p1", {"title": "OPENSCOPE", "in_scope": True}, "Maya")
        objectives.add(self.db, MAYA, {"period": "2026-Q4", "name": "HIDDENGOAL", "visible": "admins"})
        text = self.text()
        for word in ("PRIVATEPAY", "DANIELMEMO", "PRIVATEDECISION", "SHUTDECISION", "SHUTSCOPE", "HIDDENGOAL"):
            self.assertNotIn(word, text)
        self.assertIn("OPENSCOPE", text)

    def test_an_audio_file_name_cannot_write_outside_the_zip_folder(self):
        make(self.db, self.files, MAYA, file_name="a.mp3/../../../evil")
        for name in self.zip().namelist():
            self.assertNotIn("..", name)
            self.assertEqual(name.count("/"), name.count("/") if not name.startswith("audio/") else 1, name)


class Guests(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")
        self.db.execute("INSERT INTO project_rules (workspace_id, project_id, access, guests, ai, audio_delete_days) VALUES ('w1', 'p1', 'workspace', 1, 'workspace', NULL)")

    def link(self, **more):
        os.environ.pop("CIRCLEAI_ORBIT_DB", None)
        made = self.db.execute("INSERT INTO shares (id, workspace_id, project_id, token_hash, guest_name, by_name, expires_at) VALUES ('s1', 'w1', 'p1', ?, 'Gus', 'Maya', ?)",
                               (shares._hash("tok"), more.get("expires", "2999-01-01T00:00:00Z")))
        return "tok"

    def test_expiry_and_revoke_end_the_link(self):
        token = self.link()
        self.assertEqual(shares.link(self.db, token)["id"], "s1")
        self.db.execute("UPDATE shares SET expires_at = '2000-01-01T00:00:00Z'")
        self.assertEqual(code(lambda: shares.link(self.db, token))[0], 404)
        self.db.execute("UPDATE shares SET expires_at = '2999-01-01T00:00:00Z'")
        shares.revoke(self.db, MAYA, "s1")
        self.assertEqual(code(lambda: shares.link(self.db, token))[0], 404)

    def test_only_the_lead_or_an_admin_revokes_and_only_in_the_same_workspace(self):
        self.link()
        self.assertEqual(code(lambda: shares.revoke(self.db, DANIEL, "s1"))[0], 403)
        self.assertEqual(code(lambda: shares.revoke(self.db, OLGA, "s1"))[0], 404)

    def test_the_database_holds_a_hash_and_the_token_is_long_and_random(self):
        self.link()
        self.assertNotIn("tok", [row[0] for row in self.db.execute("SELECT token_hash FROM shares")])
        self.assertEqual(len(shares._hash("tok")), 64)
        source = Path(shares.__file__).read_text(encoding="utf-8")
        self.assertIn("secrets.token_urlsafe(32)", source)


class GuestLog(Web):
    def test_the_server_log_never_holds_the_link_token(self):
        import contextlib
        log = io.StringIO()
        with contextlib.redirect_stderr(log):
            for method in ("GET", "POST"):
                request = urllib.request.Request(f"{self.root}/guest/SECRETTOKEN123", method=method, data=b"{}" if method == "POST" else None)
                with self.assertRaises(urllib.error.HTTPError) as caught:
                    urllib.request.urlopen(request)
                caught.exception.close()
        self.assertNotIn("SECRETTOKEN123", log.getvalue())


class Secrets(Web):
    def test_no_read_returns_a_stored_key(self):
        self.db.execute("INSERT INTO settings (workspace_id, data) VALUES ('w1', ?)", (json.dumps({
            "ai": {"language": {"provider": "openai", "base_url": "https://api.openai.com/v1", "model": "m", "key": "sk-SECRETKEY123"}},
            "mail": {"key": "re_SECRETMAILKEY", "from": "a@example.com"}}),))
        for path in ("/settings/ai", "/settings/email", "/settings/workspace"):
            status, body = self.get(path)
            self.assertNotIn(b"SECRETKEY", body, path)
            self.assertNotIn(b"SECRETMAILKEY", body, path)

    def test_only_the_server_owner_can_point_a_model_at_an_address(self):
        os.environ["CIRCLEAI_MODEL_URLS"] = "http://models.internal.example:11434/v1"
        self.addCleanup(os.environ.pop, "CIRCLEAI_MODEL_URLS", None)
        admin = Reader("ada", "w1", "admin")
        for address in ("http://169.254.169.254/latest/", "http://127.0.0.1:8080/v1", "http://localhost/v1", "http://[::1]/v1"):
            with self.assertRaises(Refused) as caught:
                providers.configure(self.db, admin, {"part": "language", "provider": "local", "base_url": address, "model": "m"}, False)
            self.assertEqual(caught.exception.status, 403, address)
        providers.configure(self.db, admin, {"part": "language", "provider": "local", "base_url": "http://models.internal.example:11434/v1", "model": "m"}, False)
        providers.configure(self.db, admin, {"part": "language", "provider": "local", "base_url": "http://127.0.0.1:11434/v1", "model": "m"}, True)
        self.assertEqual(code(lambda: providers.configure(self.db, DANIEL, {"part": "language", "provider": "local", "base_url": "http://x/v1", "model": "m"}, False))[0], 403)

    def test_an_address_cannot_carry_credentials_or_a_query(self):
        for address in ("http://user:pass@127.0.0.1/v1", "http://127.0.0.1/v1?x=1", "file:///etc/passwd", "ftp://x/v1"):
            self.assertEqual(code(lambda: providers.configure(self.db, MAYA, {"part": "language", "provider": "local", "base_url": address, "model": "m"}, True))[0], 400, address)

    def test_the_servers_own_output_never_holds_a_key_or_transcript_text(self):
        for path in Path(providers.__file__).parent.glob("*.py"):
            for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
                if "print(" in line:
                    self.assertNotRegex(line, r"key|transcript|text|body|segment", f"{path.name}:{number}")


if __name__ == "__main__":
    unittest.main()
