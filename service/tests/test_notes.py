import json
import shutil
import subprocess
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from circleai import notes
from circleai.api import server
from circleai.db import connect
from circleai.transcript import Segment

# cookie: (user id, workspace role)
PEOPLE = {"session=maya": ("maya", "owner"), "session=daniel": ("daniel", "member"), "session=priya": ("priya", "member"), "session=lukas": ("lukas", "guest")}
SEGMENTS = [Segment("Linh", 0, 9, "I will send the quote by Friday."), Segment("Marco", 9, 18, "I'll fix the login bug.")]


class FakeOrbit(BaseHTTPRequestHandler):
    asked = []

    def do_GET(self):
        self.asked.append(self.path)
        who = PEOPLE.get(self.headers.get("Cookie"))
        if not who:
            return self.send(401, {})
        if self.path == "/api/v1/auth/me":
            return self.send(200, {"id": who[0], "name": who[0].title()})
        if self.path == "/api/v1/workspaces":
            return self.send(200, [{"id": "w1", "role": who[1]}])
        if self.path == "/api/v1/workspaces/w1/projects/p1/statuses":
            return self.send(200, [])
        return self.send(404, {})

    def send(self, status, body):
        self.send_response(status)
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def log_message(self, *args):
        pass


class Flaky:
    """Fails on the first run when `fail` is set."""
    def __init__(self, segments):
        self.segments, self.fail = segments, False

    def transcribe(self, audio):
        if self.fail:
            self.fail = False
            raise RuntimeError("the model stopped")
        return self.segments


def run(test, httpd):
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    test.addCleanup(httpd.server_close)
    test.addCleanup(httpd.shutdown)
    return f"http://127.0.0.1:{httpd.server_port}"


