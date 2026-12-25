# Review UG 25 Dec

Read-only review. Nothing was run. Line numbers come from the working tree on 2026-12-25 and may shift while other agents edit. Files under `base/apps/web/src/features/circleai` are shortened to `W/`.

Counts: High 0, Medium 8, Low 10.

## Findings, in risk order

### Medium

1. `service/circleai/csv_import.py:173-181, 213-231`. Claims move to `done` only after every task is created. The loop that sets `task_id` and `state='done'` runs after `pool.map` has finished all Orbit calls. A worker timeout or crash on a large file leaves rows `pending` with the tasks already made, and the 10 minute takeover then creates them again. Scenario: member imports 5,000 rows, gunicorn kills the request at row 3,000, retries after 10 minutes, gets 3,000 duplicate tasks. Fix: write each row's `task_id` and `done` on the main thread as each future completes (`pool.imap` or `as_completed`), committing in batches.

2. `service/circleai/csv_import.py:179, 225, 229`. The final `DELETE` and `UPDATE` of a claim filter only on `project_id` and `row_hash`, not on `import_id`. Scenario: run A is slow (Orbit lag), run B takes over its stale claims, A then fails a row and deletes B's claim, or marks B's row `done` with A's task. Claims are never refreshed, so a run longer than 10 minutes becomes takeover-able while still working. Fix: add `AND import_id = ?` to both statements and bump `claimed_at` while creating.

3. `service/circleai/calendar_feed.py:62-79`. `_is_member` returns True (fail open) on unset env, any `sqlite3.Error`, wrong path or wrong schema, and logs nothing. Scenario: admin removes a member, the Orbit DB is WAL mode and the service user cannot create the `-shm` file under `mode=ro`, so every check raises, and the removed person's calendar link keeps serving private task titles with no sign of the fault. A locked rollback-journal DB also blocks each feed request for 5 s before failing open. My judgement: unset env may stay open (documented), but a runtime error should log once and serve the last known answer for at most 24 h, then fail closed. Fix: log the error, keep the last cached `member` value on error, and deny after a grace period.

4. `W/work/WorkComment.tsx:35-39`. Undo can fire after the delete has already been sent. Sonner pauses its toast on hover and on a hidden tab, but the `setTimeout` keeps running. Scenario: user deletes, switches tabs for 10 s, comes back, sees the toast with Undo, clicks it. `clearTimeout` does nothing, `setHidden(false)` shows the comment, and the refetch removes it. The user believes the delete was undone. Fix: set a `sent` flag when the timer fires and call `toast.dismiss(id)` then.

5. `W/work/WorkComment.tsx:35-37`. A close or reload within 6 s loses the delete although the toast said "Comment deleted". On remount (leave the item and come back within 6 s) the comment shows again, because `hidden` is local state, and it can be edited while the delete is still queued, ending in a version conflict. Fix: keep pending deletes in a module-level map keyed by comment id, hide from it, and flush on `pagehide`.

6. `W/workload/RebalanceDialog.tsx:56-58`. Undo ignores the `skipped` and `failed` lists returned by `rebalanceUndo` and always shows "Moves undone". Scenario: admin accepts, someone reassigns a task, the admin clicks Undo, the server answers `skipped: changed_since` for that task, the toast still says success. Fix: sum the results and show a warning toast with the counts when any are non-empty.

7. `components/common/SearchPicker.tsx:10-11, 98`. The bottom sheet is only CSS on a non-modal popover. There is no `pb-[env(safe-area-inset-bottom)]`, so the last option sits under the iOS home bar. `CommandInput autoFocus` opens the keyboard at once, and a `fixed bottom-0` sheet does not move with the iOS keyboard, so the list is hidden behind it. There is no scroll lock and no backdrop element, so a tap outside closes it and may also reach the control underneath. Desktop is unchanged because every class is `max-sm:`. Fix: add safe-area padding, skip `autoFocus` on touch, and render a backdrop (or make the popover modal) below `sm`. I did not run it on a device, so the outside tap behaviour is inferred from the base-ui non-modal default.

8. `W/components/work.tsx:52`. The subtask checkbox has `after:-inset-3`, a 12 px hit area on every side. The title is 12 px away (`gap-3`), so a tap near the title toggles the box. Rows are `min-h-row`, so the areas of two stacked rows overlap when the row is under 44 px, and the later row wins. Scenario: tap just under row 1's checkbox, row 2 toggles. Fix: use `-inset-x-2 -inset-y-1` or make the row taller than 44 px on touch.

### Low

9. `W/work/WorkComment.tsx:63`. Safari sends the Enter that confirms an IME word with `isComposing` false and `keyCode` 229, so a Vietnamese or Japanese user saves half a comment. `isComposing` alone is not enough. Fix: also test `event.keyCode !== 229`.

