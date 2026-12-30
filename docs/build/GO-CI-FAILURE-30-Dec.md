# Go CI failure, 30 Dec (run 52772914232, commit 97fe71f)

## What the annotations say

Job `server-arm` (id 163341998990) failed at the step `go test ./server/internal/workspaces/ ...`. The only annotation is "Process completed with exit code 1" at `.github/` line 15. It has no test name, no package and no panic text. The job log needs a GitHub sign-in, so the failing test is unknown.

Jobs `service` and `screens` passed. Job `web` also failed, at `bun run test && bun run lint && bun run build`. Its annotations include one lint error: `ProjectsPage.tsx:225:23 react-hooks/rules-of-hooks`, "useQueryClient is called conditionally". That is a real web problem from our changes, but it is a different job from the Go failure.

I only read the annotations of this one run. I did not read the other runs (6abc02a, 5967b51, 357b691).

## Date and year boundary check: nothing found

I read the date logic in all six packages.

- `taskfilter` tests use a fixed clock (`filterNow` is Thursday 2026-09-24 12:00 UTC, `fixture_test.go:37`) and fixed day numbers (`parse_test.go:424-447`). They do not read today's date.
- `platform/jobs` cron tests use fixed 2026 dates (`jobs_test.go:457-469`). They do not read today's date.
- `workspaces/audit_retention_test.go` uses `timestamp.Now()` but only as an offset (now minus 31 days, now minus 366 days, lines 89-173). No calendar fields, so midnight and year end do not matter.
- `workspaces_test.go:519-520` checks a cookie max-age of 90 days with a 60 second window. It reads no calendar date.
- `session` and `httpx` tests use no clock.

So there is no proposed date patch. The date theory is unlikely.

## Ranked candidate causes

All are timing flakes on a loaded ARM runner. None is proven.

1. `platform/jobs/jobs_test.go:608-614`. A 1 second context wraps `store.Claim` while another connection holds the write lock. The test expects `claim == nil` and `err == nil`. If Claim waits for the lock longer than 1 second on a slow runner, it returns a deadline error and the test fails. Fix idea: widen the context to 5 seconds only if Claim returns the error instead of nil, otherwise leave it.
2. `platform/db/pool_test.go:24-31`. The second immediate transaction must fail with a transient lock error within 5 seconds. If the SQLite busy timeout in the config is close to 5 seconds, a slow runner can push past it.
3. `platform/jobs/jobs_test.go:510-526`. A 5 second wait for critical work to start, after a worker with two slots. A starved runner can miss 5 seconds. The 100 ms sleep on line 520 is a "nothing happens" check, so it cannot fail by being slow.
4. `platform/db/db_test.go:50`. A 300 ms deadline on a second write transaction. The test wants an error, so a slow runner passes it. Low risk.
5. Not a test at all: a build or link failure in the Go step (for example, a test that reads the web build output made by an earlier step in the same job). I did not check this. The job builds `base/apps/web` before `go test`, and that build did pass.
6. `workspaces_test.go:519-520`. The 60 second tolerance on cookie max-age. Only fails if the runner stalls for 60 seconds. Very low.

Postgres tests only run when `ORBIT_TEST_POSTGRES_URL` is set. CI does not set it, so every test runs on SQLite only.

## What to check after the next CI run

1. Open the job log while signed in and search for `--- FAIL` and `FAIL\t`. The first name settles which candidate it is.
2. If the same job passes on a rerun with no change, it is a timing flake: apply the fix for the matching candidate above.
3. If it fails again on the same test, run that one package with `-count=5 -race` on the Pi.
4. Fix the web lint error at `ProjectsPage.tsx:225` so the `web` job goes green. It hides nothing about Go, but it keeps CI red.
5. Add `-v` or `-json` to the go test step so a failure leaves a test name in the log.
