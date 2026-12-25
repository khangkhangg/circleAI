import unittest
import unittest.mock
from datetime import datetime, timedelta, timezone

from circleai import csv_import
from circleai.db import connect
from circleai.notes import Refused
from circleai.readers import Reader

BASE = "/b"
CSV = "Title,Status,Assignee,Due date,Estimate,Labels,Description,Priority\n" \
    "Fix login,Done,maya@x.io,2026-12-30,3,\"Bug, UI\",\"line one\nline two\",High\n" \
    "Write docs,Weird,Priya,31/12/2026,,,,\n" \
    ",Todo,,,,,,\n"


class FakeOrbit:
    def __init__(self, fail_on=None):
        self.calls, self.fail_on, self.n = [], fail_on, 0

    def __call__(self, path, method="GET", body=None):
        self.calls.append((method, path, body))
        if method == "POST":
            if body["title"] == self.fail_on:
                raise OSError("orbit down")
            self.n += 1
            return {"id": f"t{self.n}", "version": 1}
        if path.endswith("/statuses"):
            return {"items": [{"id": "s0", "name": "Backlog", "category": "backlog"},
                              {"id": "s1", "name": "Todo", "category": "unstarted"},
                              {"id": "s2", "name": "Done", "category": "completed"}]}
        if "/members" in path:
            return {"items": [{"user_id": "maya", "name": "Maya", "email": "maya@x.io"},
                              {"user_id": "priya", "name": "Priya", "email": "p@x.io"}]}
        if path.endswith("/labels"):
            return [{"id": "L1", "name": "Bug"}]
        return {}

    def posted(self):
        return [c[2] for c in self.calls if c[0] == "POST"]


