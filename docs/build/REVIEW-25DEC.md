# Review 25 Dec (read-only)

Scope: `git diff 5c16f6b~3 8f8a4e3` and `git diff 98a231d~1 98a231d -- service base/server`. The Go files (meta_overview.go, routes_meta.go, views/routes.go, views/store.go) come from commit 641a354, which is outside the first range, so they were read at HEAD. Nothing was compiled or run. Web line numbers are approximate, so each finding also names its function.

Counts: High 1, Medium 7, Low 11. Go: no defects found.

## Go (base/server)

No findings. Checked: `WorkspaceStatuses` and `TaskCounts` call `access.Require` and `access.ScopeOf(actor).Project`, so guests only see their projects. Both are parameterized through the SQL builder, with the binds in text order. `PutPreference` checks that a `project:<id>` key is a project the caller can see, and non-project keys go through `checkPageKey`. `SetProjectOrder` runs in a transaction and rejects duplicates and projects the caller cannot see. `GET view-preferences` returns 200 with a null body when nothing is saved, and the web reads that as expected.
Note: the 5000-row cap on `WorkspaceStatuses` truncates silently. This is a documented shortcut.

## High

1. service/circleai/workload.py:458-472 `rebalance_undo`
   - Scenario: an admin applies a rebalance (A to B on task T). Later a member reassigns T to C. The admin clicks Undo. Line 468 `lambda _, b=m["before"]: b` ignores the current assignees and PATCHes T back to `[A]`, so C's assignment is lost with no warning.
   - Also: `UPDATE ... SET undone_at` (line 471) has no `AND undone_at IS NULL`, so two concurrent undos both run.
   - Fix: only restore when the current assignees equal the saved `after` list, otherwise count the task as failed. Make the update `WHERE id=? AND undone_at IS NULL` and check the row count.

## Medium

2. base/apps/web/src/features/circleai/workload/MemberPanel.tsx:74,111 (`MemberPanel`, `capacity` state)
   - Scenario: an admin types 40 for member A and tabs out (saved). They click member B, and `MemberPanel` stays mounted with only `userId` changed, so the input still holds "40". Pressing Enter or blurring B's field writes 40 to B.
   - Fix: render `<MemberPanel key={memberId} ...>`, or reset `capacity` when `userId` changes.

3. service/circleai/workload.py:319-331 `decide`
   - Scenario: B asked C for help on T. B reassigns T to D. C clicks Accept. The PATCH sets `assignee_ids=[C]` and drops D. The code never checks that `from_user` still owns T.
   - If the Orbit PATCH raises (version conflict or deleted task), nothing catches it. The user gets a 500 and the request stays open.
   - Two concurrent accepts both PATCH and both send a notice. The `status='open'` guard only protects the final UPDATE.
   - Fix: require `request["from_user"]` in the current assignees (else 409). Catch `OSError` and return Refused. Update the status row first (`WHERE status='open'`, check the rowcount), then PATCH.

4. service/circleai/workload.py:291 `notices`, web workload/HelpInboxRow.tsx `HelpNotices`
   - Scenario: `workload_notice.read_at` is never written, and there is no mark-read route. The last 50 notices show in the Inbox forever, with no dismiss. Because `!help.notices.length` is false, the "Nothing needs your decision" empty state never returns.
   - Fix: add `POST workload/notices/read` that sets `read_at`, filter `read_at IS NULL` in the SELECT, and call it when the Inbox opens or the user dismisses.

5. MemberPanel.tsx `TaskLine` (useUpdateTask)
   - Scenario: an admin uses "Move to" or changes a due date in the panel. `useUpdateTask` only invalidates `queryKeys.tasks.all`, not `['circleai','workload',ws]`. The task stays under the old person until a refetch.
   - The service also serves `_TEAM` and Base copies for up to 30 s. The Orbit write does not call `_TEAM.clear()`.
   - Fix: in `TaskLine`'s mutate options, call `invalidateQueries({queryKey:['circleai','workload',workspaceId]})`.

6. base/apps/web/src/features/circleai/workload/CapacityDialog.tsx:20 `submit`
   - Scenario: an admin clears a capacity field. `Number('') || 0` saves 0, so that person always reads as "over capacity". Saving also turns every default capacity into a fixed value for every member, so a later change of unit or default stops applying.
   - Fix: send only changed or non-empty fields, and delete the row (or send null) for an empty field. Also build `amounts` after `settings` has loaded.

7. service/circleai/workload.py:339 `objectives_matrix`, 158 `_objectives`, `member`
   - Scenario: the matrix and member endpoints are not behind `_TEAM`. They run `objectives.shown` plus one `SELECT * FROM key_results` per objective for every member. With 200 members and 30 objectives that is thousands of queries per page view, on SQLite on an SD card.
   - Fix: compute `shown` and key results once per request and group by owner. Reuse the 30 s cache.

