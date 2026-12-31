# Local QA environment (31 Dec 2026)

A copy of the Pi stack runs on this Windows PC at http://127.0.0.1:5291, so Neo and Playwright can test while the Pi is busy. Scripts are in `e2e/local/` (see its README for the three commands). Data, binaries, Go toolchain and logs are in `C:\Users\khang\AppData\Local\Temp\claude\s\183414328916\scratchpad\qa-local`. Logins are in `credentials.txt` there (owner, admin, member1, member2, guest). Nothing was copied from the Pi: the database is new.

## What runs

| Part | Pi | Local |
| --- | --- | --- |
| Orbit v0.6.0 | arm64 release build, 127.0.0.1:5280 | windows/amd64 built from source (Go 1.27.5, CGO off, `-tags webdist`), 127.0.0.1:5280 |
| AI service | `python3 -m circleai.api`, port 8787 | `python -m circleai.api`, port 8788, same code from `service/` |
| Front door | nginx on 5281 | `e2e/local/proxy.py` on 5291 |
| Orbit flags | `--database --attachments --backups serve --listen --origin`, `ORBIT_ENV=development`, rate limit left at default | same flags, origin is `http://127.0.0.1:5291`, rate limit at default (600 a minute) |
| Service env | `CIRCLEAI_DB`, `_ORBIT_URL`, `_ORBIT_DB`, `_PORT`, `_PUBLIC_URL` | same names, plus `CIRCLEAI_TZ=Asia/Ho_Chi_Minh` and `CIRCLEAI_MODEL_URLS=http://127.0.0.1:11434/v1` (the local Whisper server is allowed as an address, nothing is saved) |
| Voice setting | Not set yet | Not set yet |

The proxy copies the nginx rules read from the Pi: `/ai/` to the service, everything else to Orbit, 10 MB body limit, 300 s read timeout, Host and X-Forwarded-For passed on, websocket upgrade tunnelled.

## Data

Workspace "Harbor & Finch" with 5 accounts (one per role, two members). Seeded with the existing formats: `e2e/seed.py` (Meridian project, 79 tasks, 10 docs) and `e2e/sim/*.json` through `seed_sims.py` (same API calls as the sim specs). Result: 36 projects, 838 tasks, 58 objectives, 116 key results, 102 notes with sample transcripts and docs from each scenario. Seeding takes about 4 minutes because the default rate limit allows 600 requests a minute.

## Measured, local against Pi (10 requests each, average)

| Item | Pi | Local |
| --- | --- | --- |
| Web bundle | `index-DahKB35H.js`, 1,489,439 bytes | `index-Byimnfq-.js`, 1,489,439 bytes |
| `/ai/health` | `{"ok": true}` | `{"ok": true}` |
| `/` | 5 ms | 21 ms |
| `/login` | 5 ms | 15 ms |
| bundle file | 5 ms | 24 ms |
| `/api/v1/setup/status` | 5 ms | 16 ms |
| `/ai/health` | 5 ms | 20 ms |
| Orbit memory | 97 MB | 107 MB |
| Python service memory | 197 MB | 43 MB (smaller data) |
| Proxy memory | nginx about 5 MB | 22 MB |
| Machine memory | 3.8 GB total, 1.5 GB used | 16 GB total, 5.3 GB free |
| Database size | orbit 36.8 MB, circleai 4.5 MB | orbit and circleai 22 MB together |

Playwright proof: `bash e2e/local/run-local.sh 1-signin` passed (1 of 1, 3.3 s) against the local URL with the local owner login.

## Differences to keep in mind

1. Latency is 3 to 4 times higher here for static pages because a Python proxy opens a new connection for each request and does not gzip. Do not use these timings to judge speed.
2. CPU is an i5-14500HX with 20 logical cores, against 4 slow arm cores on the Pi, so timing and flake results are far kinder. Memory pressure and swap on the Pi are not reproduced.
3. The bundle name differs. The size is identical, but the build ran on the working tree, which has other uncommitted web edits, not on a clean HEAD, and the Pi build is from an earlier moment. Rebuild with `REBUILD=1 bash e2e/local/start.sh` after pulling or editing.
4. amd64 against arm64, and Windows against Linux. Orbit uses unix `flock` in two files (`platform/db/db.go`, `platform/backup/backup.go`), which Windows cannot build. `winpatch.py` swaps them for no-op copies at build time with `go build -overlay`, so the repo is untouched. Effect: no guard against two Orbits on one database. Tests of that lock, hard-link refusal and `orbit backup` locking are not valid here.
5. The proxy has no gzip, no HTTP/2 and a simple websocket tunnel. nginx behaviour such as buffering of large uploads is not reproduced.
6. Data is smaller (838 tasks and 36 projects against 6,457 tasks on the Pi), so list and board speed will look better here.
7. Windows paths: the service data path is passed as `C:/...`; `Asia/Ho_Chi_Minh` needs the `tzdata` pip package (installed).
8. The Pi starts Orbit and the service with nohup in pi-update.sh; here processes are plain background jobs and do not survive a reboot. `start.sh` brings them back.
9. Voice: no model is saved, so uploads get the sample transcript as on the Pi. The local Whisper server on 11434 is not used until someone picks it in Voice settings.

## Blocked or not done

Nothing is blocked. No C compiler is installed, which is fine because the build is CGO off. The Go toolchain (80 MB zip, Go 1.27.5 matching `base/go.mod`) was downloaded from go.dev.
