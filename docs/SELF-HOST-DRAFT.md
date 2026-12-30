# Self-host CircleAI (DRAFT)

DRAFT. Steps marked DRAFT were not run. Written for a developer who knows Docker but not this project.

CircleAI has two programs:

1. The base app (Orbit, Go). It has chat, docs, tasks and sign-in, and serves the web app.
2. The CircleAI service (Python 3, no packages). It adds notes, decisions, project memory and Ask. The web app calls it at `/ai/`.

You need: Linux server, Docker with Compose, Python 3, a domain name pointing to the server, open ports 80 and 443.

## 1. Get the code

```sh
git clone https://github.com/khangkhangg/circleAI.git
cd circleAI/base
```

## 2. Start the base app

```sh
cp deploy/.env.example deploy/.env
openssl rand -base64 32
```

Put the output in `ORBIT_APP_KEY` in `deploy/.env` and set `ORBIT_DOMAIN` (no `https://`). Keep a copy of the key outside the server. Without it, saved secrets cannot be read.

```sh
docker compose --env-file deploy/.env -f deploy/compose.yaml up -d --build
docker compose --env-file deploy/.env -f deploy/compose.yaml logs orbit
```

The log shows a one-time setup URL. Open it, create the root account, then create the first workspace and project. Check `https://<domain>/health/ready`.

Data is in the Docker volumes `orbit-data`, `orbit-attachments`, `orbit-backups`.

## 3. Start the CircleAI service (DRAFT)

The service reads the base SQLite file, so it must see the same file. DRAFT: find the volume path with `docker volume inspect orbit-data`. The base runs as UID 65532, so you may need `sudo` to read it.

```sh
cd ../service
CIRCLEAI_DB=/srv/circleai/circleai.sqlite \
CIRCLEAI_ORBIT_URL=http://127.0.0.1:8080 \
CIRCLEAI_ORBIT_DB=/var/lib/docker/volumes/<project>_orbit-data/_data/orbit.sqlite \
CIRCLEAI_PUBLIC_URL=https://<domain> \
CIRCLEAI_PORT=8787 \
python3 -m circleai.api
```

Migrations run at start. Run it with systemd so it restarts (DRAFT: no unit file exists in the repo yet).

DRAFT: the compose file does not publish port 8080, so `CIRCLEAI_ORBIT_URL` on the host will fail. Either publish `127.0.0.1:8080:8080` or run the service in a container on the `backend` network (no image exists yet).

## 4. Route `/ai/` to the service (DRAFT)

The shipped `deploy/Caddyfile` sends everything to the base. Add this above the catch-all, and make Caddy able to reach the service:

```
{$ORBIT_DOMAIN} {
	handle /ai/* {
		reverse_proxy host.docker.internal:8787
	}
	reverse_proxy orbit:8080
}
```

DRAFT: check if the service strips the `/ai` prefix. Port 8787 must not be open to the internet.

## 5. Mail (optional)

Without mail, invitation and recovery links must be shared by hand.

- Base app: set `ORBIT_SMTP_HOST`, `ORBIT_SMTP_PORT`, `ORBIT_SMTP_USERNAME`, `ORBIT_SMTP_PASSWORD`, `ORBIT_SMTP_FROM` in `deploy/.env`. For Resend use host `smtp.resend.com`, port 465, user `resend`, password = your Resend API key.
- Service: set `RESEND_API_KEY` and `RESEND_FROM` (or save them in Settings).
- For open sign-up set `ORBIT_OPEN_REGISTRATION=true` (needs SMTP).

## 6. AI models

Open Settings, "AI models". Pick OpenAI, DeepSeek, Gemini, Groq, OpenRouter, or a local model address. Keys are stored in plain text in `circleai.sqlite`, so protect backups.

## 7. Back up

- Base: Admin, Backups, or `docker compose ... run --rm orbit backup create` with the app stopped. Optional S3 with `ORBIT_BACKUP_S3_*`.
- Service: `sqlite3 circleai.sqlite ".backup '/backups/circleai.sqlite'"` and `cp -a circleai.sqlite.files /backups/`.
- Test a restore on another machine.

## 8. Upgrade

1. Back up both.
2. Base: `git pull`, then `docker compose ... up -d --build`.
3. Service: restart `python3 -m circleai.api` (migrations run at start, no rollback).
4. An older program cannot open a newer database. Do not run two versions at once.

## Run the AI service

You need Python 3.9 or newer. Nothing to install with pip. The entry point is `python -m circleai.api`, run from the `service` folder.

```sh
cd service
export CIRCLEAI_DB=/srv/circleai/circleai.sqlite
export CIRCLEAI_ORBIT_URL=http://127.0.0.1:8080
export CIRCLEAI_ORBIT_DB=/path/to/orbit-data/orbit.sqlite
export CIRCLEAI_PUBLIC_URL=https://example.com
python3 -m circleai.api
```

- It listens on port 8787 (`CIRCLEAI_PORT`).
- It creates the database if it is missing and runs every new file in `service/migrations/` at start. There is no rollback, so back up first.
- It starts an hourly job. The job deletes old audio and, if `CIRCLEAI_BACKUP_DIR` is set, writes a backup.
- Check it with `curl http://127.0.0.1:8787/ai/health`.

Route `/ai/` to it from your web server. This is a snippet for the owner to apply. It is not in the repo and nothing here edits your config.

