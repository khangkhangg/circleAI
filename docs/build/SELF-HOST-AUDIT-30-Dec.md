# Self-host audit, 30 Dec

Scope: read-only. Nothing was run. Repo state: worktree of `main` at 5967b51a.
Target: https://github.com/khangkhangg/circleAI, hosted with open sign-up and open source for self-hosting.

## 1. What a stranger needs

### Steps as the docs say them
Source: `docs/SELF-HOSTING.md`, `base/deploy/README.md`, `base/docs/operations.md`, `service/README.md`.

1. Get a Linux server, a DNS name pointing to it, ports 80 and 443 open, Docker Compose.
2. `git clone https://github.com/coollabsio/orbit.git` then `cd orbit` (the doc names the upstream Orbit repo, not circleAI).
3. `cp deploy/.env.example deploy/.env`, set `ORBIT_DOMAIN` and `ORBIT_APP_KEY` (`openssl rand -base64 32`).
4. `docker compose --env-file deploy/.env -f deploy/compose.yaml up -d --build`.
5. Read the one-time setup URL from `docker compose ... logs orbit`, create the root account, check `/health/ready`.
6. For the AI service: `cd service`, set `CIRCLEAI_DB`, `CIRCLEAI_ORBIT_URL`, `CIRCLEAI_ORBIT_DB`, `CIRCLEAI_PORT`, run `python3 -m circleai.api`.
7. Put a proxy in front that sends `/ai/` to `127.0.0.1:8787` and the rest to the base app.

### Steps as the code needs them
- The base app (`base/`) is a Go server with the web bundle embedded in the binary (`base/Dockerfile`, `base/docs/operations.md` "Single executable"). No Node is needed at runtime. `./orbit server` is the entry. Good.
- The service (`service/circleai/api.py:1083`) starts an HTTP server, runs `service/migrations/*.sql` in name order at start (`db.py:4-19`, table `schema_migrations`). No pip packages. Python 3 only.
- The web bundle calls `/ai/...` on its own origin (`base/apps/web/src/features/circleai/...`, `guest/GuestPage.tsx:79`). So without a proxy route for `/ai/`, every CircleAI screen (notes, Ask, intake, guest links) fails. The shipped `base/deploy/Caddyfile` has only `reverse_proxy orbit:8080`. It has no `/ai/` route.
- No Dockerfile, compose service or systemd unit exists for the Python service. The README says the nginx file and the update script live only on the owner's Pi.
- The service reads the base SQLite file directly (`CIRCLEAI_ORBIT_DB`). That works only on one machine with SQLite. With `ORBIT_DATABASE_URL` (Postgres) the service has no way to read people and projects. Not documented.
- In the official compose file the base data sits in a named volume with a read-only root filesystem and UID 65532. The service needs read access to `orbit.sqlite` in that volume. Not documented, and the service needs the same UID or a bind mount. (Unchecked, mark as risk.)

### Gaps list

| # | Gap | Where |
|---|---|---|
| 1 | Clone URL in docs is `coollabsio/orbit`, not `khangkhangg/circleAI`. A stranger gets the wrong repo (no service/). | README.md:20-27, docs/SELF-HOSTING.md |
| 2 | No root `LICENSE` file. Root README points to `base/LICENSE`, but `service/` has no licence. Open source is not clear for the Python half. | repo root |
| 3 | No `/ai/` proxy sample in repo (Caddy or nginx). The web app breaks without it. | base/deploy/Caddyfile |
| 4 | No Dockerfile, compose service or systemd unit for the Python service. | service/ |
| 5 | Service cannot read people from a Postgres base. SQLite file sharing only. | calendar_feed.py:68, shares.py:49,68 |
| 6 | 7 `CIRCLEAI_*` variables are read in code but not in the README table (see below). | service/circleai |
| 7 | No release process for the service (versions, images). `CIRCLEAI_VERSION` defaults to `dev`. | backup.py:19 |
| 8 | No hosted-multi-tenant doc: open sign-up needs `ORBIT_OPEN_REGISTRATION=true` and SMTP (operations.md:116). The service has its own Resend settings. Two mail setups, easy to confuse. | operations.md, mail.py |
| 9 | Service stores model API keys as plain text in `circleai.sqlite` (README says so). Fine for self-host, a risk for a hosted product. | providers.py, settings |
| 10 | Backup of the service is manual `sqlite3 .backup`; `CIRCLEAI_BACKUP_DIR` is undocumented, so the built-in backup in `retention.py:96` and `api.py:237` is unknown to users. | retention.py, api.py |
| 11 | Dev and test tooling is mixed in (`.ai/`, `design-debate/`, `e2e/`, `docs/build/` with 100+ owner working notes). A stranger cannot tell what is product. | repo layout |
| 12 | Upgrade of the service: "git pull, restart" only. No rollback, and no note about migration order beyond "name order". | service/README.md |

