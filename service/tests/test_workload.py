import unittest
from datetime import date

from circleai import workload
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

TODAY = date(2026, 12, 3)  # a Thursday


def task(id, who, due, estimate=None, done=False, blocked=False, label_ids=(), finished=None):
    return {"id": id, "title": id, "assignee_ids": [who], "due_at": due, "estimate": estimate, "done": done, "is_blocked": blocked,
            "label_ids": list(label_ids), "completed_at": finished}


class FakeBase:
    base = "/b"
    members = {"maya": "Maya", "priya": "Priya"}

    def __init__(self, db, reader, tasks):
        self.db, self.reader, self.tasks, self.calls = db, reader, tasks, []
        self.projects = {"p1": {"id": "p1", "name": "One"}}

    def knows(self, project_id):
        return project_id in self.projects

    def prefetch(self, ids):
        pass

    def work(self, project_id):
        return self.tasks, []

    def read(self, path):
        return [{"id": "L1", "name": "Feature"}] if path.endswith("/labels") else []

    def person(self, user_id):
        return {"id": user_id, "name": self.members[user_id]}

    def orbit(self, path, method="GET", body=None):
        self.calls.append((method, path, body))
        return {"version": 3, "assignee_ids": ["maya"]}


class WorkloadTest(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")

    def base(self, role="admin", user="maya", tasks=()):
        return FakeBase(self.db, Reader(user, "w1", role), list(tasks))

    def team(self, base, **query):
        return workload.team(self.db, base, base.reader, query, TODAY)

    def test_load_counts_overdue_and_missing_estimate_as_one(self):
        base = self.base(tasks=[task("a", "maya", "2026-12-04", 3), task("b", "maya", "2026-12-01"), task("c", "maya", "2026-12-20", 5)])
        found = self.team(base, period="week")["members"][0]
        self.assertEqual((found["load"], found["capacity"], found["overdue"]), (4, 10, 1))

    def test_capacity_scales_with_period_and_unit(self):
        base = self.base()
        self.assertEqual(self.team(base, period="quarter")["members"][0]["capacity"], 130)
        workload.set_unit(self.db, base.reader, {"unit": "hours"})
        workload.set_capacity(self.db, base, base.reader, "priya", {"amount": 20})
        found = {m["user"]["id"]: m["capacity"] for m in self.team(base, period="month")["members"]}
        self.assertEqual((found["maya"], found["priya"]), (173.2, 86.6))

    def test_features_done_use_the_feature_label(self):
        base = self.base(tasks=[task("a", "maya", None, done=True, label_ids=["L1"], finished="2026-12-02"), task("b", "maya", None, done=True, finished="2026-12-02")])
        found = workload.member(self.db, base, base.reader, "maya", {"period": "month"}, TODAY)
        self.assertEqual([f["id"] for f in found["features_done"]], ["a"])
        self.assertEqual(found["features_by_month"]["2026-12"], 1)

    def test_settings_list_who_has_a_stored_capacity(self):
        base = self.base()
        self.assertEqual(workload.settings(self.db, base, base.reader)["set"], [])
        workload.set_capacity(self.db, base, base.reader, "maya", {"amount": 8})
        self.assertEqual(workload.settings(self.db, base, base.reader)["set"], ["maya"])

    def test_a_member_sees_only_themselves(self):
        base = self.base(role="member", user="maya")
        self.assertEqual([m["user"]["id"] for m in self.team(base)["members"]], ["maya"])
        with self.assertRaises(Refused):
            workload.member(self.db, base, base.reader, "priya", {}, TODAY)
        with self.assertRaises(Refused):
            workload.set_unit(self.db, base.reader, {"unit": "hours"})
        guest = self.base(role="guest")
        with self.assertRaises(Refused):
            self.team(guest)

    def test_missing_estimate_is_written_to_orbit(self):
        base = self.base(role="member")
        workload.set_estimate(base, base.reader, "t1", {"estimate": 5})
        self.assertEqual(base.calls[-1], ("PATCH", "/b/tasks/t1", {"expected_version": 3, "estimate": 5}))
        with self.assertRaises(Refused):
            workload.set_estimate(base, base.reader, "t1", {"estimate": -1})

    def test_help_request_is_accepted_and_the_task_moves(self):
        asker = self.base(role="member", user="maya")
        made = workload.ask_help(self.db, asker, asker.reader, {"to_user": "priya", "task_id": "t1", "message": "Stuck"})
        helper = self.base(role="member", user="priya")
        with self.assertRaises(Refused):
            workload.decide(self.db, asker, asker.reader, made["id"], True)
        self.assertEqual(workload.decide(self.db, helper, helper.reader, made["id"], True), {"status": "accepted"})
        self.assertEqual(helper.calls[-1][2]["assignee_ids"], ["priya"])
        with self.assertRaises(Refused):
            workload.decide(self.db, helper, helper.reader, made["id"], False)
        self.assertEqual(len(workload.notices(self.db, asker.reader)["notices"]), 1)
        self.assertEqual(len(workload.help_requests(self.db, helper.reader)["received"]), 1)


if __name__ == "__main__":
    unittest.main()
