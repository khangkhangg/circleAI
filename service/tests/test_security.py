import json
import os
import unittest
from unittest import mock

from circleai import privacy, providers
from circleai.readers import Reader
from tests import test_settings


class Security(test_settings.Settings):
    """Reuses the fake base app and provider of the settings tests."""

    def test_only_the_server_owner_points_a_model_at_an_address(self):
        body = {"part": "language", "provider": "local", "base_url": "http://10.0.0.5/v1", "model": "m"}
        self.assertEqual(self.call("PUT", "/settings/ai", body, "daniel")[0], 403)
        with mock.patch.dict(os.environ, {"CIRCLEAI_MODEL_URLS": "http://10.0.0.5/v1/"}):
            self.assertEqual(self.call("PUT", "/settings/ai", body, "daniel")[0], 200)
        self.assertEqual(self.call("PUT", "/settings/ai", body)[0], 200)
        for address in ("http://10.0.0.5/v1?x=", "http://10.0.0.5/v1#", "http://10.0.0.5/v1?"):
            self.assertEqual(self.call("PUT", "/settings/ai", body | {"base_url": address})[0], 400)

    def test_a_huge_reply_is_refused(self):
        self.use("language")
        with mock.patch.object(providers, "MAX_REPLY", 10):
            self.assertEqual(self.call("POST", "/settings/ai/test", {"part": "language"})[0], 502)

    def test_the_log_and_the_export_hide_titles_the_reader_cannot_open(self):
        self.meeting()
        admin = Reader("daniel", "w1", "admin")
        opened = privacy.audit_log(self.db, admin, lambda _: True)
        closed = privacy.audit_log(self.db, admin, lambda _: False)
        self.assertIn("Sync", json.dumps(opened))
        self.assertNotIn("Sync", json.dumps(closed))
        self.db.execute("UPDATE notes SET type = 'voice_memo'")
        self.assertNotIn("Sync", json.dumps(self.call("GET", "/audit", who="daniel")[1]))

    def test_a_feature_id_is_an_id(self):
        body = {"line": "Login", "feature_id": "../admin"}
        self.assertEqual(self.call("PUT", "/tasks/t1/requirement", body)[0], 400)

    def test_a_guest_gets_only_the_privacy_line(self):
        self.assertEqual(set(privacy.summary(self.db, Reader("g", "w1", "guest"))), {"line", "remote"})
        with self.assertRaises(privacy.Refused):
            privacy.summary(self.db, Reader("x", "w1", "stranger"))

    def test_retry_takes_json_only(self):
        note = self.meeting()
        self.assertEqual(self.call("POST", f"/notes/{note}/retry", b"x")[0], 400)


# only the tests above run here
for name in [n for n in dir(test_settings.Settings) if n.startswith("test_") and n not in Security.__dict__]:
    setattr(Security, name, None)

if __name__ == "__main__":
    unittest.main()
