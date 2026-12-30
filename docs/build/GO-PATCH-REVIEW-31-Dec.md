# Go patch review, all-milestones (31 Dec)

Verdict: APPLY WITH CHANGES. One compile error, one line class of fix. Everything else is right.

Not run: Go is not installed here, so nothing was compiled and no test ran. Findings come from reading the code.

## Checks

| # | Question | Result |
|---|---|---|
| 1 | Applies to current files | Yes. `git apply --check` on the old patch and on v2 both return 0. |
| 2 | Go syntax and types | One error (F1). Names `NewSqlBuilder`, `PushBind`, `Separated`, `SQL`, `Args`, `ScopeOf`, `Project`, `Require`, `ParseID`, `Problem`, `metaPage`, `HandleUndocumented` all exist with these signatures. No unused import or variable. `err` shadowing in the row loop is fine for `go vet`. |
| 3 | Authorization | Right (see below). |
| 4 | Response shape | Matches. |
| 5 | Tests | Table test added. Would pass after F1 (see below). |
| 6 | Index | None needed. |
| 7 | Old clients | Unaffected. |

## F1 (blocks CI): helper name has the wrong case

File: `base/server/internal/tasks/meta_milestones_query_test.go`, lines 56, 62, 63 of the new file (patch lines 56, 62, 63 under that diff).

The test calls `metaitems(...)`. The helper in `base/server/internal/tasks/meta_test.go:105` is `metaItems`. `go vet` and `go test` fail with "undefined: metaitems".

Fix, replace 3 call sites:

```diff
-		got := metaitems(t, c.client.must(200, "POST", path, map[string]any{"project_ids": c.ids}))
+		got := metaItems(t, c.client.must(200, "POST", path, map[string]any{"project_ids": c.ids}))
...
-		single := metaitems(t, f.member.must(200, "GET", f.base+"/projects/"+open+"/milestones", nil))
-		many := metaitems(t, f.member.must(200, "POST", path, map[string]any{"project_ids": []string{open}}))
+		single := metaItems(t, f.member.must(200, "GET", f.base+"/projects/"+open+"/milestones", nil))
+		many := metaItems(t, f.member.must(200, "POST", path, map[string]any{"project_ids": []string{open}}))
```

The corrected file is `docs/build/patches/all-milestones.v2.patch` (only these 3 words differ; it passes `git apply --check`).

## Authorization (3)

- Workspace: `scope(c)` needs a session and parses the workspace id. `access.Require` returns 404 for a non-member. The SQL also filters `task_milestones.workspace_id = $1`.
- Private projects: `access.ScopeOf(actor).Project("task_milestones.project_id")` is the same condition the single route uses through `RequireProject` (`access.go:33`). Owners and admins get `IS NOT NULL` (all). Members get public projects plus private ones they are listed on or hold a role grant for. A private project the member cannot open adds no rows. It does not fail the call.
- Trash: `projects.deleted_at IS NULL` is in the SQL, same as `RequireProject`.
- Ids are bound with `.String()`, same as `core_list.go:322`. No injection. `Scope.Project` puts only a UUID literal into the text.
- Size cap: 1 to 1000 ids, else 422. A bad id is 404. Python sends 417, so there is room. SQL binds up to 1002 values, which is fine on Postgres and on any SQLite built after 2020 (limit 32766). Keep 1000.
- Rate limiter: `httpx/ratelimit.go:387` sends any `/api/...` path that is not auth, recovery, invitation, upload or chat to `classGeneral`. `POST .../milestones/query` is `classGeneral`, one request, one charge. The 417 calls become 1.

Optional hardening, not required (low): the `EXISTS` subquery does not check `projects.workspace_id`. It is already safe because the milestone row carries the workspace id and the insert path writes both. To match `RequireProject` exactly, add `AND projects.workspace_id = $1` after `projects.deleted_at IS NULL`.

## Response shape (4)

Handler returns `metaPage(milestones)`, so the body is `{"items": [...]}` (same as the single list). Each `MilestoneRecord` has `project_id` (`meta_plans.go:374`). Python `objectives.py:282` reads `["items"]` and `m["project_id"]`, groups by project and treats a missing project as "no milestones". That matches. Python never sends more than the 1000 cap today. If a workspace passes 1000 projects the call answers 422, Python raises `Refused`, and the batch turns off for 5 minutes (`NO_BATCH_UNTIL`). The page still works, with per-project reads. Chunking in Python at 500 ids would remove that edge. Not needed now.

## Tests (5)

Added: `TestMilestonesQueryManyProjects` in `meta_milestones_query_test.go`, run on every backend (`testdb.EachBackend`). Cases: owner sees all live projects (trashed and unknown left out), member misses the private project, only the asked projects come back, single list equals many list for one project, outsider 404, empty list 422, bad id 404. After F1 I expect it to pass. I read these against the fixtures (`metaSetup`, `f.owner/member/outsider`, `metaField`, project delete with `?expected_version=0`) and they match. The risk I could not check is the SQLite and Postgres behavior of the `EXISTS` and `GROUP BY` mix, because no compiler or database ran. The single route already uses the same `GROUP BY`.

Refactor safety: `milestoneSelectSQL(filter)` now returns `head + "$1 AND task_milestones.project_id = $2 " + filter + tail`. That is the same text as before (the old string had one space before `GROUP BY`, the new `tail` starts with one). `milestoneInTx` and `milestonesInTx` are unchanged callers.

## Index (6)

`task_milestones_project_position ON task_milestones (project_id, position, id)` exists (`apps/server/migrations/20261111122213_task_milestones_cycles.sql:25` and the postgres copy). The `IN (...)` on `project_id` uses it. No migration needed. The progress join counts tasks per milestone, so cost is the same total work as 417 calls, in one round trip.

## Old clients (7)

New route only, registered with `HandleUndocumented` so `TestRoutesMatchOpenAPI` still passes. No change to the single route's text or answer. An old Python without the batch code never calls it. A new Python against an old base gets 404 and falls back for 5 minutes.

## Next

1. Use `docs/build/patches/all-milestones.v2.patch`.
2. On a machine with Go run:
   `git apply docs/build/patches/all-milestones.v2.patch && cd base/server && gofmt -l ./internal/tasks && go vet ./internal/tasks && go test ./internal/tasks -run Milestone`
3. Deploy the Go build, then check the Pi shows one `milestones/query` call per cold Projects load.