8. service/circleai/intake.py:642 `sweep`
   - Scenario: `UPDATE intake_tickets SET answers_json='{}' WHERE created_at < now-90d` runs for every status. A ticket still "new" or "accepted" after 90 days loses its answers permanently, with no audit entry.
   - This matches the docstring and the privacy page, so it may be intended. Confirm that open tickets are meant to be wiped.
   - Fix if not intended: add `AND status IN ('rejected','accepted')`, or extend the privacy promise.

## Low

9. service/circleai/workload.py:296-301 `ask_help`: `body["task_id"]` is put straight into `f"{base.base}/tasks/{task_id}"` with no type or regex check. `rebalance_apply` has the check. A non-string gives a 500, and a value with `/` or `?` reaches other Orbit routes under the caller's own session. The later assignee check blocks use, so there is no data leak. Fix: `re.fullmatch(r"[\w-]+", str(task_id))` before the call.
10. service/circleai/workload.py:215-226 `_TEAM`: the key contains free-form `from`, `team` and `project_id` values and nothing ever evicts entries, so one member can grow the dict without limit. The key has no role, so a demoted admin keeps the old answer for up to 30 s. Fix: validate `from`, cap the size, add `reader.role` to the key.
11. service/circleai/workload.py `_range` (`date.fromisoformat(query["from"])`): `?from=abc` raises `ValueError`, which `api.py:98` turns into a 500. Fix: catch it and raise `Refused(400)`.
12. service/circleai/workload.py:70 `set_estimate`: there is no upper bound, so `estimate=10**15` is accepted and skews every load bar. Fix: reject values above 10000.
13. service/circleai/workload.py:436 `rebalance_apply`: `task_ids` has no length cap, so one admin request makes unbounded sequential Orbit calls. The `rebalance_apply` row is also written after the PATCHes, so a crash in between leaves moves with no undo. Fix: cap at 100 and insert the row before moving.
14. service/circleai/quality.py:~95-100 `_skip_broken`: the handler calls `detail.get("page_id")`. If the failure was `detail` not being a dict (the AttributeError case), the handler raises the same error and the whole page fails. Fix: `getattr(detail, "get", dict)("page_id")`, or log `repr(detail)[:80]`.
15. HelpRequestDialog.tsx `send` (`Promise.all` of one POST per task): if one POST fails after others succeed, the user sees an error, retries, and creates duplicate requests and notices. Fix: send one request with `task_ids`, or use `allSettled` and drop the sent ones from `picked`.
16. HelpRequestDialog.tsx list and release `ItemPage` "Ask for help": the list comes from `/workload/member/{me}`, which only holds open tasks with a due date within the period. Undated tasks cannot be picked. From `ItemPage` the menu item shows for tasks the user does not own, and the service answers 403, so the user only gets an error toast. Fix: show the item only when `task.assignee_ids` includes me, and include undated tasks in `member`.
17. MemberPanel.tsx `TaskLine` estimate input: it is uncontrolled (`defaultValue`), so a server-side correction or refetch is not shown. An empty value is ignored, so an estimate cannot be cleared. A task with no estimate shows as `1` (MISSING_ESTIMATE) as if it were real. Fix: use a controlled input keyed on `task.points` and send `null` for empty.
18. InboxPage / `useHelp` (hooks.ts): the help and notices queries set `retry:false` and ignore `isError`, so a failed request looks like "nothing to decide". Fix: show a small `Banner` with a retry on error.
19. MemberPanel.tsx capacity form: pressing Enter submits, then the blur on the next click submits the same value again, so two PUTs. Harmless but noisy. Fix: skip the save when the value equals `row.capacity`.
20. help request `decide` and `ask_help` have no rate limit or de-duplication, so one member can fill another's inbox with notices. Fix: reject a second open request for the same (from, to, task).

## Checked and dropped

- Permissions in workload.py: guests are refused in `workload_route`. Non-admins only see themselves (`_who`). `set_unit`, `set_capacity`, `rebalance_apply` and `rebalance_undo` need owner or admin. `rebalance` suggestions for non-admins cover only themselves.
- No SQL is built from user strings in workload.py or releases.py. The one f-string in `releases.patch` takes its column names from a fixed dict.
- IDOR: help requests and undo rows are filtered by `workspace_id`. Releases are filtered by `project_id`, behind `project_open` in api.py.
- Migrations 20270115 and 20270116 were each added once and never edited. The cache key includes `reader.user_id`, so there is no cross-user leak.
- No `dangerouslySetInnerHTML` in the workload, release or home folders. Hooks in `WorkloadPage`, `ReleasePage` and `TeamLoadBlock` all come before the early returns. In `ReleaseScope`, the remaining `!` on `list.data.history.find(...)` sits inside the guard `list.data?.history.find(...) ? ...` for the same render, so it cannot throw.
- No optimistic updates in the workload code, so there is nothing to roll back. All writes use `useMutation`, with an error toast and an invalidate on success.
