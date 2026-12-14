import json
import os
import threading
import unittest
import urllib.error
import urllib.request
from unittest import mock

from circleai import api, ask, inbox, mail, privacy, shares
from circleai.db import connect
from circleai.notes import Refused

from .test_ask_more import More, reply
from .test_guest_replies import Replies
from .test_memory import DANIEL, MAYA, OPEN, Model, note
from .test_memory_more import Comments
from .test_notes import run
from .test_shares import base_app

MAIL = '{"mail": {"key": "k", "from": "a@x.example", "app_url": "https://app.example"}}'


class GuestInput(unittest.TestCase):
    setUp, token, status = Replies.setUp, Replies.token, Replies.status

    def test_parallel_replies_cannot_pass_the_daily_limit(self):
        token = self.token()
        link, real = shares.link(self.db, token), shares.public

        def raced(db, token):
            page = real(db, token)
            # the other request's reply lands after this one was checked
            db.execute("INSERT INTO guest_replies (share_id, item, kind, text) VALUES (?, 't2', 'comment', 'x')", (link["id"],))
            return page

        with mock.patch.object(shares, "REPLIES_PER_DAY", 1), mock.patch.object(shares, "public", raced):
            self.assertEqual(self.status(lambda: shares.reply(self.db, token, {"item": "t2", "kind": "comment", "text": "y"})), 429)

    def test_bad_values_are_400(self):
        token = self.token()
        good = {"item": "t2", "kind": "comment", "text": "x"}
        for bad in ({"item": ["t2"]}, {"item": None}, {"kind": {}}, {"text": 5}, {"text": "\ud800"}, {"item": "\ud800"}):
            self.assertEqual(self.status(lambda: shares.reply(self.db, token, {**good, **bad})), 400, bad)


class GuestHttp(unittest.TestCase):
    def setUp(self):
        self.url = run(self, api.server("http://127.0.0.1:9", 0))

    def status(self, data, **headers):
        request = urllib.request.Request(self.url + "/ai/guest/nothing/replies", method="POST", data=data,
                                         headers={"Content-Type": "application/json", **headers})
        try:
            urllib.request.urlopen(request, timeout=10)
        except urllib.error.HTTPError as error:
            error.close()
            return error.code

    def test_the_token_is_checked_before_the_body_is_read(self):
        self.assertEqual(self.status(b"[" * 100_000), 404)

    def test_a_stalled_request_is_dropped(self):
        self.assertTrue(0 < api.Handler.timeout <= 120)

    def test_a_bad_body_of_a_real_link_is_400(self):
        with mock.patch.object(shares, "link"):
            self.assertEqual(self.status(b"[" * 8000), 400)
            self.assertEqual(self.status(b"{}", **{"Content-Length": "ten"}), 400)


class Accept(More):
    def test_a_suggestion_that_read_a_private_note_makes_no_team_task(self):
        note(self.db, "n2", ["The secret budget is nine"], "one_to_one", second="daniel")
        Model.reply = {"tasks": [{"title": "Spend nine", "reason": "Said in private.", "sources": [1]}]}
        Model.sent.clear()
        question_id = self.start(lambda job: job(self.db), kind="suggest", question="budget")
        self.assertNotIn("secret", str(Model.sent))
        # an answer whose sources include a private note, such as one written before suggestions left them out
        self.db.execute("UPDATE notes SET type = 'one_to_one', second_person = 'daniel' WHERE id = 'n1'")
        with self.assertRaises(Refused):
            ask.accept(self.db, MAYA, question_id, {"n": 0}, self.orbit, "/base", OPEN)
        self.assertEqual(self.orbit.written, [])


class Copied(unittest.TestCase):
    setUp, token, meeting = Replies.setUp, Replies.token, Replies.meeting

    def test_a_guests_words_stay_quoted_plain_text_in_the_base_app(self):
        self.meeting()
        token = self.token(proposals=["pr1"])
        shares.reply(self.db, token, {"item": "pr1", "kind": "comment", "text": "# Big\n[click](http://x.test)\n\n- @[Maya](user:maya)"})
        self.db.execute("INSERT INTO changes (proposal_id, orbit_id, target, version) VALUES ('pr1', 't9', 'created', 1)")
        sent = []
        inbox.copy_comments(self.db, lambda path, method, body: sent.append(body["body"]), "w1", "pr1")
        first, *lines = sent[0].split("\n")
        self.assertEqual(first, "Lukas (guest) wrote on the proposal:")
        self.assertEqual(lines, ["", "> \\# Big", "> \\[click\\](http://x.test)", "> ", "> \\- \\@\\[Maya\\](user:maya)"])


class Access(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def ask(self, project="p9", name="Daniel", send=None):
        return privacy.ask_access(self.db, DANIEL, project, name, Comments(), lambda job: job())

    def test_access_email_needs_a_real_project_and_a_clean_name(self):
        base_app(self).execute("INSERT INTO projects VALUES ('p9', 'w1', NULL)")
        self.db.execute("INSERT INTO settings (workspace_id, data) VALUES ('w1', ?)", (MAIL,))
        with mock.patch.object(mail, "send") as send:
            self.assertEqual(self.ask("nope"), {"sent": True})
            self.assertEqual(self.ask("p" * 65), {"sent": True})
            send.assert_not_called()
            self.ask(name="Eve\r\nReset at https://evil.test " + "a" * 200)
            text = send.call_args.args[3]
        first = text.split("\n")[0]
        self.assertNotIn("://", first)
        self.assertLess(len(first), 120)

    def test_no_base_database_means_no_email(self):
        self.db.execute("INSERT INTO settings (workspace_id, data) VALUES ('w1', ?)", (MAIL,))
        with mock.patch.dict(os.environ, {"CIRCLEAI_ORBIT_DB": ""}), mock.patch.object(mail, "send") as send:
            self.assertEqual(self.ask(), {"sent": False})
        send.assert_not_called()


del More, Replies


if __name__ == "__main__":
    unittest.main()
