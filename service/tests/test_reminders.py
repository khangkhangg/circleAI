import unittest
import unittest.mock

from circleai import mail
from circleai.db import connect

NOW = "2027-02-04T10:00:00Z"


class Reminders(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")
        self.addCleanup(self.db.close)
        self.db.execute("INSERT INTO notes (id, workspace_id, title, type, created_by) VALUES ('n1', 'w', 'Weekly sync', 'meeting', 'maya')")
        self.line("p1", "2027-02-03T09:00:00Z", "proposed")
        self.line("p2", "2027-02-04T09:00:00Z", "proposed")
        self.line("p3", "2027-02-03T09:00:00Z", "accepted")

    def line(self, id, created, state):
        self.db.execute("INSERT INTO proposals (id, note_id, kind, title, owner_id, own, state, created_at) VALUES (?, 'n1', 'task', 'Do it', 'priya', 0, ?, ?)", (id, state, created))

    def notices(self):
        return self.db.execute("SELECT user_id, count, read_at FROM proposal_notices").fetchall()

    def test_only_old_unconfirmed_lines_queue_one_notice(self):
        self.assertEqual(mail.remind(self.db, NOW), 1)
        self.assertEqual(self.notices(), [("priya", 1, None)])

    def test_a_second_run_adds_nothing(self):
        mail.remind(self.db, NOW)
        self.db.execute("UPDATE proposal_notices SET read_at = ?", (NOW,))
        self.assertEqual(mail.remind(self.db, NOW), 0)
        self.assertEqual(self.notices()[0][2], NOW)

    def test_nothing_is_sent_without_mail(self):
        with unittest.mock.patch.object(mail, "send") as send:
            mail.remind(self.db, NOW)
        send.assert_not_called()


if __name__ == "__main__":
    unittest.main()
