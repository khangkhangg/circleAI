# Review BQ, 30 Dec (ab397511..6abc02a9, base + service)

Most severe first. CONFIRMED means I traced the code path. PLAUSIBLE means I did not run it.

No privacy leak found. `leads`, the lead filter and Insights `whole=True` all work on rows and objectives that are already reader-scoped (`base.projects` is read as the reader, objectives pass `sees()`), and the `_ROWS` key holds workspace, user and role.

## 1. CONFIRMED: "No objective" filter returns an empty list
- `base/apps/web/src/features/circleai/planning/ProjectsPage.tsx:77` sends `objective=none` to the server. `filters.ts:3` defines `NO_OBJECTIVE = 'none'`.
- `service/circleai/portfolio.py` `matches()` (~line 30-35) tests `served & objective`. No project serves an objective called "none", so every row is dropped.
- Scenario: pick "No objective" in the Objectives menu. The server returns 0 projects and counts of 0, while the client expects the projects with no objective.
- Fix: in `matches`, treat the id `none` as "row has no visible objective": `if "none" in objective and not served: pass`. Match the client `serves()` rule, which also excludes `hidden_objective`.

## 2. CONFIRMED: Show more shows duplicate rows after a rank move or any refetch
- `ProjectsPage.tsx:101-103` and `:201`. `more.rows` stays while `listKey` is unchanged, and `data` is `found.data.projects + extra` with no de-duplication.
- Scenario: load page 2 (51 rows or more). Use "Move to top" on a project that is on page 2. The save refetches page 1, which now holds that project, but `more.rows` still holds the old page 2 with it too. The row shows twice and React warns about a duplicate `key`.
- A move "up" or "down" across the page 1/2 border does the same, because ranks are offsets.
- Fix: reset `more` when the save mutation succeeds (`setMore({key:'',rows:[],next:null})`), or de-duplicate by id at line 201.

## 3. CONFIRMED: LeadStack never watches its width when leads arrive late
- `LeadStack.tsx:40-46`. The effect has `[]` deps and reads `root.current?.parentElement`. While `leads` is empty the component returns `null` (line 47), so `root.current` is null and the effect exits without an observer. It never runs again.
- Scenario: cold load, `data.leads` is empty at first mount, then arrives. `wide` stays false for the whole visit, so the stack shows 3 avatars on a wide screen instead of 5.
- Fix: add `leads.length > 0` to the deps (and `phone`, since the ref moves between the two branches).

## 4. PLAUSIBLE: Query values are not URL-encoded
- `ProjectsPage.tsx:77` builds `&team=${team}&lead=${...}&objective=${...}` from the address bar (`splitIds(params.get('lead'))`).
- Scenario: open `/projects?lead=x%26archived%3D1`. The decoded text goes into the request as `lead=x&archived=1`, so the request gains a parameter the user did not pick. Only the user's own request is affected and the server only compares the ids to sets, so there is no SQL path. It can still skew the `listKey` and cache.
- Fix: wrap each value in `encodeURIComponent`.

## 5. PLAUSIBLE: `_ROWS` eviction can raise `StopIteration`
- `service/circleai/portfolio.py:126-127`: `if len(_ROWS) >= 64: _ROWS.pop(next(iter(_ROWS)))`.
- Scenario: the HTTP server is threaded. Thread A sees 64 entries, thread B runs `_ROWS.clear()` (api.py:85 or portfolio.py:286/358), then A calls `next(iter({}))`. A request fails with a 500.
- Fix: `_ROWS.pop(next(iter(_ROWS), None), None)`.

## 6. PLAUSIBLE: Other users and other processes see stale rows, and page offsets shift
- `portfolio.py:122-128`, `api.py:85`. Only writes handled by this process clear `_ROWS`. Writes by other processes, mail ingestion, imports or background threads are seen after up to 30 s.
- Scenario: admin A runs "Move to top". Member B loads page 1 (cached) and then page 2 from a fresh build, or the reverse. Pages are offset slices of two different rank orders, so one project is missing and one is repeated.
- Fix: put a per-workspace write counter in the cache key (bump it on every write, also from the other paths), or drop the TTL to 5 s if there is more than one process.

## 7. PLAUSIBLE: Tab in the last table cell makes a ragged row when row 0 has merged cells
- `base/apps/web/src/features/docs/editor/PageEditor.tsx:~557`. The new row copies `block.content.rows[0].cells.length` cells.
- Scenario: row 0 has a cell with `colSpan` 2, so the table has more columns than `rows[0].cells.length`. The new row is too short.
- Fix: use the real column count, `cell.parentElement.children.length`, or `max(rows.map(r => r.cells.length))`.

## 8. PLAUSIBLE: Page picker items with the same title may share a React key
- `features/docs/editor/mentionItems.tsx` `pageLinkItems`. The items have `title` and `subtext`, but no unique id. Two pages named "Untitled" or "Notes" in different parents have the same title. If BlockNote keys menu rows by `title`, the keys collide and one row can render twice or the wrong one can be picked.
- Fix: check how BlockNote keys items. If it uses `title`, add the id to the key or append the parent path to the title.

## Checked, no bug found
- Cursor slices in `_project_rows` and `project_rows` (`next_cursor` uses `cursor + MAX < len`). Last page has `next_cursor=None`.
- Ordering `(rank is None, rank or 0, created_at, id)` is total and stable. `rank_move` direction `top` renumbers 1..N and role-checks (owner or admin) before it reads the direction.
- Filter values go through `ids_of` into Python sets only. No SQL and no base query text.
- Timers in `SlowHint` are cleared. The ResizeObserver in `ProjectsPage` disconnects on cleanup. `SearchPane` and `TaskRow` have no loop or key problem.
- `lastEdited.ts` and `lib/format.ts` locale: `undefined` falls back to the browser, `vi-VN` is valid.