### Env vars read in code, service (`service/circleai`)

Documented means it is in the `service/README.md` or `docs/SELF-HOSTING.md` table.

| Name | File:line | Default | Required? | Secret? | Documented? |
|---|---|---|---|---|---|
| CIRCLEAI_PORT | api.py:1084 | 8787 | no | no | yes |
| CIRCLEAI_DB | api.py:1084 | circleai.sqlite (cwd) | no | no | yes |
| CIRCLEAI_FILES | api.py:1084 | `<db>.files` | no | no | yes |
| CIRCLEAI_ORBIT_URL | api.py:1083 | http://127.0.0.1:8080 | yes if base not on 8080 | no | yes |
| CIRCLEAI_ORBIT_DB | calendar_feed.py:68, shares.py:49,68 | none | yes for guest links and calendar | no (path) | yes |
| CIRCLEAI_MODEL_URLS | providers.py:85 | empty | no | no | yes |
| CIRCLEAI_PUBLIC_URL | mail.py:31 | empty | yes for email links | no | yes |
| RESEND_API_KEY | mail.py:24,38 | none | no | yes | yes |
| RESEND_FROM | mail.py:24,38 | none | no | no | yes |
| CIRCLEAI_ORBIT_TIMEOUT | api.py:36 | 20 (seconds) | no | no | NO |
| CIRCLEAI_ALTCHA_KEY | altcha.py:18,19 | none (check file) | likely for public intake forms | yes | NO |
| CIRCLEAI_BACKUP_ADMINS | api.py:233 | empty | no | no | NO |
| CIRCLEAI_BACKUP_DIR | api.py:237, retention.py:96 | off | no | no | NO |
| CIRCLEAI_DRILL_SYNC | api.py:253 | off | test only | no | NO |
| CIRCLEAI_VERSION | backup.py:19 | dev | no | no | NO |
| CIRCLEAI_TIMING | objectives.py:593 | off | no | no | NO |
| CIRCLEAI_SCALE, CIRCLEAI_SCALE_DELAY | tests/test_scale_large.py | off | tests only | no | no (fine) |

`service/.env.example` lists the documented ones only. `CIRCLEAI_ALTCHA_KEY` is the one to fix first: a missing key may leave the public intake spam check off or broken (not read in detail).

### Env vars, base (Go, `base/server`)

I grepped `os.Getenv` and `LookupEnv` only. The main config loader is not in that list, so the full set is in `base/docs/operations.md` (the audit trusts that file, not re-checked in code).

| Name | File:line | Note |
|---|---|---|
| ORBIT_DOMAIN, ORBIT_APP_KEY, ORBIT_PUBLIC_ORIGIN, ORBIT_TRUSTED_PROXIES, ORBIT_DATABASE_PATH, ORBIT_DATABASE_URL, ORBIT_ATTACHMENTS_PATH, ORBIT_BACKUPS_PATH, ORBIT_OPEN_REGISTRATION, ORBIT_SMTP_*, ORBIT_MAIL_* | operations.md:34-116, deploy/compose.yaml | documented. APP_KEY required and secret. |
| ORBIT_BACKUP_S3_* | internal/platform/objectstorage/objectstorage.go:457 | secret key inside. Documented in operations.md:490. |
| ORBIT_DEV_ORBIT_IMPORT_LOCAL | internal/app/mount_orbitimport.go:39 | dev only, must stay off in production |
| ORBIT_DEV_IMPORT_MOCK | internal/taskimport/dev.go:17 | dev only |
| ORBIT_TEST_POSTGRES_URL | internal/testdb/testdb.go:24 | tests only |
| ORBIT_APP_KEY | tools/diffharness/... | test harness only |
| RUST_LOG, NO_COLOR | observability.go:38-39 | log level. `RUST_LOG` is an odd name for a Go app. |

Dev and test variables in the base are not wrong, but `ORBIT_DEV_*` should be refused in production mode. (Not checked.)

### Ports
- 80 and 443: Caddy (public).
- 8080: base app, internal only (not published by compose).
- 8787: CircleAI service, must be reachable from the proxy only.
- 2525 and 25: optional built-in mail listener (compose comments).
- 2019: Caddy admin, localhost only, used by the health check.
- 18888, 18080, 24000+: dev ports, not for production.