class CsvImportTest(unittest.TestCase):
    def setUp(self):
        self.db = connect(":memory:")
        self.orbit = FakeOrbit()
        self.reader = Reader("maya", "w1", "member")

    def preview(self, text=CSV, reader=None):
        return csv_import.preview(self.db, self.orbit, BASE, reader or self.reader, "p1", text)

    def run_import(self, text=CSV, mapping=None, orbit=None, **maps):
        mapping = self.preview(text)["mapping"] if mapping is None else mapping
        return csv_import.run(self.db, orbit or self.orbit, BASE, self.reader, "p1",
                              {"csv_text": text, "mapping": mapping, **maps})

    def test_preview_guesses_columns_and_samples_five_rows(self):
        found = self.preview("\ufeffSummary;Story points;Tags\n" + "a;1;x\n" * 7)
        self.assertEqual(found["columns"], ["Summary", "Story points", "Tags"])
        self.assertEqual(len(found["sample"]), 5)
        self.assertEqual(found["mapping"], {"title": "Summary", "estimate": "Story points", "labels": "Tags"})

    def test_preview_guesses_every_field_and_handles_quoted_newline(self):
        found = self.preview()
        self.assertEqual(found["mapping"], {"title": "Title", "status": "Status", "assignee": "Assignee",
                                            "due": "Due date", "estimate": "Estimate", "labels": "Labels",
                                            "description": "Description", "priority": "Priority"})
        self.assertEqual(found["sample"][0]["Description"], "line one\nline two")

    def test_tab_delimiter_is_sniffed(self):
        self.assertEqual(self.preview("Name\tDue\nx\t2026-01-02\n")["columns"], ["Name", "Due"])

    def test_empty_file_is_an_error_not_a_crash(self):
        self.assertTrue(self.preview("")["errors"])

    def test_guest_and_too_big_are_refused(self):
        with self.assertRaises(Refused) as caught:
            self.preview(reader=Reader("g", "w1", "guest"))
        self.assertEqual(caught.exception.status, 403)
        with self.assertRaises(Refused) as caught:
            self.preview("Title\n" + "x\n" * (csv_import.MAX_ROWS + 1))
        self.assertEqual(caught.exception.status, 413)
        with self.assertRaises(Refused) as caught:
            self.preview("Title\n" + "x" * csv_import.MAX_BYTES)
        self.assertEqual(caught.exception.status, 413)

    def test_run_creates_tasks_skips_empty_titles_and_maps_values(self):
        done = self.run_import()
        self.assertEqual((done["created"], done["skipped"], done["failed"]), (2, 1, []))
        first, second = sorted(self.orbit.posted(), key=lambda b: b["title"])
        self.assertEqual((first["status_id"], first["assignee_ids"], first["due_at"], first["estimate"]),
                         ("s2", ["maya"], "2026-12-30T12:00:00.000Z", 3))
        self.assertEqual((first["label_ids"], first["priority"]), (["L1"], "high"))
        self.assertEqual(first["description"], "line one\nline two")
        self.assertEqual((second["status_id"], second["assignee_ids"], second["due_at"]),
                         ("s0", ["priya"], "2026-12-31T12:00:00.000Z"))
        self.assertEqual(done["unknown_statuses"], ["Weird"])

    def test_status_map_overrides(self):
        self.run_import(status_map={"Weird": "Todo"})
        self.assertIn("s1", [b["status_id"] for b in self.orbit.posted()])

    def test_same_file_twice_creates_nothing_new(self):
        self.run_import()
        again = self.run_import()
        self.assertEqual((again["created"], again["skipped"]), (0, 3))
        self.assertEqual(len(self.orbit.posted()), 2)

    def test_failed_row_is_reported_and_can_be_retried(self):
        done = self.run_import(orbit=FakeOrbit(fail_on="Write docs"))
        self.assertEqual((done["created"], [f["row"] for f in done["failed"]]), (1, [3]))
        retry = self.run_import()
        self.assertEqual(retry["created"], 1)

    def test_result_is_stored_and_scoped_to_project(self):
        done = self.run_import()
        self.assertEqual(csv_import.result(self.db, self.reader, "p1", done["import_id"])["created"], 2)
        with self.assertRaises(Refused):
            csv_import.result(self.db, self.reader, "p2", done["import_id"])

    def test_formula_text_is_kept_as_typed(self):
        self.run_import("Title\n=1+1\n")
        self.assertEqual(self.orbit.posted()[0]["title"], "=1+1")

    def test_long_field_is_cut(self):
        self.run_import("Title\n" + "x" * 30000 + "\n")
        self.assertEqual(len(self.orbit.posted()[0]["title"]), csv_import.MAX_FIELD)

    def test_run_needs_a_title_column(self):
        with self.assertRaises(Refused) as caught:
            self.run_import(mapping={})
        self.assertEqual(caught.exception.status, 400)


    def test_identical_rows_are_two_tasks_and_a_rerun_creates_none(self):
        text = "Title\nWeekly review\nWeekly review\n"
        first = self.run_import(text)
        again = self.run_import(text)
        self.assertEqual((first["created"], first["skipped"]), (2, 0))
        self.assertEqual((again["created"], again["skipped"]), (0, 2))

    def test_stale_pending_claim_is_free_and_a_fresh_one_is_not(self):
        text = "Title\nOne\nTwo\n"
        rows_ = csv_import.parse(text)[1]
        for row, minutes in ((rows_[0], 20), (rows_[1], 1)):
            at = (datetime.now(timezone.utc) - timedelta(minutes=minutes)).strftime("%Y-%m-%dT%H:%M:%SZ")
            self.db.execute("INSERT INTO csv_import_rows (project_id, row_hash, import_id, created_at, state, claimed_at) "
                            "VALUES ('p1', ?, 'old', ?, 'pending', ?)", (csv_import.row_hash("p1", row), at, at))
        done = self.run_import(text)
        self.assertEqual((done["created"], done["skipped"]), (1, 1))
        self.assertEqual(self.orbit.posted()[0]["title"], "One")

    def dates(self, *values):
        self.setUp()
        text = "Title,Due\n" + "".join(f"t{i},{v}\n" for i, v in enumerate(values))
        done = self.run_import(text)
        return [p["due_at"][:10] for p in self.orbit.posted()], done["warnings"]

    def test_date_order_is_decided_by_the_column(self):
        self.assertEqual(self.dates("13/04/2025", "03/04/2025")[0], ["2025-04-13", "2025-04-03"])
        self.assertEqual(self.dates("04/13/2025", "03/04/2025")[0], ["2025-04-13", "2025-03-04"])

    def test_ambiguous_date_column_warns_once_and_reads_day_first(self):
        found, warnings = self.dates("03/04/2025", "05/06/2025")
        self.assertEqual(found, ["2025-04-03", "2025-06-05"])
        self.assertEqual([w["reason"] for w in warnings], ["Dates like 03/04/2025 are read day first"])
        self.assertEqual(self.dates("13/04/2025", "03/04/2025")[1], [])

    def test_a_non_string_mapping_value_is_a_400(self):
        for mapping in ({"title": 3}, {"title": ["Title"]}):
            with self.assertRaises(Refused) as caught:
                self.run_import(mapping=mapping)
            self.assertEqual(caught.exception.status, 400)

    def test_delimiter_is_sniffed_from_the_header_line(self):
        found = csv_import.parse('"Title, long";"Due"\n"x, y";"2026-01-02"\n')[0]
        self.assertEqual(found, ["Title, long", "Due"])

    def test_members_are_read_page_by_page(self):
        class Paged(FakeOrbit):
            def __call__(self, path, method="GET", body=None):
                if "/members" in path:
                    return ({"items": [{"user_id": "maya", "name": "Maya"}], "next_cursor": "c2"} if "cursor" not in path
                            else {"items": [{"user_id": "priya", "name": "Priya"}]})
                return super().__call__(path, method, body)
        paged = Paged()
        self.run_import("Title,Assignee\nx,Maya\ny,Priya\n", orbit=paged)
        self.assertEqual([p["assignee_ids"] for p in paged.posted()], [["maya"], ["priya"]])


