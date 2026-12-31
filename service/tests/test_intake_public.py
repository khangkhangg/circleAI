import base64
import hashlib
import io
import json
import tempfile
import time
import unittest
import urllib.error
import urllib.request
from unittest import mock

from circleai import altcha, intake
from circleai.api import server
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader
from tests.test_notes import run

OWNER = Reader("olga", "w1", "owner")
OPEN = lambda project_id: True
FIELDS = [{"id": "severity", "label": "Severity", "type": "dropdown", "required": True, "options": ["Low", "High"]}]
ORBIT = lambda path, method="GET", body=None: {"items": []}


def solve(db, now=None):
    """What the visitor's browser does: find the number behind the hash."""
    found = altcha.challenge(db, now)
    number = next(n for n in range(found["maxnumber"] + 1) if hashlib.sha256(f"{found['salt']}{n}".encode()).hexdigest() == found["challenge"])
    return base64.b64encode(json.dumps({"algorithm": "SHA-256", "challenge": found["challenge"], "number": number,
                                        "salt": found["salt"], "signature": found["signature"]}).encode()).decode()


class Altcha(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def test_a_solved_challenge_counts_once(self):
        payload = solve(self.db)
        self.assertTrue(altcha.verify(self.db, payload))
        self.assertFalse(altcha.verify(self.db, payload))

    def test_forged_expired_and_wrong_answers_fail(self):
        for bad in ("", "not base64", base64.b64encode(b"[]").decode(), base64.b64encode(b'{"algorithm":"MD5"}').decode()):
            self.assertFalse(altcha.verify(self.db, bad))
        data = json.loads(base64.b64decode(solve(self.db)))
        for change in ({"number": data["number"] + 1}, {"signature": "0" * 64}, {"challenge": "0" * 64}):
            self.assertFalse(altcha.verify(self.db, base64.b64encode(json.dumps({**data, **change}).encode()).decode()))
        old = solve(self.db, now=time.time() - 10_000)
        self.assertFalse(altcha.verify(self.db, old))


class Public(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")
        self.sent = []
        self.addCleanup(mock.patch.dict("os.environ", {"CIRCLEAI_PUBLIC_URL": "https://app.example"}).stop)
        patches = [mock.patch.object(intake.mail, "account", return_value=("key", "CircleAI <a@x.example>")),
                   mock.patch.object(intake.mail, "send", side_effect=lambda using, to, subject, text: self.sent.append((to, subject, text))),
                   mock.patch.dict("os.environ", {"CIRCLEAI_PUBLIC_URL": "https://app.example"})]
        for patch in patches:
            patch.start()
            self.addCleanup(patch.stop)
        self.form = intake.add(self.db, OWNER, "p1", {"title": "Bug", "fields": FIELDS, "public": True}, OPEN, ORBIT, "/base")["id"]
        self.slug = intake.one(self.db, OWNER, self.form, OPEN)["public_link"].removeprefix("/f/")

    def send(self, ip="1.1.1.1", **more):
        body = {"title": "Cannot save", "description": "Nothing happens", "email": "maya@x.example", "name": "Maya",
                "answers": {"severity": "High"}, "altcha": solve(self.db), **more}
        return intake.public_submit(self.db, self.slug, body, ip, lambda job: job())

    def token(self):
        return self.sent[-1][2].split("/intake/status/")[1].split()[0]

    def waiting(self):
        return intake.listing_tickets(self.db, OWNER, OPEN)["waiting"]

    def test_the_link_needs_mail_and_only_the_owner_side_sees_it(self):
        with mock.patch.object(intake.mail, "account", return_value=None):
            with self.assertRaises(Refused):
                intake.add(self.db, OWNER, "p1", {"title": "X", "public": True}, OPEN, ORBIT, "/base")
        plain = intake.add(self.db, OWNER, "p1", {"title": "Plain"}, OPEN, ORBIT, "/base")["id"]
        self.assertIsNone(intake.one(self.db, OWNER, plain, OPEN)["public_link"])
        with self.assertRaises(Refused):
            intake.public_form(self.db, "nope")
        with self.assertRaises(Refused):
            intake.public_challenge(self.db, intake.one(self.db, OWNER, plain, OPEN)["link"])
        member = Reader("maya", "w1", "member")
        self.assertIsNone(intake.one(self.db, member, self.form, OPEN)["public_link"])
        shown = intake.public_form(self.db, self.slug)
        self.assertEqual(sorted(shown), ["captcha", "closed", "fields", "intro", "title"])

    def test_a_public_ticket_is_held_until_the_email_is_confirmed(self):
        sent = self.send()
        self.assertTrue(sent["code"].startswith("REQ-"))
        self.assertEqual(self.waiting(), [])
        self.assertEqual(self.sent[0][0], "maya@x.example")
        self.assertIn("https://app.example/intake/status/", self.sent[0][2])
        before = intake.status(self.db, self.token())
        self.assertEqual((before["verified_at"], before["can_note"]), (None, False))
        intake.confirm(self.db, self.token())
        row = self.waiting()[0]
        self.assertEqual((row["public"], row["verified"], row["from"], row["email"]), (True, True, "Maya", "maya@x.example"))
        self.assertEqual(intake.status(self.db, self.token())["can_note"], True)

    def test_a_spammer_sees_the_thank_you_and_nothing_is_stored(self):
        self.assertTrue(self.send(website="http://spam")["code"].startswith("REQ-"))
        self.assertTrue(self.send(altcha="nope")["code"].startswith("REQ-"))
        self.assertTrue(self.send(altcha=solve(self.db, now=time.time() - 10_000))["code"].startswith("REQ-"))
        self.assertEqual(self.db.execute("SELECT COUNT(*) FROM intake_tickets").fetchone()[0], 1)
        self.assertEqual(self.sent, [])
        self.assertEqual(self.waiting(), [])

    def spam(self):
        return intake.listing_tickets(self.db, OWNER, OPEN)["spam"]

    def test_the_honeypot_and_link_stuffing_go_to_spam_and_make_no_task(self):
        self.send(website="x")
        self.send(ip="2.2.2.2", description="http://a.co http://b.co http://c.co")
        self.assertEqual(self.sent, [])
        self.assertEqual(self.waiting(), [])
        self.assertEqual(sorted(r["held"] for r in self.spam()), ["honeypot", "links"])
        with self.assertRaises(Refused):
            intake.one_ticket(self.db, OWNER, self.spam()[0]["id"], OPEN)

    def test_release_makes_a_normal_ticket_and_delete_removes_it(self):
        self.send(website="x")
        self.send(ip="2.2.2.2", website="x")
        first, second = [r["id"] for r in self.spam()]
        with self.assertRaises(Refused):
            intake.release(self.db, Reader("maya", "w1", "member"), first, OPEN, lambda job: job())
        intake.release(self.db, OWNER, first, OPEN, lambda job: job())
        self.assertEqual(len(self.sent), 1)
        self.assertEqual(self.waiting(), [])
        intake.confirm(self.db, self.token())
        self.assertEqual([r["id"] for r in self.waiting()], [first])
        self.assertEqual([r["id"] for r in self.spam()], [second])
        intake.discard(self.db, OWNER, second, OPEN, tempfile.mkdtemp())
        self.assertEqual(self.spam(), [])
        with self.assertRaises(Refused):
            intake.release(self.db, OWNER, first, OPEN, lambda job: job())

    def test_a_mistake_in_the_form_does_not_use_up_the_captcha(self):
        payload = solve(self.db)
        with self.assertRaises(Refused):
            self.send(altcha=payload, email="not an address")
        with self.assertRaises(Refused):
            self.send(altcha=payload, answers={})
        self.assertEqual(self.send(altcha=payload)["code"], "REQ-1")

    def test_limits_per_address_and_per_form(self):
        for _ in range(5):
            self.send()
        with self.assertRaises(Refused) as error:
            self.send()
        self.assertEqual(error.exception.status, 429)
        self.send(ip="2.2.2.2")
        intake.change(self.db, OWNER, self.form, {"limit_hour": 60}, OPEN, ORBIT, "/base")
        for number in range(14):
            self.send(ip=f"9.9.9.{number}")
        with self.assertRaises(Refused) as error:
            self.send(ip="8.8.8.8")
        self.assertEqual(error.exception.status, 429)

    def test_decisions_reach_the_submitter_and_internal_replies_do_not(self):
        first, second = self.send()["code"], self.send(ip="3.3.3.3")["code"]
        first_token, second_token = self.sent[0][2].split("/status/")[1].split()[0], self.sent[1][2].split("/status/")[1].split()[0]
        for token in (first_token, second_token):
            intake.confirm(self.db, token)
        ids = {row["code"]: row["id"] for row in self.waiting()}
        later = lambda job: job()
        intake.accept(self.db, OWNER, ids[first], OPEN, ORBIT_TASK, "/base", reply="A developer is on it.", name="Hana", later=later)
        intake.reject(self.db, OWNER, ids[second], {"reply": "Not planned"}, OPEN, name="Hana", later=later)
        done = intake.status(self.db, first_token)
        self.assertEqual((done["status"], done["replies"][0]["author"], done["replies"][0]["body"]), ("accepted", "Hana", "A developer is on it."))
        refused = intake.status(self.db, second_token)
        self.assertEqual((refused["status"], refused["replies"][0]["body"]), ("rejected", "Not planned"))
        self.assertTrue(any("Not planned" in text for _, _, text in self.sent))
        self.assertTrue(any("accepted" in subject.lower() for _, subject, _ in self.sent))

    def test_a_note_from_the_submitter_shows_in_the_detail(self):
        self.send()
        token = self.token()
        with self.assertRaises(Refused):
            intake.note(self.db, token, {"body": "More"})
        intake.confirm(self.db, token)
        intake.note(self.db, token, {"body": "It also fails on Safari"})
        with self.assertRaises(Refused):
            intake.note(self.db, token, {"body": " "})
        found = intake.one_ticket(self.db, OWNER, self.waiting()[0]["id"], OPEN)
        self.assertEqual(found["replies"][0], {**found["replies"][0], "body": "It also fails on Safari", "mine": True})
        with self.assertRaises(Refused):
            intake.status(self.db, "unknown")

    def test_a_closed_form_and_a_new_link(self):
        intake.change(self.db, OWNER, self.form, {"closed": True}, OPEN, ORBIT, "/base")
        self.assertTrue(intake.public_form(self.db, self.slug)["closed"])
        with self.assertRaises(Refused) as error:
            self.send()
        self.assertEqual(error.exception.status, 403)
        intake.change(self.db, OWNER, self.form, {"closed": False, "regenerate_link": True}, OPEN, ORBIT, "/base")
        with self.assertRaises(Refused):
            intake.public_form(self.db, self.slug)
        intake.change(self.db, OWNER, self.form, {"public": False}, OPEN, ORBIT, "/base")
        with self.assertRaises(Refused):
            intake.public_form(self.db, intake.one(self.db, OWNER, self.form, OPEN)["slug"])


ORBIT_TASK = lambda path, method="GET", body=None: ({"items": [{"id": "s0", "name": "Todo", "category": "unstarted"}]} if path.endswith("/statuses") else {"id": "t9"})


class Routes(unittest.TestCase):
    """Over HTTP with no sign-in: the routes, the address behind the proxy, and a log that keeps the link out."""

    def setUp(self):
        for patch in (mock.patch.object(intake.mail, "account", return_value=("key", "a@x.example")),
                      mock.patch.object(intake.mail, "send", side_effect=lambda *args: self.sent.append(args)),
                      mock.patch.dict("os.environ", {"CIRCLEAI_PUBLIC_URL": "https://app.example"})):
            patch.start()
            self.addCleanup(patch.stop)
        self.sent = []
        self.httpd = server("http://127.0.0.1:9", 0, inline=True)
        self.url = run(self, self.httpd)
        self.db = connect(self.httpd.db_path)
        self.addCleanup(self.db.close)
        form = intake.add(self.db, OWNER, "p1", {"title": "Bug", "fields": FIELDS, "public": True}, OPEN, ORBIT, "/base")["id"]
        self.slug = intake.one(self.db, OWNER, form, OPEN)["public_link"].removeprefix("/f/")

    def call(self, path, method="GET", body=None, ip=None):
        headers = {"Content-Type": "application/json", **({"X-Forwarded-For": ip} if ip else {})}
        request = urllib.request.Request(f"{self.url}/ai/public/intake/{path}", method=method, headers=headers,
                                         data=None if body is None else json.dumps(body).encode())
        try:
            with urllib.request.urlopen(request) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            return error.code, json.load(error)

    def test_the_whole_visit(self):
        status, shown = self.call(self.slug)
        self.assertEqual((status, shown["title"]), (200, "Bug"))
        self.assertNotIn("project_id", json.dumps(shown))
        self.assertEqual(self.call("nope")[0], 404)
        challenge = self.call(f"{self.slug}/challenge")[1]
        self.assertEqual(challenge["algorithm"], "SHA-256")
        body = lambda: {"title": "T", "description": "D", "email": "m@x.example", "answers": {"severity": "Low"}, "altcha": solve(self.db)}
        with mock.patch("sys.stderr", new_callable=io.StringIO) as log:
            self.assertEqual(self.call(self.slug, "POST", body(), "7.7.7.7")[0], 200)
            token = self.sent[0][3].split("/status/")[1].split()[0]
            self.assertEqual(self.call(f"ticket/{token}")[1]["code"], "REQ-1")
            self.assertEqual(self.call(f"ticket/{token}/confirm", "POST", {})[0], 200)
            self.assertEqual(self.call(f"ticket/{token}/note", "POST", {"body": "Hi"})[0], 200)
        self.assertNotIn(self.slug, log.getvalue())
        self.assertNotIn(token, log.getvalue())
        for _ in range(4):
            self.assertEqual(self.call(self.slug, "POST", body(), "7.7.7.7")[0], 200)
        self.assertEqual(self.call(self.slug, "POST", body(), "7.7.7.7")[0], 429)
        self.assertEqual(self.call(self.slug, "POST", body(), "7.7.7.8")[0], 200)
        self.assertEqual(self.call("ticket/nope")[0], 404)


if __name__ == "__main__":
    unittest.main()

    def test_the_limit_counts_the_last_forwarded_address_not_a_spoofed_first_one(self):
        def post(number):
            body = {"title": "T", "description": "D", "email": "m@x.example", "answers": {"severity": "Low"}, "altcha": solve(self.db)}
            return self.call(self.slug, "POST", body, f"7.7.7.{number}, 5.5.5.5")[0]
        self.assertEqual([post(n) for n in range(5)], [200] * 5)
        self.assertEqual(post(9), 429)
