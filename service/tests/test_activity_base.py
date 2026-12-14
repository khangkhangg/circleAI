import unittest

from circleai import activity
from circleai.readers import Reader

B = "/api/v1/workspaces/w1"
ANSWERS = {
    f"{B}/projects/p1/statuses": [{"id": "s2", "name": "Done"}],
    f"{B}/tasks?project_id=p1&limit=100": [{"id": "t1", "title": "Ship it", "updated_at": "2026-12-03T10:00:00Z"}],
    f"{B}/tasks/t1/activity?limit=100": [
        {"action": "task.updated", "actor_id": "maya", "occurred_at": "2026-12-03T10:00:00Z", "metadata": {"changes": {"status": {"from": "s1", "to": "s2"}}}},
        {"action": "task.updated", "actor_id": "maya", "occurred_at": "2026-12-03T09:00:00Z", "metadata": {"changes": {"title": {}}}}],
    f"{B}/teamspaces": [{"id": "ts", "project_id": "p1"}, {"id": "other", "project_id": "p2"}],
    f"{B}/pages": [{"id": "d1", "title": "Plan", "teamspace_id": "ts", "private": False, "updated_at": "2026-12-02T10:00:00Z"},
                   {"id": "d2", "title": "Secret", "teamspace_id": "ts", "private": True, "updated_at": "2026-12-02T10:00:00Z"},
                   {"id": "d3", "title": "Else", "teamspace_id": "other", "private": False, "updated_at": "2026-12-02T10:00:00Z"}],
}


class BaseActivity(unittest.TestCase):
    def test_status_changes_and_edited_docs_of_the_project(self):
        found = activity.base_events(Reader("maya", "w1", "member"), "p1", lambda path: {"items": ANSWERS[path], "next_cursor": None})
        self.assertEqual([(e["text"], e["link"], e["actor_id"]) for e in found],
                         [('moved "Ship it" to Done', "/tasks/t1", "maya"), ('edited the doc "Plan"', "/docs/d1", None)])
