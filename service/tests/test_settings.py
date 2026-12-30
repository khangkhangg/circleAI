import base64
import json
import os
import shutil
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest import mock

from circleai import mail, retention
from circleai.api import server
from circleai.db import connect

PEOPLE = {"session=maya": ("maya", "owner"), "session=daniel": ("daniel", "admin"),
          "session=priya": ("priya", "member")}
PNG = "data:image/png;base64," + base64.b64encode(b"\x89PNG\r\n\x1a\nxxxx").decode()
QUOTE = "I will send the quote by Friday."


class Fake(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send(self, status, body):
        self.send_response(status)
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def read(self):
        return self.rfile.read(int(self.headers.get("Content-Length") or 0))


class FakeOrbit(Fake):
    def do_GET(self):
        who = PEOPLE.get(self.headers.get("Cookie"))
        if not who:
            return self.send(401, {})
        if self.path == "/api/v1/auth/me":
            return self.send(200, {"id": who[0], "name": who[0].title(), "email": f"{who[0]}@x.example", "root": who[0] == "maya"})
        if self.path == "/api/v1/workspaces":
            return self.send(200, [{"id": "w1", "role": who[1]}])
        if "/members" in self.path:
            return self.send(200, {"items": [{"user_id": p, "email": f"{p}@x.example", "role": r}
                                             for p, r in PEOPLE.values()], "next_cursor": None})
        if self.path.endswith("/statuses"):
            return self.send(200, {"items": [{"id": "s1", "category": "unstarted", "name": "To do"}]})
        return self.send(404, {})

    def do_POST(self):
        self.read()
        return self.send(200, {"id": "t1", "version": 1})

    def do_PUT(self):
        self.server.smtp.append(json.loads(self.read()))
        owner = PEOPLE[self.headers["Cookie"]][1] == "owner"
        return self.send(200 if owner else 403, {})


class FakeCloud(Fake):
    """An OpenAI-compatible provider and Resend in one."""

    def do_POST(self):
        body = self.read()
        self.server.seen.append((self.path, self.headers.get("Authorization"), body))
        if self.headers.get("Authorization") == "Bearer wrong":
            return self.send(401, {"error": "Incorrect API key provided: wrong"})
        if self.path == "/v1/audio/transcriptions":
            return self.send(200, {"segments": [
                {"speaker": "A", "start": 0, "end": 4, "text": "I will send the quote"},
                {"speaker": "A", "start": 4, "end": 8, "text": "by Friday."}]})
        if self.path == "/v1/chat/completions":
            reply = {"summary": "They agreed on a quote.", "tasks": [
                {"title": "Send the quote", "owner": "Speaker 1", "date_words": "by Friday", "quote": QUOTE,
                 "speaker": "Speaker 1", "time": 0},
                {"title": "Invented", "owner": None, "date_words": None, "quote": "Buy a boat",
                 "speaker": "Speaker 1", "time": 0}], "date_changes": []}
            return self.send(200, {"choices": [{"message": {"content": f"```json\n{json.dumps(reply)}\n```"}}]})
        return self.send(200, {"id": "email"})


def run(test, httpd):
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    test.addCleanup(httpd.server_close)
    test.addCleanup(httpd.shutdown)
    return f"http://127.0.0.1:{httpd.server_port}"


class Settings(unittest.TestCase):
    def setUp(self):
        demo = mock.patch.dict(os.environ, {"CIRCLEAI_DEMO_SPEECH": "1"})
        demo.start()
        self.addCleanup(demo.stop)
        self.orbit = ThreadingHTTPServer(("127.0.0.1", 0), FakeOrbit)
        self.cloud = ThreadingHTTPServer(("127.0.0.1", 0), FakeCloud)
        self.orbit.smtp, self.cloud.seen = [], []
        self.there = run(self, self.cloud)
        self.files = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.files, True)
        self.httpd = server(run(self, self.orbit), 0, files=self.files, inline=True)
        self.url = run(self, self.httpd)
        self.db = connect(self.httpd.db_path)
        self.addCleanup(self.db.close)
        for patch in (mock.patch.object(mail, "RESEND_URL", self.there + "/emails"),
                      mock.patch.dict(os.environ, {"RESEND_API_KEY": "", "RESEND_FROM": ""})):
            patch.start()
            self.addCleanup(patch.stop)

    def call(self, method, path, body=None, who="maya"):
        data = body if isinstance(body, bytes) else None if body is None else json.dumps(body).encode()
        headers = {"Cookie": f"session={who}"}
        if data is not None:
            headers["Content-Type"] = "application/octet-stream" if isinstance(body, bytes) else "application/json"
        request = urllib.request.Request(self.url + "/ai/workspaces/w1" + path, data=data, method=method,
                                         headers=headers)
        try:
            with urllib.request.urlopen(request) as response:
                raw = response.read()
                kind = response.headers["Content-Type"]
                return response.status, json.loads(raw) if kind == "application/json" else raw
        except urllib.error.HTTPError as error:
            with error:
                return error.code, json.load(error)

    def use(self, part, **change):
        body = {"part": part, "provider": "local", "base_url": self.there + "/v1", "model": "m-diarize",
                "key": "sk-secret"} | change
        return self.call("PUT", "/settings/ai", body)

    def meeting(self, who="maya"):
        made = self.call("POST", "/notes", {"title": "Sync", "project_id": "p1", "type": "meeting", "consent": True,
                                            "file_name": "a.m4a", "size": 3}, who)[1]
        self.call("PUT", f"/recordings/{made['recording_id']}/chunks/0", b"abc", who)
        self.call("POST", f"/recordings/{made['recording_id']}/done", {"chunks": 1}, who)
        return made["note_id"]

    def test_only_admins_see_or_change_settings_and_no_key_comes_back(self):
        self.assertEqual(self.use("language")[0], 200)
        for path in ("/settings/ai", "/settings/email"):
            self.assertEqual(self.call("GET", path, who="priya")[0], 403)
        self.assertEqual(self.call("PUT", "/settings/ai", {"part": "language", "provider": "none"}, "priya")[0], 403)
        self.call("PUT", "/settings/email", {"key": "re_secret", "from": "a@x.example"})
        seen = json.dumps([self.call("GET", p)[1] for p in ("/settings/ai", "/settings/email", "/privacy")])
        self.assertNotIn("secret", seen)
        self.assertTrue(self.call("GET", "/settings/ai")[1]["language"]["has_key"])
        self.assertNotIn("secret", json.dumps(self.call("GET", "/audit")[1]))

    def test_a_stored_key_is_never_sent_to_a_new_address(self):
        self.use("language")
        self.use("language", key="")
        self.assertTrue(self.call("GET", "/settings/ai")[1]["language"]["has_key"])
        self.use("language", key="", base_url="http://127.0.0.1:1/v1")
        self.assertFalse(self.call("GET", "/settings/ai")[1]["language"]["has_key"])
        self.assertEqual(self.use("language", key="two words")[0], 400)
        self.assertEqual(self.use("speech", provider="deepseek")[0], 400)

    def test_the_connection_test_reports_without_echoing_the_reply(self):
        self.use("language")
        self.assertEqual(self.call("POST", "/settings/ai/test", {"part": "language"})[0], 200)
        self.use("speech", key="wrong")
        status, body = self.call("POST", "/settings/ai/test", {"part": "speech"})
        self.assertEqual(status, 502)
        self.assertIn("API key", body["error"])
        self.assertNotIn("Incorrect", body["error"])

    def test_transcript_proposals_and_summary_come_from_the_provider(self):
        self.use("language", model="llm")
        self.use("speech")
        note = self.call("GET", f"/notes/{self.meeting()}")[1]
        self.assertEqual((note["state"], note["error"]), ("done", None))
        self.assertEqual([line["text"] for line in note["lines"]], [QUOTE])
        self.assertEqual(note["summary"], "They agreed on a quote.")
        self.assertEqual([item["state"] for item in note["items"]], ["draft"])  # until names are confirmed
        self.assertEqual(self.db.execute("SELECT title, sample FROM proposals").fetchall(), [("Send the quote", 0)])

    def test_ai_off_sends_nothing_to_a_remote_speech_model(self):
        self.use("speech", base_url="https://speech.invalid/v1")
        self.db.execute("INSERT INTO project_rules (workspace_id, project_id, ai) VALUES ('w1', 'p1', 'off')")
        note = self.call("GET", f"/notes/{self.meeting()}")[1]
        self.assertEqual(note["state"], "failed")
        self.assertIn("AI is off", note["error"])

    def test_the_privacy_line_names_the_cloud_provider(self):
        self.assertIn("stays on this server", self.call("GET", "/privacy")[1]["line"])
        self.use("language", provider="deepseek", model="")
        summary = self.call("GET", "/privacy", who="priya")[1]
        self.assertEqual((summary["remote"], "DeepSeek" in summary["line"]), (True, True))

    def test_the_privacy_line_follows_the_speech_provider(self):
        line = lambda: self.call("GET", "/privacy")[1]["line"]
        self.assertEqual(line(), "No speech model is set. Audio stays on this server")
        self.use("speech")
        self.assertIn("Audio goes to your own model at 127.0.0.1", line())
        self.use("speech", provider="openai", model="")
        self.assertEqual(line(), "Audio is sent to OpenAI")

    def test_with_no_speech_model_nothing_is_invented(self):
        with mock.patch.dict(os.environ):
            os.environ.pop("CIRCLEAI_DEMO_SPEECH")
            httpd = server(run(self, self.orbit), 0, files=self.files, inline=True)
        self.url = run(self, httpd)
        self.db = connect(httpd.db_path)
        self.addCleanup(self.db.close)
        note_id = self.meeting()
        note = self.call("GET", f"/notes/{note_id}")[1]
        self.assertEqual((note["state"], note["lines"], note["items"]), ("not_transcribed", [], []))
        self.assertEqual(self.call("GET", "/notes")[1]["notes"][0]["state"], "not_transcribed")
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM proposals").fetchone()[0], 0)
        self.use("speech")  # once a model is set the same audio can be read
        self.assertEqual(self.call("POST", f"/notes/{note_id}/retry", {})[0], 200)
        self.assertEqual(self.call("GET", f"/notes/{note_id}")[1]["state"], "done")

    def test_the_recorder_or_an_admin_deletes_a_note_and_its_audio(self):
        note_id = self.meeting()
        self.assertTrue(list(Path(self.files).rglob("0")))
        self.db.execute("UPDATE proposals SET state = 'applied' WHERE rowid = (SELECT MIN(rowid) FROM proposals)")
        self.db.commit()
        self.assertIn(self.call("DELETE", f"/notes/{note_id}", who="priya")[0], (403, 404))
        self.assertEqual(self.call("DELETE", f"/notes/{note_id}", who="daniel")[0], 200)
        self.assertEqual(self.call("GET", f"/notes/{note_id}")[0], 404)
        self.assertEqual(list(Path(self.files).rglob("0")), [])
        counts = [self.db.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
                  for table in ("transcript_lines", "jobs", "recordings")]
        self.assertEqual(counts, [0, 0, 0])
        self.assertEqual([row[0] for row in self.db.execute("SELECT state FROM proposals")], ["applied"])  # its task stays
        self.assertEqual(self.call("DELETE", f"/notes/{note_id}")[0], 404)

    def test_the_email_key_also_sets_the_base_apps_mail_server(self):
        body = {"key": "re_secret", "from": "CircleAI <a@x.example>"}
        self.assertEqual(self.call("PUT", "/settings/email", body)[1]["base"], "set")
        self.assertEqual((self.orbit.smtp[0]["host"], self.orbit.smtp[0]["password"]), ("smtp.resend.com", "re_secret"))
        self.assertEqual(self.call("PUT", "/settings/email", body, "daniel")[1]["base"], "not_allowed")
        self.assertEqual(self.call("POST", "/settings/email/test", {})[0], 200)
        self.assertEqual(json.loads(self.cloud.seen[-1][2])["to"], ["maya@x.example"])

    def test_environment_variables_are_the_fallback(self):
        os.environ.update(RESEND_API_KEY="re_env", RESEND_FROM="env@x.example")
        self.call("PUT", "/settings/email", {"from": "other@x.example"})
        self.call("POST", "/settings/email/test", {})
        path, auth, body = self.cloud.seen[-1]
        self.assertEqual((auth, json.loads(body)["from"]), ("Bearer re_env", "env@x.example"))

    def test_people_with_items_get_1_email_with_no_meeting_content(self):
        self.call("PUT", "/settings/email", {"key": "re_secret", "from": "a@x.example", "app_url": "http://cai.test"})
        self.use("language", model="llm")
        self.use("speech")
        note = self.meeting()
        names = {"names": {"Speaker 1": {"name": "Priya", "person_id": "priya"}}}
        self.call("POST", f"/notes/{note}/names", names)
        self.call("POST", f"/notes/{note}/names", names)
        sent = [json.loads(body) for path, _, body in self.cloud.seen if path == "/emails"]
        self.assertEqual([m["to"] for m in sent], [["priya@x.example"]])
        self.assertIn("http://cai.test/inbox", sent[0]["text"])
        self.assertNotIn("quote", sent[0]["text"] + sent[0]["subject"])

    def test_logo_licence_and_upload_limit(self):
        self.assertEqual(self.call("PUT", "/settings/workspace", {"logo": PNG, "licence": "MIT", "max_upload_mb": 1})[0], 200)
        seen = self.call("GET", "/settings/workspace", who="priya")[1]
        self.assertEqual((seen["logo"], seen["licence"]), (PNG, "MIT"))
        svg = "data:image/svg+xml;base64," + base64.b64encode(b"<svg/>").decode()
        self.assertEqual(self.call("PUT", "/settings/workspace", {"logo": svg})[0], 400)
        self.assertEqual(self.call("PUT", "/settings/workspace", {"licence": "x"}, "priya")[0], 403)
        status, body = self.call("POST", "/notes", {"title": "Big", "type": "meeting", "consent": True,
                                                    "size": 2 * 1024 * 1024})
        self.assertEqual((status, body["error"]), (413, "The file is larger than 1 MB"))

    def test_the_owner_decides_who_may_export(self):
        self.assertEqual(self.call("PUT", "/settings/workspace", {"export_by": "admins"}, "daniel")[0], 403)
        self.call("PUT", "/settings/workspace", {"export_by": "owner"})
        self.assertEqual(self.call("POST", "/export", {}, "daniel")[0], 403)
        self.assertEqual(self.call("POST", "/export", {})[0], 200)
        self.call("PUT", "/settings/workspace", {"export_by": "nobody"})
        self.assertEqual(self.call("POST", "/export", {})[0], 403)

    def old_note_with_proof(self):
        self.use("language", model="llm")
        self.use("speech")
        note = self.meeting()
        self.db.execute("CREATE TRIGGER IF NOT EXISTS t AFTER INSERT ON jobs BEGIN SELECT 1; END")
        self.db.execute("UPDATE notes SET created_at = '2000-01-01T00:00:00Z'")
        self.call("PUT", "/settings/workspace", {"audio_days": 7})
        return note

    def chunks(self):
        return sorted(p.name for p in Path(self.files).rglob("*") if p.is_file())

    def test_audio_stays_when_proof_clips_cannot_be_cut(self):
        self.old_note_with_proof()
        with mock.patch("shutil.which", return_value=None):
            retention.sweep(self.db, self.files)
            self.assertEqual(self.chunks(), ["0"])
            self.assertEqual(self.call("GET", "/settings/workspace")[1]["audio_kept"], 1)

    def test_old_audio_is_cut_down_to_the_proof_clips(self):
        note = self.old_note_with_proof()

        def ffmpeg(command, **kwargs):
            self.assertIn("between(t,0.0,10.0)", " ".join(command))
            Path(command[-1]).write_bytes(b"clips")

        with mock.patch("shutil.which", return_value="ffmpeg"), mock.patch("subprocess.run", ffmpeg):
            retention.sweep(self.db, self.files)
        self.assertEqual(self.chunks(), ["0"])
        self.assertEqual(self.call("GET", f"/notes/{note}/audio")[1], b"clips")
        self.assertTrue(self.call("GET", f"/notes/{note}")[1]["audio_deleted"])

    def test_clips_go_too_when_the_admin_says_so(self):
        note = self.old_note_with_proof()
        self.call("PUT", "/settings/workspace", {"delete_clips": True})
        retention.sweep(self.db, self.files)
        self.assertEqual(self.chunks(), [])
        self.assertEqual(len(self.call("GET", f"/notes/{note}")[1]["lines"]), 1)


if __name__ == "__main__":
    unittest.main()