if __name__ == "__main__":
    unittest.main()


class HookedOrbit(FakeOrbit):
    """Calls `hook` on the first POST, and raises `boom` from the nth POST on."""
    def __init__(self, hook=None, boom=None, **kwargs):
        super().__init__(**kwargs)
        self.hook, self.boom, self.posts = hook, boom, 0

    def __call__(self, path, method="GET", body=None):
        if method == "POST":
            self.posts += 1
            if self.hook and self.posts == 1:
                self.hook()
            if self.boom and self.posts >= self.boom:
                raise KeyboardInterrupt
        return super().__call__(path, method, body)


class CsvClaimTest(CsvImportTest):
    def rows(self, count):
        return "Title\n" + "".join(f"Task {n}\n" for n in range(count))

    def claims(self):
        return self.db.execute("SELECT row_hash, import_id, state, task_id, claimed_at FROM csv_import_rows "
                               "ORDER BY row_hash").fetchall()

    def test_each_row_is_done_as_soon_as_its_task_exists(self):
        orbit = HookedOrbit(boom=4)
        with unittest.mock.patch.object(csv_import, "WORKERS", 1):
            with self.assertRaises(KeyboardInterrupt):
                self.run_import(self.rows(8), orbit=orbit)
        done = [c for c in self.claims() if c[2] == "done"]
        self.assertEqual(len(done), 3)
        self.assertTrue(all(c[3] for c in done))
        self.assertEqual(len(self.claims()) - len(done), 5)  # the rest stay pending, none has a task

    def test_a_takeover_of_a_claim_that_already_has_a_task_marks_it_done_without_creating(self):
        self.run_import(self.rows(1))
        digest = self.claims()[0][0]
        self.db.execute("UPDATE csv_import_rows SET state = 'pending', task_id = 't9', "
                        "claimed_at = '2000-01-01T00:00:00Z'")
        orbit = FakeOrbit()
        found = self.run_import(self.rows(1), orbit=orbit)
        self.assertEqual((orbit.posted(), found["created"], found["skipped"]), ([], 0, 1))
        self.assertEqual(self.claims()[0][2:4], ("done", "t9"))

    def test_a_late_run_cannot_delete_or_finish_another_runs_claim(self):
        def take_over():
            self.db.execute("UPDATE csv_import_rows SET claimed_at = '2000-01-01T00:00:00Z'")
            for digest, *_ in self.claims():
                self.assertTrue(csv_import._claim(self.db, "p1", digest, "run-b"))
        with unittest.mock.patch.object(csv_import, "WORKERS", 1):
            found = self.run_import(self.rows(3), orbit=HookedOrbit(hook=take_over, fail_on="Task 2"))
        self.assertEqual(found["failed"][0]["row"], 4)
        self.assertEqual({(c[1], c[2], c[3]) for c in self.claims()}, {("run-b", "pending", None)})

    def test_a_long_run_refreshes_its_claims_every_100_rows(self):
        before = {}
        def note():
            before.update({c[0]: c[4] for c in self.claims()})
        ticks = iter(range(10 ** 6))
        with unittest.mock.patch.object(csv_import, "WORKERS", 1), \
                unittest.mock.patch.object(csv_import, "now", lambda: f"t{next(ticks):07d}"):
            with self.assertRaises(KeyboardInterrupt):
                self.run_import(self.rows(250), orbit=HookedOrbit(hook=note, boom=230))
        pending = [c for c in self.claims() if c[2] == "pending"]
        self.assertTrue(pending)
        self.assertTrue(all(c[4] > before[c[0]] for c in pending))

