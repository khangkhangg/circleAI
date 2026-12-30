# One call for the milestones of many projects (base server)

Status: design and patch for review. The Go code was NOT compiled or run (Go is not installed on this PC).
The Python side is done and tested in the worktree.

## Why

A cold Projects load makes 417 calls to `GET /projects/{id}/milestones`, one per project, from
`service/circleai/objectives.py` `fetch` (via `prefetch`). The base server has no route for the whole workspace.

## 1. What exists for one project

| What | Where |
|---|---|
| Route `GET {ws}/projects/{project_id}/milestones` | `base/server/internal/tasks/routes_meta.go:38` |
| Handler `listMilestones` | `routes_meta.go:548` |
| Store `Milestones` (checks the project with `access.RequireProject`) | `base/server/internal/tasks/meta_plans.go:447` |
| SQL `milestoneSelectSQL` (progress columns, `GROUP BY`, `ORDER BY position, id`) | `meta_plans.go:397` |
| Row reader `scanMilestone`, list reader `milestonesInTx` | `meta_plans.go:407`, `:429` |
| Visibility: `RequireProject` counts live projects the actor may see, else `ErrNotFound` (404) | `base/server/internal/access/access.go:72` |
| The visibility SQL, `Scope.Project(...)`: private projects only for members or a custom role grant | `access.go:227` (`ScopeOf` at `:218`) |

## 2. The many-project route

How tasks do it: `POST {ws}/tasks/query` (`routes_core.go:13`) goes to `queryTasks` (`core_list.go:168`). The body has a
filter tree, and `project includes_any [ids]` is one condition in it. `Store.Tasks` (`core_list.go:277`) calls
`access.Require` then `access.ScopeOf(actor)` (`core_list.go:284`) and puts that scope into the SQL. A project the
member cannot see gives no rows. It does not give an error.

Proposal, same shape:

`POST /api/v1/workspaces/{ws}/milestones/query` with `{"project_ids": ["...", "..."]}`. It answers
`{"items": [milestone...], "next_cursor": null}`. Each item has `project_id` and is the same record as the single list.

- Same visibility as the single list, in SQL: `access.Require` (404 for a non-member of the workspace), then
  `access.ScopeOf(actor).Project("task_milestones.project_id")`, plus `projects.deleted_at IS NULL` because
  `RequireProject` checks that too and `Scope.Project` does not.
- Difference by design: one project the member cannot see is left out. It does not fail the whole call with 404.
  The single route answers 404 for that project, and the Python client treats a 404 as "no copy" anyway.
- Empty list or more than 1000 ids: 422 `validation_failed`. A malformed id: 404 `task_resource_not_found`
  (`ParseID`, like every id in the task routes).
- No paging: 417 projects with a handful of milestones each is one small answer. The cap of 1000 ids bounds it.
- Registered with `HandleUndocumented`, because `TestRoutesMatchOpenAPI` (`internal/app/openapi_test.go:25`) fails
  for a documented route that is not in `openapi.json`. The owner can document it later.
- `milestoneSelectSQL` is split into `milestoneSelectParts()` (head and tail) so both queries share the column list.
  The single-project string is the same text as before.

## 3. The patch

`docs/build/patches/all-milestones.patch`, a unified diff against HEAD. It is not applied to the tree.

    git apply --check docs/build/patches/all-milestones.patch      (checked: applies to HEAD)
    git apply docs/build/patches/all-milestones.patch
    cd base/server && gofmt -l ./internal/tasks && go vet ./internal/tasks && go test ./internal/tasks -run 'Milestone'

It touches `meta_plans.go` (split SQL, `Store.MilestonesOf`), `routes_meta.go` (route line, `queryMilestones`) and adds
`meta_milestones_query_test.go`. The test uses `testdb.EachBackend` and `metaSetup` like `meta_test.go`. A table covers
the owner (all live projects, trashed and unknown ones left out), a member (private project left out), an outsider
(404), an empty list (422) and a bad id (404). It also checks that the single list and the query give the same rows.

Not checked, because there is no compiler: imports, `gofmt` layout, `c.DecodeJSON` and `c.OK` signatures as used
(copied from `createMilestone` and `listMilestones`), the SQLite and Postgres behaviour of the `EXISTS` and `GROUP BY`
mix (the single query already uses the same `GROUP BY`), and that `metaitems` and `metaField` fit the test as written.

## 4. The Python side (done, tested)

`service/circleai/objectives.py`

- `Base.milestones_of(project_ids)` (line 234): `POST {base}/milestones/query`. It skips projects whose milestones copy
  is still fresh, and it puts the answer in `FETCHED` under the key `fetch` already reads, so `fetch` did not change.
  A missing project in the answer means "no milestones". On `OSError`, `Refused` (404), `KeyError` or `TypeError` it does
  nothing, so each project reads its own milestones as before. Same fallback idea as `tasks_of`.
- `prefetch` (line 252) calls it right after `tasks_of`, only when `self.milestones` and `self.ttl` are set.
- An empty answer is NOT treated as "no route" (unlike `tasks_of`), because a workspace with no milestones is normal and
  would cost 417 reads again. The route absence is the 404.

Tests, `service/tests/test_portfolio_paging.py`: one call serves 3 projects and a second `prefetch` makes no call; a
base app without the route leaves the per-project path; the 417-project cold-load test now uses a base without the route
(still 417 reads, 8 at a time). Gate: `python -m unittest tests.test_objectives tests.test_portfolio_paging
tests.test_portfolio tests.test_scale` gives 116 tests, OK.

Rollout order: the Python change is safe alone (404 falls back). Deploy the Go patch, then calls drop from 417 to 1.
