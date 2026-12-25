# Scale test (GAPS-REVIEW-4 row 1)

Run it with `CIRCLEAI_SCALE=1 python -m unittest tests.test_scale_large` from `service/`. It takes about 45 s and is skipped in the normal suite.
(`tests/test_scale.py` already exists and tests a 300 task hotel project, so the big test is in `tests/test_scale_large.py`.)

Data: 1,000 projects, 100 tasks each (100,000 tasks), 200 members, 8 milestones per project, a Test matrix per project, 2,000 recordings, 300 meetings with 1,800 proposals, 1,000 quality snapshots. The fake Orbit answers on loopback with no delay, so the times below are service time plus about 1 ms per call. `CIRCLEAI_SCALE_DELAY=0.02` adds 20 ms per call (not run for this table).

## Measured (one run, Windows, Python stdlib)

Cold clears the service read cache, the workload cache and the quality count cache first. Warm repeats the same request at once.

| Request | Calls cold | Cold s | Calls warm | Warm s | Budget (calls, cold s, warm s) |
|---|---|---|---|---|---|
| GET /workload?period=week | 204 | 1.03 | 2 | 0.02 | 260, 3, 1 |
| GET /workload?period=quarter | 204 | 0.92 | 2 | 0.01 | 260, 3, 1 |
| GET /workload?period=month&team=t1 (40 members) | 204 | 0.86 | 2 | 0.02 | 260, 3, 1 |
| GET /workload/rebalance?period=sprint | 254 | 1.71 | 2 | 0.15 | 260, 3, 1 |
| Release gate, one project (GET projects/p5/release) | 26 | 0.09 | 3 | 0.04 | 40, 1, 0.5 |
| Quality for the workspace (GET portfolio?period=2026-Q4) | 3,004 | 10.7 to 14.6 | 3,004 | 11.7 to 12.1 | 3,600, 25, 25 |
| GET inbox | 3 | 0.08 | 3 | 0.08 | 4, 1, 1 |
| GET inbox?tab=applied | 903 | 0.67 | 903 | 0.69 | 1,200, 3, 3 |
| Calendar link create plus refresh (all 1,000 projects) | 4,004 | 11.2 to 15.4 | n/a | n/a | 4,800, 30, 30 |
| Calendar feed read (1.7 MB .ics) | 0 | 0.15 | 0 | 0.15 | 0, 0.5, 0.5 |
| Weekly quality summary sweep (1,000 projects) | 0 | 0.03 | n/a | n/a | 0, 3 |
| Retention sweep (2,000 recordings due) | 0 | 0.03 | n/a | n/a | 0, 5 |

The budgets are the measured figures plus 25 to 50 percent. They catch a regression, they are not the target. The first goal in the brief, "calls per request under 120", fails today for every Orbit backed request (see 1, 2, 5 below), so the asserts use today's numbers.

The two sweeps look empty because `weekly` reads only stored snapshots and `sweep` finds recordings with no ffmpeg on this machine. Retention scanned 2,000 rows in 30 ms.

## Top 5 hot spots

1. Quality for the workspace (`portfolio.py` calling `quality.counts` per project). 3,004 calls and 10.7 to 14.6 s, and a warm repeat costs the same 3,004 calls, so nothing is reused. Each of the 1,000 projects reads tasks, statuses and milestones (1,000 of each). Fix: cap it like workload (`MAX_PROJECTS` 50) and page the rest, or call `quality.counts` through its 10 s cache, or ask Orbit once for all tasks of the workspace.
2. Calendar refresh (`calendar_feed.events` calls `workload._tasks` for every project, no cap). 4,004 calls (statuses, milestones, tasks and labels, 1,000 each) and 11 to 15 s, run when the link is made and again each time it is older than 10 minutes. It also writes a 1.7 MB events copy into `calendar_tokens` and every feed read parses it (0.15 s). Fix: only projects where the person has a task, only tasks from yesterday on, read labels once.
3. Inbox applied tab. 903 calls, one Orbit task read per applied item (900 applied items), 0.6 to 0.7 s with zero delay. At 20 ms per call and 8 in parallel this is about 2.3 s. Fix: page the list at 50 items, and read tasks only for the page shown.
4. Workload cold: 204 calls for 50 projects (4 each: statuses, milestones, tasks, labels). Labels cost 50 of them and are read one project at a time (the prefetch covers the other three). Only 50 of 1,000 projects are counted (`truncated` is true), so the numbers on a 1,000 project workspace are a fifth. Fix: read the workspace labels once and prefetch project labels in the same pool, which takes it to about 154 calls; to reach 120 the statuses call must go (the same two statuses on every project, so keep them per workspace for 5 minutes).
5. Rebalance cold: 254 calls and 1.7 s. It repeats the workload read of the same 50 projects and then reads cycles (50 more, one at a time) because `sprint` was asked. Warm, it is 2 calls and 0.15 s. Fix: prefetch cycles in the same pool as the other reads.

The database was not slow in this run. One scan was: `changes` had no index on `proposal_id`, and the inbox looks up the latest change for each proposal.

## Changed

- `service/migrations/20270118000000_scale_indexes.sql` adds five indexes for reads that were full scans: `changes(proposal_id, undone_at)`, `recordings(note_id)`, `workload_notice(workspace_id, user_id, created_at)`, `quality_signoffs(project_id, undone, release_id)`, `quality_releases(project_id, at)`. Measured on 20,000 changes: 1,000 lookups took 710 ms before and 3 ms after.
- `service/tests/test_scale_indexes.py` (normal suite, 24 ms) checks with `EXPLAIN QUERY PLAN` that each of those reads uses its index.
- `service/tests/test_scale_large.py` is the scale test.
- Not touched: `workload.py`, `quality.py`, `releases.py`, `calendar_feed.py`, `portfolio.py`. SQLite pragmas are already set in `db.py` (WAL, synchronous NORMAL).

## Not measured

Real Orbit latency, more than one service process (the caches are per process), and ffmpeg cutting in the retention sweep.