### Databases and migration order
- Base: `base/apps/server/migrations/0001_platform.sql`, `0002_identity`, `0003_attachment_references`, `0004_workspaces`, `0005_workspace_integrity`. (The `ls` found 5 files here; the Go server may embed more, not checked.) Run by the binary at start. Older binary refuses a newer database.
- Service: 30 files in `service/migrations/`, from `20261213000000_skeleton.sql` to `20270104000000_moves_links.sql`. Applied in name order at start, one transaction each. No rollback.
- Order between the two: start the base first (it makes the SQLite file), then the service (it opens the base file read only).

### How the Python service finds the base
- Over HTTP: `CIRCLEAI_ORBIT_URL` (default `http://127.0.0.1:8080`), 20 second timeout.
- By file: `CIRCLEAI_ORBIT_DB`, read only, for people, projects, guest links and the calendar feed.
- Plain `ORBIT_*` is not read by the service. The task note mentioned both; only `CIRCLEAI_*` exists in `service/circleai`.

### How the web bundle is served
Embedded in the Go binary. Caddy sends everything to `orbit:8080`. `/ai/*` must be routed to the service by the proxy. That route is missing in the repo.

### First user and workspace
Production has no seeded user. Compose log prints a one-time setup URL, the first account is root, then the app asks for a first workspace and project. Documented in `docs/SELF-HOSTING.md` and `deploy/README.md`. Open sign-up needs `ORBIT_OPEN_REGISTRATION=true` plus SMTP.

### Mail
- Base app: `ORBIT_SMTP_*` (for invitations, password reset). Resend works with `ORBIT_SMTP_HOST=smtp.resend.com`, port 465, user `resend`, password = Resend key.
- Service: `RESEND_API_KEY` and `RESEND_FROM` used only until a key is saved in Settings. `mail.py:38` sets mail on only when both are present.
- With none: the base shows links to copy by hand (operations docs); the service sends nothing and shows guest links in the UI. Unchecked in running code.

### Backup and upgrade
- Base: Admin, Backups, automatic hourly or daily, S3 optional, CLI `orbit backup create` (stop the app for SQLite). Documented well.
- Service: manual `sqlite3 .backup` plus copy the `.files` folder. A built-in backup exists (`CIRCLEAI_BACKUP_DIR`, `retention.py`, `backup.py`) but is not documented.
- Upgrade: base `docker compose pull && up -d`, back up first. Service: `git pull`, restart. No pinned versions for the service.

## 2. Secrets and private data in tracked files

No real API key, token or password value was found. Hits for `AKIA...EXAMPLE` and `wJal...` are the public AWS docs examples in a test (`base/server/internal/platform/files/s3_test.go:14,19`): not a leak.

| Severity | File:line | What | Value (first 4, length) |
|---|---|---|---|
| Medium | e2e/playwright/run.sh:6 | Tailscale IP of the owner's Pi, SSH key path in the home folder, login name | IP `100.`, 12 chars; key file `usm_`, 15 chars; user `khan`, 5 chars |
| Medium | e2e/playwright/run.sh:19-25 | Path of a local test-account file, `~/circleai-data/test-account.json` (file not tracked, only the path) | path only |
| Low | docs/build/GAPS.md:4900 | Same Tailscale IP, user and the word "Pi" | `100.`, 12 chars; `khan`, 5 chars |
| Low | docs/build/GAPS.md:7453 | Same IP in a note about LAN versus Tailscale | `100.`, 12 chars |
| Low | docs/PLAN.md:65 | Owner's production host name `spo2x` mentioned as "never use" | `spo2`, 5 chars |
| Info | base/.ai/DEVELOPMENT.md:120, base/scripts/dev:17,71-109 | `tailscale serve` command in dev tools. No address. | none |
| Info | BUGS.md:3, SECURITY.md:5 | Public GitHub issue and advisory links for `khangkhangg/circleAI`. Intended. | `http`, public |
| Info | git commit email | `khangkhangg@users.noreply.github.com`. A noreply address, fine. | `khan`, 36 chars |
| Info | service tests | fake `env@x.example`, `re_env` style values. Not real. | none |

Checked and clean: no `.env` file tracked (only `base/deploy/.env.example`, `base/apps/mobile/.env.example`, `service/.env.example`), no `.pem`, `.key`, `.sqlite` tracked (`*.sqlite` is ignored). No Gmail, Outlook or similar personal email found in e2e, docs, service, deploy. e2e reads the test password from the process environment or from the Pi, never from the repo.

Not covered: git history (an older commit may hold a value), `base/apps/web` build output, and `design-debate/` screenshots (could show real names, not opened). Run `git log -p -S` on the Pi IP and a secret scanner (gitleaks) before the repo goes public.

## 3. Draft install text
See `docs/SELF-HOST-DRAFT.md`.
