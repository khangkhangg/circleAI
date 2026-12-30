# Review of the uncommitted tree against 5967b51 (30 Dec)

Method: I diffed the main checkout files against this worktree (HEAD) and read the callers. No code was run. Line numbers are in the main checkout.

## 1. milestones_of can crash the whole Projects page (CONFIRMED by trace)

service/circleai/objectives.py:239

The check `key(p) not in FETCHED or now - FETCHED[key(p)][0] >= KEEP_SECONDS` runs with no lock. Another request thread can drop that key between the `in` test and the `[...]` read. `forget()` pops keys under LOADING_LOCK, and `read()` prunes old keys the same way. The result is a KeyError. It is outside the try block, so `prefetch` fails and the page returns 500. `tasks_of` does the same check inside `with LOADING_LOCK`, so only the new function has the gap.

Failing case: user A opens Projects while user B saves a task or milestone through our routes. B's `forget()` removes A's key at the wrong moment.

Fix: `with LOADING_LOCK:` around the list comprehension, or use `hit = FETCHED.get(key(p))` once and test `hit` and `hit[0]`.

## 2. milestones_of can store an answer that is older than a write (CONFIRMED by trace, needs the write to land during the call)

service/circleai/objectives.py:250

`read()` only stores its answer if `LOADING[key]` is still its own entry, and `forget()` removes that entry. So a read that began before a write is never kept. `milestones_of` skips this check and does a plain `FETCHED.update(...)`. The batch call can take up to 20 s. If someone changes a milestone in that time, `forget()` finds nothing to drop, and the old list is then kept for 600 s (KEEP_SECONDS). That reader sees stale milestones and dates for 10 minutes. `tasks_of` has the same pattern, but it is old code.

Fix: register each key in LOADING before the call, and store only the keys that are still `mine`, as `read()` does. Or skip the store if a write counter changed during the call.

## 3. Owners and admins count proposals from other people's 1:1s and memos (PLAUSIBLE, low)

service/circleai/portfolio.py:230 and :232, service/circleai/privacy.py:157

The new SQL lets `is_admin` see every 1:1 and voice memo in `moves` and `other_waiting`, and the 1:1 count in privacy.py also gives admins the full number. But `readers.can_read` (readers.py, `one_to_one` returns `listed`) says an admin cannot read a 1:1 they are not in. The new inbox.py code follows `can_read` and stops telling admins about those proposals (D233). So the three places disagree: an admin sees "1 proposal waiting" on a project but never gets the notice and cannot open the note.

Failing case: a member records a 1:1 inside project P. It creates a date-change proposal. The admin sees "moves: 1" on P and nothing explains it.

Fix: replace `is_admin(base.reader)` with `False` in those two queries and for the privacy count use the same member rule. Decide this once, then make all three agree.

## 4. Optimistic Move shows "Moved to top" before the server answers (CONFIRMED by trace, cosmetic but misleading)

base/apps/web/src/features/circleai/planning/ProjectsPage.tsx, `move` (about line 225)

`toast.success` and the new order are shown at once. If the server refuses (403, 500), `useSave.onError` shows an error toast and `onSettled` refetches, so the list does return to the truth. But the user first sees a success toast and then an error toast. The Undo action on that success toast would also move a row that never moved.

Fix: move `toast.success` into the `onSuccess` of `save.mutate`, and keep only the list change optimistic.

## 5. Unguarded `data.counts.total` (PLAUSIBLE, low)

base/apps/web/src/features/circleai/planning/ProjectsPage.tsx, phone Filters button (about line 341)

Other lines in this file read `data.counts?.total ?? ...`, so a response or test fixture without `counts` is already expected. This one line was changed to `data.counts.total` and would throw on the phone sheet.

Fix: `data.counts?.total ?? data.total_projects ?? data.projects.length`.

## 6. A base app without /milestones/query costs one failed call on every cold load (PLAUSIBLE, low)

service/circleai/objectives.py:240-248

I found no `milestones/query` route in this repo (grep over base and service). On a base app without it, each `prefetch` of more than one project makes the failing POST first, then falls back to one read per project. `tasks_of` has the same cost. It is slower, not wrong, and failures are not hidden.

Fix: remember the 404 in a module flag for 60 s.

## Checked and found fine

- mentionItems.tsx:42: the zero-width spaces are added to `title` only, after the filter. `insertPageLink` and `insertPageMention` receive the `page` object, so the link text, the search match and the saved doc come from `page.title`. Nothing writes the padded title. Only the first row has no padding, so rows 2 to 6 differ from the real title by invisible characters in the menu.
- portfolio.py:103 `none` filter: matches rows that serve no visible objective. It uses the already filtered `serves`, so it reveals nothing new.
- portfolio.py:127 `_ROWS.pop(next(iter(_ROWS), None), None)`: correct. `_ROWS.clear()` runs on every write (api.py:85, portfolio.py:286 and :358), so no stale rank after Move.
- portfolio.py:269: `ids := ...` in the comprehension binds in the function scope after its other uses. It leaks only visible project ids now.
- portfolio.py:373 `channel_projects(base)`: callers in api.py and service/tests/test_portfolio.py are already updated. Private projects are filtered out.
- objectives.py:239 cache key matches the key `read()` uses (`workspace, user, {base}/projects/{p}/milestones`), so one user's copy is not shared with another.
- objectives.py `measure`: `project_id` and `milestone_id` are blanked for a private project.
- inbox.py:391: the recorder and second person stay told. Unknown roles default to member, which is the stricter choice.
- LeadStack.tsx deps `[phone, leads.length > 0]`: the ref exists only when the stack renders, so the observer re-attaches correctly and does not loop. `phone` is declared before the effect.
- PageEditor.tsx Tab: the new row width is the largest sum of colSpan over the DOM rows. A rowspan cannot reach below the last row, so the width is right. The `closest('table')` is never null because `cell` was found first.
- ProjectsPage.tsx: the query key in `setQueryData` equals the `usePlanning` key (`portfolioPath`). Dedupe by id is right. `setMore` reset after save drops loaded pages, by design.
- Memory: `_ROWS` is capped at 64. FETCHED is pruned past 300 entries when `read()` runs. `milestones_of` adds one entry per project per user and relies on that prune, so it adds no new growth path.