```
# Caddy, inside the site block for example.com, above the catch-all
handle /ai/* {
    reverse_proxy 127.0.0.1:8787
}
```

```
# nginx, inside the server block for example.com
location /ai/ {
    proxy_pass http://127.0.0.1:8787;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    client_max_body_size 100m;
}
```

Keep port 8787 closed to the internet. Only the web server on the same machine should reach it. The upload size in the nginx snippet is a guess, so set it to the audio size you accept.

## Settings for the AI service

The service reads these from its process environment. It does not read `service/.env.example` itself, so export the values or pass them from your process manager. Keep secret values out of git.

| Name | Default | What it does | Secret |
|---|---|---|---|
| `CIRCLEAI_PORT` | `8787` | Port the service listens on. | no |
| `CIRCLEAI_DB` | `circleai.sqlite` in the working folder | The service database file. | no |
| `CIRCLEAI_FILES` | `<CIRCLEAI_DB>.files` | Folder for audio and proof clips. | no |
| `CIRCLEAI_ORBIT_URL` | `http://127.0.0.1:8080` | Address of the base app. | no |
| `CIRCLEAI_ORBIT_DB` | not set | Path of the base app SQLite file, opened read only. Guest links and the calendar feed need it. | no |
| `CIRCLEAI_ORBIT_TIMEOUT` | `20` | Seconds to wait for one call to the base app. After that the page answers 504. | no |
| `CIRCLEAI_PUBLIC_URL` | empty | Address used in emails and feeds when no notice address is saved. Guest link emails use only this. | no |
| `CIRCLEAI_MODEL_URLS` | empty | Comma list of model addresses that admins who are not the server owner may pick. | no |
| `CIRCLEAI_ALTCHA_KEY` | made at first use and stored in the database | Signs the spam check on the public intake form. Set one long random value so it survives a new database. Make it with `openssl rand -hex 32`. | yes |
| `CIRCLEAI_TZ` | server local zone | Time zone name for "today", check-in age and days left, for example `Asia/Ho_Chi_Minh`. A server in UTC with no value counts days in UTC. Needs the `tzdata` package on Windows. | no |
| `CIRCLEAI_BACKUP_DIR` | not set, backups off | Folder for nightly backups. Put it outside the project and the database folder. | no |
| `CIRCLEAI_BACKUP_ADMINS` | empty | Comma list of user IDs who may open the backup routes. See `backups_route` in `service/circleai/api.py` for who may use them when it is empty. | no |
| `CIRCLEAI_VERSION` | `dev` | Version text written into each backup manifest. | no |
| `CIRCLEAI_TIMING` | not set | Any value turns on one JSON timing line on stderr for each Objectives page load. For debugging. | no |
| `CIRCLEAI_DRILL_SYNC` | not set | Tests only. Runs the restore drill inside the request. Leave it unset. | no |
| `RESEND_API_KEY` | not set | Resend key for email. Used only while no key is saved in Settings. | yes |
| `RESEND_FROM` | not set | Sender address for Resend. | no |

There is no `CIRCLEAI_WARM` setting in the code, so the service does not read one. Test files also read `CIRCLEAI_SCALE` and `CIRCLEAI_SCALE_DELAY`. They have no effect on a running server.

## Back up

Backups cover the service database `circleai.sqlite`. They do not cover the audio and proof clips in the files folder, and they do not cover the base app. Copy those yourself, as in step 7.

Turn it on by setting `CIRCLEAI_BACKUP_DIR` and restarting. It is off until you do.

- The hourly job writes one backup when the newest verified one is more than 24 hours old.
- Each backup is a copy made while the service runs, checked with SQLite `integrity_check`. Next to it is a `.json` manifest with the SHA-256 hash, size, row counts and `CIRCLEAI_VERSION`.
- It keeps the newest backup of each of the last 14 days and 8 ISO weeks. The newest verified one is never deleted. Files with no manifest are left alone.
- A backup without a manifest, or one that fails the hash or size check, is listed as UNVERIFIED and is never used.
- Backups hold saved API keys as plain text. Keep the folder private and copy it off the server.

Run the tool from the `service` folder. These commands match `service/circleai/backup.py`.

```sh
python3 -m circleai.backup list    --dir /var/backups/circleai
python3 -m circleai.backup backup  --db /srv/circleai/circleai.sqlite --dir /var/backups/circleai --gzip
python3 -m circleai.backup drill   --dir /var/backups/circleai
python3 -m circleai.backup restore --db /srv/circleai/circleai.sqlite --dir /var/backups/circleai
```

- `restore` takes the newest verified backup, or one you name with `--file`. Stop the service first.
- `restore` refuses to replace an existing database unless you add `--force`. With `--force` it renames the old file and any `-wal` and `-shm` files to `.pre-restore-<time>` first.
- `drill` restores into a temporary folder and checks the hash, integrity, row counts, a newer-migration run and a read of every table. It prints PASSED or FAILED and changes nothing. Run it now and then, and after each upgrade.
- The Admin API has `GET /ai/admin/backups` for the list and `POST /ai/admin/backups/drill` to start a drill in the background.

Full notes are in `docs/build/BACKUP.md`.

## Known gaps

- No licence file at the repo root; no Dockerfile for the service.
- `CIRCLEAI_ALTCHA_KEY` is now in the table above.
- The service cannot read a Postgres base. Use SQLite for now.
