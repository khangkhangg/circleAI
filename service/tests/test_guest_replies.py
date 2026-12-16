import json
import unittest

from circleai import activity, inbox, shares, work

from .test_shares import MAYA, OPEN, Shares, orbit


def late(path, method="GET", body=None):
    """t2 is overdue and belongs to the feature f1."""
    found = orbit(path, method, body)
    if "/tasks?" in path:
        found["items"][1].update(parent_task_id="f1", due_at="2000-01-01T00:00:00Z")
        found["items"].append({"id": "f1", "title": "Slot picker", "status_id": "s1", "milestone_id": "m1",
                               "description": "Pick a free time", "parent_task_id": None, "assignee_ids": []})
    return found


class Replies(unittest.TestCase):
    setUp = Shares.setUp
    refused = Shares.refused

    def token(self, orbit=orbit, **body):
        made = shares.create(self.db, MAYA, "p1", {"name": "Lukas", "tasks": ["t2"], **body}, "Maya", OPEN, orbit, "/base")
        return made["path"].removeprefix("/guest/")

    def meeting(self, note_id="n1", kind="meeting", proposal="pr1", project="p1"):
        self.db.execute("INSERT INTO notes (id, workspace_id, project_id, title, type, created_by) "
                        "VALUES (?, 'w1', ?, 'Sync', ?, 'maya')", (note_id, project, kind))
        self.db.execute("INSERT INTO proposals (id, note_id, kind, title, own, state) "
                        "VALUES (?, ?, 'task', 'Confirm the users', 0, 'proposed')", (proposal, note_id))
        self.db.execute("INSERT INTO proofs (proposal_id, seq, quote) VALUES (?, 0, 'Can you confirm them?')", (proposal,))
        self.db.execute("INSERT INTO transcript_lines VALUES (?, 0, 'Speaker 1', 1, 5, 'Can you confirm them?')", (note_id,))

    def status(self, call):
        with self.assertRaises(shares.Refused) as refused:
            call()
        return refused.exception.status

    def test_a_guest_comments_on_a_shared_task_and_sees_only_their_own(self):
        token, other = self.token(), self.token()
        shares.reply(self.db, token, {"item": "t2", "kind": "comment", "text": "Looks right"})
        self.assertEqual([r["text"] for r in shares.public(self.db, token)["tasks"][0]["replies"]], ["Looks right"])
        self.assertEqual(shares.public(self.db, other)["tasks"][0]["replies"], [])
        self.assertEqual(shares.guest_comments(self.db, "w1", "t2")[0]["author"], "Lukas")
        self.assertTrue(shares.guest_comments(self.db, "w1", "t2")[0]["guest"])

    def test_only_shared_items_of_a_working_link_take_a_reply(self):
        self.meeting()
        token = self.token()
        say = lambda **body: lambda: shares.reply(self.db, token, {"item": "t2", "kind": "comment", "text": "x", **body})
        self.assertEqual(self.status(say(item="t1")), 404)
        self.assertEqual(self.status(say(item="pr1")), 404)  # not picked by the lead
        self.assertEqual(self.status(say(kind="accept")), 404)  # a task is not waiting on the guest
        self.assertEqual(self.status(say(text="  ")), 400)
        self.assertEqual(self.status(say(kind="delete")), 400)
        self.db.execute("UPDATE shares SET revoked_at = '2000-01-01T00:00:00Z'")
        self.assertEqual(self.status(say()), 404)

    def test_replies_stop_at_the_daily_limit(self):
        token = self.token()
        say = lambda: shares.reply(self.db, token, {"item": "t2", "kind": "comment", "text": "x"})
        for _ in range(shares.REPLIES_PER_DAY):
            say()
        self.assertEqual(self.status(say), 429)

    def test_a_proposal_the_lead_picked_is_answered_once_and_the_team_reads_it(self):
        self.meeting()
        token = self.token(proposals=["pr1"])
        self.assertEqual(shares.public(self.db, token)["waiting"][0]["title"], "Confirm the users")
        answer = lambda: shares.reply(self.db, token, {"item": "pr1", "kind": "decline", "text": "Not ours"})
        answer()
        self.assertEqual(self.status(answer), 409)
        self.assertEqual(shares.public(self.db, token)["waiting"][0]["answer"], "decline")
        self.assertEqual(self.db.execute("SELECT author, body FROM proposal_comments").fetchall(),
                         [("Lukas", "Declined: Not ours")])
        self.assertEqual(self.db.execute("SELECT state FROM proposals").fetchone()[0], "proposed")

    def test_a_guest_answer_is_named_in_activity_and_marked_on_the_inbox_row(self):
        self.meeting()
        token = self.token(proposals=["pr1"])
        shares.reply(self.db, token, {"item": "pr1", "kind": "decline", "text": "Not ours"})
        [event] = [e for e in activity.feed(self.db, MAYA, "p1", OPEN)["events"] if e["link"] == "/inbox/pr1" and e["details"]]
        self.assertTrue(event["guest"])
        self.assertEqual((event["by"], event["text"], event["details"]),
                         ("Lukas", 'declined "Confirm the users"', ["Not ours"]))
        row = inbox.find(self.db, MAYA, "pr1", OPEN)[0]
        self.assertEqual(inbox.item(self.db, MAYA, row, OPEN)["guest_answer"], {"kind": "decline", "name": "Lukas"})

    def test_a_private_or_other_project_proposal_cannot_be_shared(self):
        self.meeting("n2", "one_to_one", "pr2")
        self.meeting("n3", "meeting", "pr3", "p2")
        for proposal in ("pr2", "pr3"):
            self.assertEqual(self.status(lambda: self.token(proposals=[proposal])), 404)

    def test_a_note_that_turns_private_leaves_the_link(self):
        self.meeting()
        token = self.token(proposals=["pr1"])
        self.db.execute("UPDATE notes SET type = 'one_to_one'")
        self.assertEqual(shares.public(self.db, token)["waiting"], [])

    def test_a_shared_feature_shows_its_text_and_only_the_shared_tasks(self):
        self.base.execute("INSERT INTO tasks VALUES ('f1', 'p1', NULL)")
        work.mark(self.db, "w1", "f1", "p1", "maya")
        page = shares.public(self.db, self.token(late, features=["f1"]))
        feature = page["features"][0]
        self.assertEqual((feature["title"], feature["text"], feature["total"], feature["tasks"], feature["at_risk"]),
                         ("Slot picker", "Pick a free time", 1, ["t2"], True))
        self.assertEqual(page["risk"], {"reason": "Task t2 is overdue"})
        self.assertEqual(shares.public(self.db, self.token(late))["features"], [])

    def test_at_risk_gives_no_reason_from_a_hidden_task(self):
        work.mark(self.db, "w1", "f1", "p1", "maya")
        page = shares.public(self.db, self.token(late, tasks=[]))
        self.assertEqual(page["risk"], {"reason": None})
        self.assertNotIn("Task t2", json.dumps(page))


if __name__ == "__main__":
    unittest.main()