10. `W/work/WorkComment.tsx:33`, `features/tasks/api/tasks.ts:636`. `onSuccess` returns before the refetch finishes, so the old text shows after Save. A second edit in that window sends the old `version` and fails with "Not saved." Fix: return the `invalidateQueries` promise, or write the response into the cache. Also `update.isError` stays true after Esc, so the red "Not saved." shows again on the next edit; call `update.reset()` on edit start.

11. `W/work/WorkComment.tsx:37`. `onError` only calls `setHidden(false)`. A 403 or 409 makes the comment pop back with no message. Fix: `toast.error(plainFailure(error))`. `trimMentionSpaces` is also imported (line 12) but I could not see it used.

12. `W/work/WorkPage.tsx:222, 508`. Opening the peek and closing it both push history entries. After close, Back reopens the peek. Nothing returns focus to the row that opened it (the only `focus(` calls are in the add row). Fix: close with `{ replace: true }` and focus the row on close. My tasks (`tasks/pages/TasksPage.tsx:425`) navigates to `/projects/:id/work?task=` rather than opening a peek inside the page, and WorkPage reads `task` at line 176, so the deep link works.

13. `W/import/ImportTasksCard.tsx:178`. The errors file is `text/csv` with no BOM. Excel reads it as ANSI, so Vietnamese text in the reason column shows broken characters. Fix: prefix `\ufeff`.

14. `W/import/errorsCsv.ts:2`. I found no CSV injection: leading `= + - @` and any whitespace (tab, CR, LF, NBSP) are stripped, quotes are doubled, newlines stay inside quotes, and `Kind` is a fixed word. Two small costs: legitimate leading `-` or `+` characters are dropped silently, and there is no cap, so a reason over 32,767 characters is cut by Excel. The `row` column is not passed through `cell`; it is a number today. No fix needed beyond a comment.

15. `W/workload/RebalanceDialog.tsx:99, 108`. A target user missing from `members` (team filter) shows the raw user id. Accept always closes the dialog, even after an error, so the admin loses the list. An unknown `reason` key from a newer server renders blank (`STUCK[why]` is undefined, line 50). An older server without `blocked` is handled by the `?.` chain and falls back to "no room".

16. `service/circleai/workload.py:450-476`. `by.setdefault(src, "blocked")` is set whenever any counted task is blocked, even when unblocked tasks exist. The `blocked` list then leaves out anyone who has at least one move, so a person who is still over capacity after the plan gets no explanation. The loop also walks users in id order rather than most overloaded first, so the first user in id order takes the free room. Fix: sort by `load - cap` descending and report remaining overload.

17. `service/circleai/workload.py:486`. `_TEAM.clear()` runs before the PATCH, so a request between the clear and the PATCH refills the cache for 30 s and the dialog can show moves already done. Apply then reports them as failed (guarded by the `src in a` check, so nothing is corrupted). Fix: clear in a `finally` after the PATCH.

18. `service/circleai/backup.py:278-298`. Daemon thread: on a SIGTERM or worker restart mid-drill the `circleai-drill-*` temp directory (a database copy) stays on disk, and a `BaseException` leaves the entry `running` so that process never starts another drill. Statuses are per process, so with more than one worker a status poll can land on a process that answers 404. I did not find the worker count in the repo, so that last point is unverified.

## Checked and fine

- Migration `20270120000000_csv_claim_state.sql`: `state TEXT NOT NULL DEFAULT 'done'` means existing rows become `done`. `claimed_at` is nullable. Correct.
- `row_hash(..., n=0)` hashes `[project_id, row]` with no extra item when `n` is 0, so the first occurrence matches the old hash. Duplicates get n=1, 2 and so on. A file imported once under the old code and again now creates its second copy once (expected).
- Two runs taking over one stale claim at once: the `UPDATE ... WHERE state='pending' AND claimed_at < ?` is atomic in SQLite, so one wins (but see finding 2 for what happens after).
- `calendar_feed._is_member`: path comes from the environment, the SQL is parameterised, the URI is read-only with `timeout=5`, and the connection is closed. No injection.
- Backup status and start routes (`service/circleai/api.py:211-234`): both need the owner role (and the admin list when set). `start_drill` checks and inserts under one lock, so two requests cannot start two drills in one process.
- `labelChange.ts`: pure and correct; hides the line only when loading or none of the labels are found.
- `WorkComment` permission flags: the menu shows only when `can_edit` or `can_delete`; each item is gated by its own flag. Two deletes at once use separate timers and versions, so they do not interfere.

## Top 10

1. csv_import creates tasks before recording them (finding 1)
2. csv_import claim update and delete not tied to `import_id` (finding 2)
3. calendar feed membership check fails open and silent (finding 3)
4. Undo after the delete was already sent (finding 4)
5. Pending delete lost on reload, comment reappears on remount (finding 5)
6. Rebalance undo hides skipped and failed tasks (finding 6)
7. SearchPicker sheet on iOS: keyboard, safe area, no backdrop or scroll lock (finding 7)
8. Subtask checkbox hit area overlaps neighbours (finding 8)
9. Safari IME Enter saves half a comment (finding 9)
10. Edit leaves a stale version for a fast second edit (finding 10)
