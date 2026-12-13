import unittest

from circleai.proposals import Proposal


def proposal():
    return Proposal(kind="task", quote="send it", speaker="Ana", time=1.0, title="Send it")


class ProposalTest(unittest.TestCase):
    def setUp(self):
        self.written = []

    def test_starts_as_proposed(self):
        self.assertEqual(proposal().state, "proposed")

    def test_cannot_be_created_as_accepted(self):
        proposal()
        with self.assertRaises(TypeError):
            Proposal(kind="task", quote="q", speaker="Ana", time=1.0, state="accepted")

    def test_is_not_applied_before_acceptance(self):
        with self.assertRaises(PermissionError):
            proposal().apply(self.written.append)
        self.assertEqual(self.written, [])

    def test_declined_is_not_applied_or_accepted(self):
        item = proposal()
        item.decline("Binh")
        with self.assertRaises(PermissionError):
            item.apply(self.written.append)
        with self.assertRaises(ValueError):
            item.accept("Binh")

    def test_acceptance_needs_a_person(self):
        with self.assertRaises(ValueError):
            proposal().accept("  ")

    def test_accepted_is_applied_once(self):
        item = proposal()
        item.accept("Binh")
        item.apply(self.written.append)
        with self.assertRaises(PermissionError):
            item.apply(self.written.append)
        self.assertEqual((self.written, item.decided_by), ([item], "Binh"))

    def test_failed_write_can_be_retried(self):
        item = proposal()
        item.accept("Binh")

        def fail(_):
            raise OSError

        with self.assertRaises(OSError):
            item.apply(fail)
        item.apply(self.written.append)
        self.assertEqual(self.written, [item])
