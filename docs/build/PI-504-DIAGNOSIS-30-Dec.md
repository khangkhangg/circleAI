# Pi 504 and "CircleAI is unavailable", 30 Dec 2026

Read-only check. Nothing on the Pi was changed.

## Short answer

The 504 comes from the Python service (`service/circleai/api.py`), not from a proxy. It waits 10 seconds for the base app (the Go server on port 8080). If the base app is slower than that, the service answers 504 "The base app took too long to answer". The Pi is under heavy load (below), so slow base calls are likely. The workload page makes many base calls per request, so it hits the 10 second limit first.

The full "CircleAI is unavailable" page and the "Reconnecting..." pill both mean the browser could not reach the base app for a while. They are the same cause, a stalled Pi, seen at two lengths.

## What triggers each message

- "Reconnecting..." pill: the browser lost the base app (events socket, chat socket, or the 3 core queries setup, current user, workspaces) for more than 2 seconds. File: `base/apps/web/src/lib/connection.ts` (`showAfterMs` 2000).
- Full "CircleAI is unavailable" page from `ConnectionScreen`: the loss lasted more than 60 seconds (`failAfterMs` 60000). The core queries retry with backoff and give up after about a minute (`app/shell/ConnectionBanner.tsx`).
- Same page from `AuthGate` ("could not verify this session") or `WorkspaceProvider` ("workspaces could not be loaded"): one of the 3 core queries failed on first load.
- None of these involve `/ai/...`. The Python service is not in the core queries. So the page means the Go base app itself stalled or was unreachable, not only the AI service.

## Timeouts found

| Place | Setting | Value |
|---|---|---|
| `service/circleai/api.py:36` | `ORBIT_TIMEOUT` (GET to base app) | 10 s, then 504 |
| `service/circleai/api.py:37` | `ORBIT_WRITE_TIMEOUT` | 25 s |
| `service/circleai/api.py:58` | client socket timeout | 60 s |
| `service/circleai/api.py:1042` | `request_queue_size` | 128, threaded server |
| `deploy/Caddyfile` | no `read_timeout`, no `response_header_timeout` | Caddy default: waits without limit |
| `deploy/compose.yaml:52` | healthcheck timeout | 3 s, interval 10 s, 3 retries |
| `base/server/internal/app/app.go:44` | `ReadHeaderTimeout` | 30 s |
| `base/server/internal/httpx/limits.go:39` | `RequestTimeout` | 60 s |

There is no nginx in the repo. The repo proxy is Caddy, and it has no timeout, so Caddy does not produce the 504. The Pi may run a different proxy or the tunnel in front, which I did not inspect.

The healthcheck is a second risk. If the base app takes over 3 seconds on `/health` 3 times in a row (30 s), Docker marks it unhealthy. This only matters if the Pi runs the compose file.

## Measurements (8 requests, 1 per second, GET only, over the tunnel)

| Route | Status | Time |
|---|---|---|
| `/` | 200 | 0.25 s |
| `/ai/health` | 200 | 0.23 to 0.34 s |
| `/api/v1/setup`, `/api/v1/me` | 404 | 0.23 to 0.37 s |
| `/ai/public/intake/ticket/nosuchtoken` | 404 | 0.27 s |

All fast right now, with about 0.23 s of that being the tunnel round trip. So the stall is not constant. It happens in bursts, for example a page load that fires many calls at once. I did not call `/workload` because it needs a login.

## Pi state (ssh, no sudo)

- Uptime 8 days. Load average 3.85, 4.82, 4.94. A Pi 4 has 4 cores (not checked), so load near 5 means the CPU is full.
- Memory 3791 MB total, 1801 MB used, 1989 MB available. Swap 851 MB used of 2047 MB. Swap use on an SD card is slow.
- Disk `/` 81% used, 11 GB free. Fine.
- `systemctl is-active orbit circleai-ai nginx caddy` gave inactive, inactive, failed, inactive. So no systemd unit with those names runs the apps. `nginx` is in a failed state, which may be harmless if nginx is not used. I could not see how the apps are started.
- `journalctl` printed no entries for the 2 unit names (no such units, or no rights). No logs were available to confirm a 504 time.

## Cause

Most likely: the Pi runs near full CPU (load about 5 on 4 cores) with swap in use. Under a burst such as loading `/projects`, the base app answers some calls slower than 10 seconds. The Python service turns that into a 504 on `/workload`, which calls the base app many times. When the base app stalls for more than 60 seconds (for example while a build, test run or backup is also running), the browser shows the Reconnecting pill and then the full unavailable page.

What I could not prove: which process takes the CPU, and the exact time of the 504. The journal was empty and I ran no `ps` or `top`, as instructed.

## Proposed fix

1. `service/circleai/api.py:36`: raise `ORBIT_TIMEOUT` from 10 to 30 for the Pi, or read it from an env var, so a slow burst finishes instead of failing. The 60 s client socket timeout at line 58 stays above it.
2. `service/circleai/workload.py` (`team`, `objectives_matrix`): cache the base calls for a few seconds per workspace (the `_cached` helper at line 266 already exists, check it covers these) so one page load does not repeat the same base reads.
3. Run the load-heavy jobs (Playwright, builds, backups) away from the time testers use the Pi, because load near 5 is the root pressure.
4. `deploy/compose.yaml:52`: raise the healthcheck timeout from 3 s to 10 s so a slow answer does not mark the base app unhealthy.
5. Add swap pressure relief: check which process uses memory with `ps` next time, since 851 MB of swap is in use.

## Next check (needs permission)

Run `ps aux --sort=-%cpu | head` on the Pi during a slow moment, and read the base app and Python service logs from wherever they are started. That would confirm which process saturates the CPU.
