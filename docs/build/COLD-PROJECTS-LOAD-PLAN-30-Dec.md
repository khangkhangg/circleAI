# Cold Projects load plan (30 Dec)

Analysis only. No product code changed. Script: `service/bench_portfolio.py` (run from `service/`: `python -I bench_portfolio.py --latency-ms 40`). It uses a fake base app like `tests/test_portfolio_order.py`, 417 projects, a file SQLite db, and a new `Base` per request as in production. No Pi access, so the Pi numbers below come from `docs/build/GAPS.md`, not from me.

## What the code does

`portfolio.portfolio()` (portfolio.py:254) calls `project_rows()` (:117). That keeps one list of rows per reader in `_ROWS` for 30 s (`ROWS_SECONDS`, :92). A miss calls `_project_rows()` (:148). Because the header counts cover every project (:204-209), it runs `look()` (:186) for all 417 projects, and `look()` needs each project's milestones (`base.work`, `base.risk`, `base.outside`). The milestones come from `base.prefetch(ids)` (:183, objectives.py:252): one base call per project, 8 at a time. The fake and the Pi base app have no bulk route (the 404 fallback in `milestones_of`, objectives.py:234). Those copies live `KEEP_SECONDS` = 600 s (objectives.py:71). Every write calls `_ROWS.clear()` (portfolio.py:287 in `keep`, :359 in `set_serves`).

## Measured numbers (wall time, 417 projects)

Base calls: the fake sleeps per call, 8 calls in parallel as in prod.

| Step | 40 ms | 150 ms | 300 ms | base calls |
|---|---|---|---|---|
| 1 cold page 1 | 2.23 s | 8.19 s | 16.28 s | 419 (417 milestones, 1 tasks, 1 statuses) |
| same page again | 0.00 | 0.00 | 0.00 | 0 |
| team filter change | 0.00 | 0.00 | 0.00 | 0 (slice of the cached rows) |
| other period (copies warm) | 0.09 | 0.11 | 0.08 | 0 |
| `rank_move` top itself | 0.02 | 0.02 | 0.02 | 0 (446 `keep()` writes) |
| list right after `rank_move` | 0.11 | 0.09 | 0.08 | 0 |
| list after 90 s idle | 0.12 | 0.25 | 0.39 | 1 (tasks query) |
| list after 700 s idle | 2.23 | 8.18 | 16.29 | 419 |
| list after 4000 s idle | 2.23 | 8.18 | 16.28 | 419 |

At about 300 ms effective per base call the cold open matches the Pi (12 to 18 s).

CPU only (latency 0): cold wall 0.25 to 0.40 s, most of it thread pool start and wait. `rank_move` plus list: 0.06 s. Top self-time: 2,981 SQLite `execute` calls 0.025 s, 417 `look()` and `links()` under 0.01 s each. The Python loops are not slow here. Even at 8x slower on the Pi that is about 2 s for a cold build and about 0.5 s for a rebuild.

## What I could not reproduce

The rebuild is cheap whenever the base copies are warm. So the Pi's filter change (5 to 8 s) and `rank-move` (24 s) can only come from a rebuild that also re-reads milestones, which happens when the last read is more than 600 s old, or from something slow I did not model: SD card commits for 446 writes, a loaded Pi (load 2.6), or per-call latency above 300 ms. Run `python -I bench_portfolio.py --latency-ms 0` on the Pi and read `base.spent` for one slow request to settle it. This is why option 2 below comes with a measure-first step.

## Top 3 costs

1. 417 milestone calls per rebuild, one per project (about 16 s at 300 ms). Paid on the first visit, after a restart, and on any visit after 600 s idle. `prefetch` portfolio.py:183, objectives.py:252.
2. Page 1 waits for the header counts, which need all 417 projects (portfolio.py:168, :204-209). Page 1 itself only needs 50 rows.
3. Every write drops `_ROWS` (portfolio.py:287, :359) and `rank_move top` does about 446 writes (:294-327), so the next list rebuilds 417 rows: 0.1 to 0.4 s here, more on the Pi, and a full 417-call rebuild if the base copies are older than 600 s.

