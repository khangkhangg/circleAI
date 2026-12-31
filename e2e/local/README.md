# Local QA copy of the Pi stack

Runs Orbit, the python AI service and an nginx stand-in on this Windows PC, so Neo and Playwright can test when the Pi is busy.
URL: http://127.0.0.1:5291 (the Pi is 5281 behind the SSH tunnel on 5275). Everything lives under `QA_HOME`
(default `...\scratchpad\qa-local`: Go toolchain, binaries, databases, logs, `credentials.txt`).

Three commands, from the repo root, in Git Bash:

1. `bash e2e/local/start.sh` builds on the first run (about 5 min), starts the stack, seeds fresh data on the first run (about 4 min), and checks health. Run it again any time, it skips what is already up.
2. `bash e2e/local/run-local.sh 1-signin` runs a Playwright spec against the local stack. `ONLY=<case> bash e2e/local/run-local.sh zz-sweep-routes` for the specs that read ONLY. `run-local.sh role admin <spec>` signs in as another role.
3. `bash e2e/local/stop.sh` stops only the processes on 5280, 8788 and 5291 (data stays). `bash e2e/local/reset.sh` also deletes the data, so the next start seeds again.

Logins: `credentials.txt` in `QA_HOME` (JSON, owner plus admin, member1, member2, guest). It is never printed by the scripts.

Files: `env.sh` (ports, paths), `winpatch.py` (go build overlay), `proxy.py` (nginx rules), `bootstrap.py` (accounts), `seed.sh` + `seed_sims.py` (data, built on `e2e/seed.py` and `e2e/sim/*.json`).

The Go build needs no C compiler (CGO off). Orbit calls unix `flock` in two files, so `winpatch.py` writes Windows copies in `QA_HOME/overlay` and `go build -overlay` uses them. The repo is not changed. The cost: no single-instance database lock on Windows, so never start two Orbits on the same database.
Logs: `QA_HOME/logs/{orbit,service,proxy,seed}.log`. Port busy: something else uses 5280, 8788 or 5291, change them in `env.sh`.
