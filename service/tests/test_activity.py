import unittest

from tests import test_inbox


class Activity(unittest.TestCase):
    # borrowed, not inherited, so the Inbox tests do not run a second time
    setUp, call, upload, name, proposal, lists = (getattr(test_inbox.Inbox, name) for name in
                                                  ("setUp", "call", "upload", "name", "proposal", "lists"))

    def feed(self, who="maya"):
        status, body = self.call("GET", "/projects/p1/activity", who=who)
        self.assertEqual(status, 200)
        return body["events"]

    def test_a_meeting_shows_who_recorded_and_what_was_added(self):
        self.name(self.upload())
        path = f"/proposals/{self.proposal('Update the privacy page')['id']}"
        self.call("POST", path + "/comments", {"body": "Check the date"})
        texts = [event["text"] for event in self.feed()]
        self.assertIn("recorded Weekly sync", texts)
        self.assertIn("confirmed 3 names", texts)
        self.assertIn("AI added 2 tasks from Weekly sync", texts)
        self.assertIn("AI proposed 2 changes from Weekly sync. 2 wait", texts)
        self.assertIn('commented on "Update the privacy page"', texts)

    def test_an_outsider_of_a_1_to_1_gets_the_tasks_with_no_time_and_no_title(self):
        self.name(self.upload(type="one_to_one", second_person="daniel", title="Maya and Daniel"))
        events = self.feed("priya")
        self.assertEqual([(e["text"], e["at"], e["note_id"]) for e in events],
                         [("AI added 2 tasks from a private 1:1", None, None)])
        self.assertNotIn("Maya and Daniel", str(events))

    def test_the_notes_list_counts_the_tasks_and_what_waits(self):
        self.name(self.upload())
        [note] = self.call("GET", "/notes")[1]["notes"]
        self.assertEqual((note["tasks"], note["to_decide"]), (2, 2))

    def test_tasks_from_a_private_1_to_1_are_marked_for_outsiders_only(self):
        self.name(self.upload(type="one_to_one", second_person="daniel"))
        work = self.call("GET", "/projects/p1/features", who="priya")[1]
        self.assertEqual(sorted(work["private"].values()), ["From a private 1:1"] * 2)
        self.assertEqual(self.call("GET", "/projects/p1/features")[1]["private"], {})

    def test_the_notes_list_names_the_voices_and_the_length(self):
        self.name(self.upload())
        [note] = self.call("GET", "/notes")[1]["notes"]
        self.assertEqual(sorted(note["names"]), ["Linh", "Marco", "Thu"])
        self.assertGreater(note["seconds"], 0)

    def test_guests_get_no_activity(self):
        self.assertEqual(self.call("GET", "/projects/p1/activity", who="lukas")[0], 403)