class Notes(unittest.TestCase):
    def setUp(self):
        orbit = run(self, ThreadingHTTPServer(("127.0.0.1", 0), FakeOrbit))
        self.files = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.files, True)
        self.model = Flaky(SEGMENTS)
        httpd = server(orbit, 0, files=self.files, transcriber=self.model, inline=True)
        self.url, self.db_path = run(self, httpd), httpd.db_path

    def call(self, method, path, body=None, cookie="session=maya"):
        headers = {"Cookie": cookie}
        data = body if isinstance(body, bytes) else None if body is None else json.dumps(body).encode()
        if data is not None:
            headers["Content-Type"] = "application/octet-stream" if isinstance(body, bytes) else "application/json"
        request = urllib.request.Request(self.url + "/ai/workspaces/w1" + path, data=data, method=method, headers=headers)
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            with error:
                return error.code, json.load(error)

    def new(self, cookie="session=maya", **change):
        body = {"title": "Weekly sync", "project_id": "p1", "type": "meeting", "consent": True, "file_name": "sync.m4a", "size": 6, **change}
        return self.call("POST", "/notes", body, cookie)

    def upload(self, **change):
        status, made = self.new(**change)
        self.assertEqual(status, 200, made)
        for seq, part in enumerate((b"abc", b"def")):
            self.call("PUT", f"/recordings/{made['recording_id']}/chunks/{seq}", part)
        self.call("POST", f"/recordings/{made['recording_id']}/done", {"chunks": 2})
        return made

    def note(self, note_id, cookie="session=maya"):
        return self.call("GET", f"/notes/{note_id}", cookie=cookie)

    def test_a_file_becomes_a_note_with_timed_lines(self):
        status, note = self.note(self.upload()["note_id"])
        self.assertEqual((status, note["state"]), (200, "done"))
        self.assertEqual([(line["speaker"], line["start"]) for line in note["lines"]], [("Speaker 1", 0), ("Speaker 2", 9)])

    def test_a_note_says_when_no_language_model_is_set_so_it_has_no_proposals(self):
        note_id = self.upload()["note_id"]
        self.assertTrue(self.note(note_id)[1]["no_model"])
        self.assertTrue(self.call("GET", "/notes")[1]["notes"][0]["no_model"])

    def test_a_running_note_tells_the_minutes_left_from_the_measured_speed(self):
        first, second = self.upload()["note_id"], self.upload()["note_id"]
        db = connect(self.db_path)
        db.execute("UPDATE jobs SET state = 'running', started_at = ? WHERE note_id = ?", (time.time(), second))
        left = lambda: next(note for note in self.call("GET", "/notes")[1]["notes"] if note["id"] == second).get("minutes_left")
        db.execute("UPDATE jobs SET took = NULL")
        self.assertIsNone(left())  # nothing measured yet, so no time is promised
        db.execute("UPDATE jobs SET took = 600 WHERE note_id = ?", (first,))
        self.assertEqual(left(), 10)

    def test_a_piece_of_audio_does_not_wait_for_the_base_app_again(self):
        _, made = self.new()
        path = f"/recordings/{made['recording_id']}/chunks"
        FakeOrbit.asked.clear()
        self.assertEqual([self.call("PUT", f"{path}/{seq}", b"abc")[0] for seq in (0, 1)], [200, 200])
        self.assertEqual(FakeOrbit.asked, [])
        self.assertEqual(self.call("PUT", f"{path}/1", b"abc", cookie="session=nobody")[0], 401)

    def test_a_repeated_chunk_is_stored_once(self):
        _, made = self.new()
        path = f"/recordings/{made['recording_id']}/chunks/0"
        self.call("PUT", path, b"abc")
        self.call("PUT", path, b"abc")
        self.assertEqual(self.call("GET", f"/recordings/{made['recording_id']}")[1]["chunks"], [0])
        self.assertEqual(self.call("POST", f"/recordings/{made['recording_id']}/done", {"chunks": 2})[0], 409)

    def test_a_failed_job_can_be_retried_without_a_second_transcript(self):
        self.model.fail = True
        note_id = self.upload()["note_id"]
        self.assertEqual(self.note(note_id)[1]["state"], "failed")
        self.call("POST", f"/notes/{note_id}/retry", {})
        self.assertEqual(self.call("POST", f"/notes/{note_id}/retry", {})[0], 409)
        self.assertEqual(len(self.note(note_id)[1]["lines"]), 2)

    def test_type_and_consent_are_set_before_anything_is_processed(self):
        self.assertEqual(self.new(type=None)[0], 400)
        self.assertEqual(self.new(consent=False)[0], 400)
        self.assertEqual(self.new(type="one_to_one")[0], 400)  # no second person
        self.assertEqual(self.new(size=2 * notes.MAX_SIZE)[0], 413)

    def test_readers_follow_the_note_type(self):
        self.assertEqual(self.new(cookie="session=lukas")[0], 403)
        meeting = self.upload()["note_id"]
        private = self.upload(type="one_to_one", second_person="daniel")["note_id"]
        self.assertEqual(self.note(meeting, "session=priya")[0], 200)
        self.assertEqual(self.note(meeting, "session=lukas")[0], 404)
        self.assertEqual(self.note(private, "session=daniel")[0], 200)
        self.assertEqual(self.note(private, "session=priya")[0], 404)
        self.assertEqual([n["id"] for n in self.call("GET", "/notes", cookie="session=priya")[1]["notes"]], [meeting])
        self.assertEqual(self.call("GET", "/search?q=login", cookie="session=lukas")[1]["lines"], [])
        self.assertEqual({hit["note_id"] for hit in self.call("GET", "/search?q=login", cookie="session=priya")[1]["lines"]}, {meeting})

    def test_names_are_1_tap_per_voice_and_no_voiceprint_is_kept(self):
        note_id = self.upload()["note_id"]
        self.assertFalse(self.note(note_id)[1]["names_confirmed"])
        daniel = {"name": "Daniel", "person_id": "daniel"}
        self.assertEqual(self.call("POST", f"/notes/{note_id}/names", {"names": {"Speaker 1": daniel}}, "session=priya")[0], 403)
        # the recording has 2 voices, so it waits for its type first
        self.call("POST", f"/notes/{note_id}/kind", {"type": "meeting"})
        self.assertEqual(self.call("POST", f"/notes/{note_id}/names", {"names": {"Speaker 1": daniel, "Speaker 2": {"name": "Dr. Weber"}}})[0], 200)
        note = self.note(note_id)[1]
        self.assertTrue(note["names_confirmed"])
        self.assertEqual(note["voices"]["Speaker 1"]["name"], "Daniel")
        self.assertEqual(sorted(path.name for path in Path(self.files).rglob("*") if path.is_file()), ["0", "1"])
        # the next meeting of the series suggests the names, not voices
        self.assertEqual(self.note(self.upload()["note_id"])[1]["suggested"], ["Daniel", "Dr. Weber"])

    def test_only_those_who_may_name_can_claim_a_voice(self):
        note_id = self.upload()["note_id"]
        self.assertEqual(self.call("POST", f"/notes/{note_id}/me", {"label": "Speaker 2"}, "session=priya")[0], 403)
        self.assertEqual(self.note(note_id)[1]["voices"], {})
        self.assertEqual(self.call("POST", f"/notes/{note_id}/me", {"label": "Speaker 2"})[0], 200)
        self.assertEqual(self.note(note_id)[1]["voices"]["Speaker 2"]["person_id"], "maya")

    def test_2_voices_in_a_meeting_hold_it_until_someone_says_what_it_is(self):
        note_id = self.upload()["note_id"]
        self.assertTrue(self.note(note_id)[1]["held"])
        self.assertEqual(self.call("POST", f"/notes/{note_id}/names", {"names": {}})[0], 409)
        self.call("POST", f"/notes/{note_id}/kind", {"type": "one_to_one", "second_person": "daniel"})
        self.assertFalse(self.note(note_id)[1]["held"])
        self.assertEqual(self.note(note_id, "session=priya")[0], 404)

    def test_1_line_can_move_to_another_speaker(self):
        note_id = self.upload()["note_id"]
        self.assertEqual(self.call("PUT", f"/notes/{note_id}/lines/1", {"speaker": "Speaker 1"})[0], 200)
        self.assertEqual([line["speaker"] for line in self.note(note_id)[1]["lines"]], ["Speaker 1", "Speaker 1"])
        self.assertEqual(self.call("PUT", f"/notes/{note_id}/lines/1", {"speaker": "Nobody"})[0], 400)


@unittest.skipUnless(shutil.which("ffmpeg"), "ffmpeg is not installed")
class SoundTrack(unittest.TestCase):
    def test_mp4_mov_and_webm_give_a_sound_track(self):
        with tempfile.TemporaryDirectory() as folder:
            for kind in ("mp4", "mov", "webm"):
                video = Path(folder, f"in.{kind}")
                subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "lavfi", "-i", "color=s=64x64:d=1", "-f", "lavfi", "-i", "sine=d=1", "-shortest", str(video)], check=True)
                self.assertGreater(notes.sound_track(video).stat().st_size, 1000)


if __name__ == "__main__":
    unittest.main()
