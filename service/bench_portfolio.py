"""Benchmark for portfolio.portfolio(). Not a test. Run from service/:
   python bench_portfolio.py [--latency-ms 40] [--projects 417]
Fake base app like tests/test_portfolio_order.py, each base call sleeps `latency`."""
import argparse, cProfile, os, pstats, sys, tempfile, time
from collections import Counter
from datetime import date
from unittest import mock

sys.path.insert(0, ".")
from circleai import objectives, portfolio
from circleai.db import connect
from circleai.readers import Reader

HANA = Reader("hana", "w1", "owner")
TODAY = date(2026, 12, 3)


def make_orbit(n, calls, latency):
    projects = [{"id": f"p{i}", "name": f"P{i}", "created_at": f"2026-10-{(i * 7) % 28 + 1:02d}",
                 "updated_at": f"2026-12-{(i * 11) % 28 + 1:02d}"} for i in range(1, n + 1)]
    statuses = [{"id": f"s{i}", "project_id": f"p{i}", "name": "Open", "category": "unstarted"} for i in range(1, n + 1)]

    def orbit(path, method="GET", body=None):
        route = path.split("?")[0]
        if route.endswith("/milestones/query"):
            raise OSError("no such route")
        time.sleep(latency)
        calls["/projects/{id}" + route[route.rfind("/"):] if "/projects/" in route and not route.endswith("/projects") else route] += 1
        if route.endswith("/b/statuses"):
            return {"items": statuses, "next_cursor": None}
        if route.endswith("/tasks/query"):
            ids = body["filter"]["children"][0]["value"]
            return {"items": [{"id": f"t{i}", "project_id": i, "title": "T", "status_id": "s" + i[1:]} for i in ids], "next_cursor": None}
        if route.endswith("/members"):
            return {"items": [{"user_id": "hana", "display_name": "Hana", "role": "owner"}], "next_cursor": None}
        if route.endswith("/projects"):
            return {"items": projects, "next_cursor": None}
        return {"items": [], "next_cursor": None}
    return orbit


def fresh(n, latency):
    for c in (portfolio._ROWS, portfolio._WORK, objectives.FETCHED):
        c.clear()
    calls = Counter()
    db = connect(os.path.join(tempfile.mkdtemp(), "bench.db"))  # a file, so writes cost like writes
    base = objectives.Base(db, HANA, make_orbit(n, calls, latency), "/b", ttl=60)
    base.orbit_raw = base.orbit  # prod makes a new Base for every request
    return db, base, calls


def nb(base):
    b = objectives.Base(base.db, base.reader, base.orbit_raw, "/b", ttl=60)
    b.orbit_raw = base.orbit_raw
    return b


def drain(base, **kw):
    cursor, rows, pages = 0, 0, 0
    while cursor is not None:
        p = portfolio.portfolio(base, "2026-Q4", TODAY, cursor=cursor, **kw)
        rows += len(p["projects"]); pages += 1
        cursor = p["next_cursor"] if "next_cursor" in p else None
    return rows, pages


def phase(name, fn, calls):
    before = Counter(calls); t = time.perf_counter(); out = fn(); dt = time.perf_counter() - t
    diff = Counter({k: v - before[k] for k, v in calls.items() if v - before[k]})
    print(f"{name:42s} {dt:7.2f} s  base calls {sum(diff.values()):5d}  {dict(diff)}")
    return dt


def run(n, latency, quiet=False):
    db, base, calls = fresh(n, latency)
    phase("1 cold portfolio page 1", lambda: portfolio.portfolio(nb(base), "2026-Q4", TODAY), calls)
    phase("2 same page again (cache hit)", lambda: portfolio.portfolio(nb(base), "2026-Q4", TODAY), calls)
    phase("3 page 2 (cursor 50, cache hit)", lambda: portfolio.portfolio(nb(base), "2026-Q4", TODAY, cursor=50), calls)
    phase("4 filter change: team filter", lambda: portfolio.portfolio(nb(base), "2026-Q4", TODAY, team="none-such"), calls)
    phase("5 filter change: other period 2026-Q3", lambda: portfolio.portfolio(nb(base), "2026-Q3", TODAY), calls)
    keeps = Counter(); orig = portfolio.keep
    portfolio.keep = lambda *a, **k: (keeps.update(["keep"]), orig(*a, **k))[1]
    phase("6 rank_move top (writes + drops _ROWS)", lambda: portfolio.rank_move(nb(base), "p200", "top"), calls)
    portfolio.keep = orig; print("   keep() writes in rank_move top:", keeps["keep"])
    phase("7 list right after rank_move", lambda: portfolio.portfolio(nb(base), "2026-Q4", TODAY), calls)
    phase("8 rank_move up", lambda: portfolio.rank_move(nb(base), "p100", "up"), calls)
    phase("9 list right after (base copies fresh)", lambda: portfolio.portfolio(nb(base), "2026-Q4", TODAY), calls)
    # copies older than _WORK ttl: header rows stale 60 s, milestones 600 s. Simulate the first
    # idle gaps: 30 s (shown rows older than WORK_SECONDS 10 s) and 4000 s (older than HEADER_STALE 3600 s)
    for idle in (30, 90, 700, 4000):
        t0 = time.monotonic()
        with mock.patch.object(time, "monotonic", lambda: t0 + idle):
            phase(f"10 rank_move after {idle} s idle", lambda: portfolio.rank_move(nb(base), "p300", "up"), calls)
            phase(f"11 list right after ({idle} s idle)", lambda: portfolio.portfolio(nb(base), "2026-Q4", TODAY), calls)
            time.sleep(max(1.0, latency * 30))
            phase("12 background renewals that ran after", lambda: None, calls)
    print("total base calls", sum(calls.values()))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--latency-ms", type=float, default=40)
    ap.add_argument("--projects", type=int, default=417)
    a = ap.parse_args()
    print(f"== latency {a.latency_ms} ms, {a.projects} projects")
    run(a.projects, a.latency_ms / 1000)
    print("\n== CPU profile, latency 0 (cold portfolio, then rank_move + list)")
    db, base, calls = fresh(a.projects, 0)
    pr = cProfile.Profile(); t = time.perf_counter(); pr.enable()
    portfolio.portfolio(base, "2026-Q4", TODAY)
    pr.disable(); print(f"cold wall {time.perf_counter() - t:.2f} s")
    pstats.Stats(pr).sort_stats("cumulative").print_stats(15)
    pr = cProfile.Profile(); t = time.perf_counter(); pr.enable()
    portfolio.rank_move(base, "p200", "top"); portfolio.portfolio(base, "2026-Q4", TODAY)
    pr.disable(); print(f"rank_move + list wall {time.perf_counter() - t:.2f} s")
    pstats.Stats(pr).sort_stats("tottime").print_stats(15)