## Options

### 1. Page 1 without milestones for the counts (your option b)

Change: when no period or health filter is active, build only the shown 50 rows first (50 milestone calls, 2 to 2.5 s at 300 ms), return them with `counts_pending: true` and the counts from what is cached (or none). A second cheap call (`/portfolio/counts`) runs the full pass and fills the header.

- Saving: cold open 16.3 s to about 2.3 s at 300 ms. Counts still arrive 16 s later.
- Risk: medium. The API shape changes, the web header must show a pending state, and the full pass and the first pass must give the same counts (race with a write in between).
- Where: `_project_rows` portfolio.py:148 (new `counts=False` switch at :168 `ids` and :204 `looked`), `project_rows` :117-146 (the `meta.update` at :140 and `_ROWS` store at :129), `portfolio` :254, `api.py:642` (new route), the Projects list store in `base/apps/web`.
- Test (`tests/test_portfolio_order.py`): `test_first_page_reads_only_shown_projects`: cold, calls `/projects/{id}/milestones` is at most 50, `counts_pending` is true; then the counts call returns the same counts as the old full build and 417 milestone calls in total.

### 2. Keep the milestone copies warm in the background (your option c, with start warm)

Change: a daemon thread started with the server, and after any write, re-reads milestones for every project of each known workspace a little before `KEEP_SECONDS` (every 540 s) and builds `_ROWS`. Nothing on the request path ever waits for 417 calls after the first start.

- Saving: removes the 16 s on every visit after the first, including after 10 min idle, and the filter change and `rank-move` stalls if those come from expiry. The first request after a restart is still cold unless the thread warms at start.
- Risk: low to medium. About 0.8 base calls per second of background load on the base app and Pi CPU. It needs a reader for each workspace (it only knows readers from requests, so keep the last reader per workspace). It must stop cleanly in tests.
- Where: new `warm()` next to `renew()` (portfolio.py:67-90, same daemon-thread pattern at :89), start from `Server` (api.py:1053), remember readers in `project_rows` (:121). `KEEP_SECONDS` stays at objectives.py:71.
- Test: `test_warm_thread_refreshes_before_expiry`: patch `time.monotonic`, run `warm()` once, move the clock 650 s, assert a list makes 0 milestone calls and the warm made 417.

### 3. Patch the cached rows in place after `rank_move` (your option a), only if the Pi profile shows the rebuild

Change: `rank_move` updates the `rank` and order of the affected rows in `_ROWS` entries instead of `_ROWS.clear()`. Only that one write skips the drop.

- Saving: at most 0.1 to 0.4 s here (the rebuild with warm copies), maybe 1 to 2 s on the Pi. It does nothing for a 417-call rebuild.
- Risk: medium. The row `rank` (:234) and the sort at :34-38 must match what a cold build gives, or lists show the wrong order after a move. Keep a test that compares to a cold build.
- Where: `rank_move` portfolio.py:294-327 (calls `keep` :286 which clears at :287; add a `drop=False` argument), `_ROWS` entries at :129.
- Test: `test_rank_move_keeps_cached_rows_and_order`: warm, `rank_move`, assert 0 base calls and rows equal to a cold build after `_ROWS.clear()`.

Not recommended now: option d (counts per workspace, separate from rows). Counts are computed after the team, lead and objective filters (portfolio.py:138-141, :206-209), so one cache per workspace does not match filtered counts, and it does not remove the 417 calls.

## Recommendation

Do option 2 first (smallest code, biggest saving for repeat visits, no API change), plus a warm at start so a restart is not cold. Then option 1 for the first visit after a restart. Skip option 3 until the Pi shows the rebuild, not the base calls, is the slow part. A bulk milestones route in the base app (417 calls down to 5) beats all three, but it is outside this repo.
