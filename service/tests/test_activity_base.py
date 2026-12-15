import unittest

from circleai import activity
from circleai.readers import Reader

B = "/api/v1/workspaces/w1"
ANSWERS = {
    f"{B}/projects/p1/statuses": [{"id": "s2", "name": "In Progress"}],
    f"{B}/tasks?project_id=p1&limit=100": [{"id": "t1", "title": "Ship it", "updated_at": "2026-12-03T10:00:00Z"}],
    f"{B}/tasks/t1/activity?limit=100": [
        {"action": "task.updated", "actor_id": "maya", "occurred_at": "2026-12-03T10:00:00Z", "metadata": {"changes": {"status": {"from": "s1", "to": "s2"}}}},
        {"action": "task.updated", "actor_id": "maya", "occurred_at": "2026-12-03T09:00:00Z", "metadata": {"changes": {"title": {}}}}],
    f"{B}/teamspaces": [{"id": "ts", "project_id": "p1"}, {"id": "other", "project_id": "p2"}],
    f"{B}/pages/d1": {"updated_by_user": {"id": "priya", "display_name": "Priya Nair"}},
    f"{B}/pages": [{"id": "d1", "title": "Plan", "teamspace_id": "ts", "private": False, "updated_at": "2026-12-02T10:00:00Z"},
                   {"id": "d2", "title": "Secret", "teamspace_id": "ts", "private": True, "updated_at": "2026-12-02T10:00:00Z"},
                   {"id": "d3", "title": "Else", "teamspace_id": "other", "private": False, "updated_at": "2026-12-02T10:00:00Z"}],
}


class BaseActivity(unittest.TestCase):
    def test_status_changes_and_edited_docs_of_the_project(self):
        found = activity.base_events(Reader("maya", "w1", "member"), "p1", lambda path: ANSWERS[path] if path.endswith("/d1") and "pages" in path else
                                     {"items": ANSWERS[path], "next_cursor": None})
        self.assertEqual([(e["text"], e["link"], e["actor_id"]) for e in found],
                         [('moved "Ship it" to In progress', "/tasks/t1", "maya"), ('edited the doc "Plan"', "/docs/d1", "priya")])
        self.assertEqual(found[-1]["by"], "Priya Nair")
        silent = activity.base_events(Reader("maya", "w1", "member"), "p1", lambda path: {} if path == f"{B}/pages/d1" else
                                      {"items": ANSWERS[path], "next_cursor": None})[-1]
        self.assertEqual((silent["text"], silent["actor_id"], silent["by"]), ('The doc "Plan" was edited', None, None))

    def test_an_editor_known_only_by_name_is_still_named(self):
        answers = {**ANSWERS, f"{B}/pages/d1": {"updated_by_user": {"id": "priya", "name": "Priya Nair"}}}
        ask = lambda path: answers[path] if path.endswith("/d1") and "pages" in path else {"items": answers[path], "next_cursor": None}
        found = activity.base_events(Reader("maya", "w1", "member"), "p1", ask)
        self.assertEqual(found[-1]["by"], "Priya Nair")
