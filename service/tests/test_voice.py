import json
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from circleai import notes, providers, settings, voice
from circleai.db import connect
from circleai.readers import Reader

MAYA, DANIEL = Reader("maya", "w1", "owner"), Reader("daniel", "w1", "member")


class Speech(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_POST(self):
        self.server.seen.append(self.rfile.read(int(self.headers["Content-Length"])))
        body = json.dumps({"segments": [{"speaker": "A", "start": 0, "end": 3, "text": "I will send the quote by Friday"}]})
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(body.encode())


class Voice(unittest.TestCase):
    def setUp(self):
        self.db = connect(Path(tempfile.mkdtemp()) / "t.sqlite")
        self.addCleanup(self.db.close)
        self.fake = ThreadingHTTPServer(("127.0.0.1", 0), Speech)
        self.fake.seen = []
        threading.Thread(target=self.fake.serve_forever, daemon=True).start()
        self.addCleanup(self.fake.shutdown)
        self.address = f"http://127.0.0.1:{self.fake.server_port}/v1"

    def device(self, **more):
        return voice.change(self.db, MAYA, {"voice.tier": "device", "voice.address": self.address, **more}, True)

    def test_defaults_then_person_override_with_its_source(self):
        shown = voice.view(self.db, DANIEL)["values"]
        self.assertEqual(shown["voice.auto_tag"], {"value": "suggest", "source": "default"})
        voice.change(self.db, DANIEL, {"voice.auto_tag": "off"})
        self.assertEqual(voice.view(self.db, DANIEL)["values"]["voice.auto_tag"], {"value": "off", "source": "person"})
        self.assertEqual(voice.view(self.db, MAYA)["values"]["voice.auto_tag"]["source"], "default")
        voice.change(self.db, MAYA, {"voice.auto_tag": "ask", "scope": "workspace"})
        self.assertEqual(voice.view(self.db, DANIEL)["values"]["voice.auto_tag"]["value"], "off")

    def test_members_cannot_change_admin_rows_and_see_them_locked(self):
        with self.assertRaises(notes.Refused) as caught:
            voice.change(self.db, DANIEL, {"voice.tier": "device"})
        self.assertEqual(caught.exception.status, 403)
        self.assertIn("voice.tier", voice.view(self.db, DANIEL)["locked"])
        self.assertEqual(voice.view(self.db, MAYA)["locked"], [])

    def test_hosted_is_refused_and_bad_values_say_why(self):
        for body in ({"voice.tier": "hosted"}, {"voice.language": "fr"}, {"voice.nothing": 1}):
            with self.assertRaises(notes.Refused) as caught:
                voice.change(self.db, MAYA, body)
            self.assertEqual(caught.exception.status, 400)

    def test_key_is_saved_for_the_speech_call_but_never_shown_and_never_moves_provider(self):
        voice.change(self.db, MAYA, {"voice.tier": "cloud", "voice.provider": "groq", "voice.api_key": "test-key-not-real"})
        shown = voice.view(self.db, MAYA)
        self.assertEqual(shown["values"]["voice.api_key"]["value"], "set")
        self.assertNotIn("test-key-not-real", json.dumps(shown))
        self.assertEqual(settings.get(self.db, "w1")["speech"]["key"], "test-key-not-real")
        with self.assertRaises(notes.Refused):  # the Groq key is dropped when the provider changes
            voice.change(self.db, MAYA, {"voice.provider": "openai"})
        self.assertEqual(settings.get(self.db, "w1")["speech"]["provider"], "groq")

    def test_gemini_free_tier_warning_and_old_openai_model_warning(self):
        voice.change(self.db, MAYA, {"voice.tier": "cloud", "voice.provider": "gemini", "voice.api_key": "test-key-not-real"})
        self.assertEqual(voice.view(self.db, MAYA)["warnings"], [voice.GEMINI_FREE])
        voice.change(self.db, MAYA, {"voice.provider": "openai", "voice.api_key": "test-key-not-real",
                                     "voice.model": "gpt-4o-transcribe-diarize"})
        self.assertIn("26 Feb 2027", voice.view(self.db, MAYA)["warnings"][0])

    def test_sample_test_sends_only_the_bundled_sample_and_the_language(self):
        self.device(**{"voice.language": "vi"}, **{"scope": "workspace"})
        result = voice.test(self.db, MAYA)
        self.assertTrue(result["ok"])
        self.assertEqual(result["words"], 7)
        self.assertEqual(len(self.fake.seen), 1)
        self.assertIn(b'name="language"\r\n\r\nvi', self.fake.seen[0])
        self.assertIn(voice.SAMPLE.read_bytes()[:2000], self.fake.seen[0])

    def test_test_reports_a_plain_error_and_download_is_a_stub(self):
        self.assertEqual(self.catch(voice.test, MAYA), 400)
        self.device()
        self.fake.shutdown()
        self.fake.server_close()
        self.assertFalse(voice.test(self.db, MAYA)["ok"])
        self.assertEqual(self.catch(voice.download, MAYA), 501)

    def test_not_set_is_the_default_and_clears_the_speech_part_and_key_but_not_person_choices(self):
        self.assertEqual(voice.view(self.db, MAYA)["values"]["voice.tier"], {"value": "none", "source": "default"})
        voice.change(self.db, MAYA, {"voice.tier": "cloud", "voice.provider": "groq", "voice.api_key": "test-key-not-real"})
        voice.change(self.db, DANIEL, {"voice.auto_tag": "off"})
        for none in ("none", None):
            voice.change(self.db, MAYA, {"voice.tier": "cloud", "voice.provider": "groq", "voice.api_key": "test-key-not-real"})
            voice.change(self.db, MAYA, {"voice.tier": none})
            self.assertIsNone(settings.get(self.db, "w1").get("speech"))
            self.assertIsNone(voice.view(self.db, MAYA)["values"]["voice.api_key"]["value"])
            self.assertEqual(voice.view(self.db, DANIEL)["values"]["voice.auto_tag"]["value"], "off")
        self.assertEqual(providers.line(self.db, "w1")[0], "No speech model is set. Audio stays on this server")

    def test_a_cloud_choice_without_a_key_changes_nothing(self):
        self.device()
        before = settings.get(self.db, "w1")["speech"]
        with self.assertRaises(notes.Refused) as caught:
            voice.change(self.db, MAYA, {"voice.tier": "cloud", "voice.provider": "groq"}, True)
        self.assertEqual(caught.exception.status, 400)
        self.assertEqual(settings.get(self.db, "w1")["speech"], before)
        self.assertEqual(voice.view(self.db, MAYA)["values"]["voice.tier"]["value"], "device")

    def test_a_draft_runs_the_sample_without_saving_and_a_draft_without_a_key_says_so(self):
        result = voice.test(self.db, MAYA, {"voice.tier": "device", "voice.address": self.address}, True)
        self.assertTrue(result["ok"])
        self.assertIn("sample_seconds", result)
        self.assertIsNone(settings.get(self.db, "w1").get("speech"))
        self.assertEqual(voice.view(self.db, MAYA)["values"]["voice.tier"]["value"], "none")
        self.assertEqual(self.catch(voice.test, MAYA, {"voice.tier": "cloud", "voice.provider": "groq"}), 400)
        self.assertEqual(self.catch(voice.test, MAYA, {"voice.tier": "none"}), 400)

    def catch(self, call, reader, *more):
        try:
            call(*((self.db,) if call is voice.test else ()), reader, *more)
        except notes.Refused as error:
            return error.status


if __name__ == "__main__":
    unittest.main()
    def catch(self, call, reader, *more):
        try:
            call(*((self.db,) if call is voice.test else ()), reader, *more)
        except notes.Refused as error:
            return error.status


if __name__ == "__main__":
    unittest.main()
