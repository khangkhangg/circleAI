# Self-hosting CircleAI

CircleAI has two parts. The base app (called Orbit in its docs) holds chat, docs, tasks and sign-in. The CircleAI service in `service/` adds meeting notes, project memory, decisions and Ask. This file says how to run both and what is still missing.

## What CircleAI is

- CircleAI is a workspace for small teams that turns meetings into tasks, decisions and project memory.
- The base app is a Go server with a web app. It uses SQLite by default and Postgres if you set it.
- The service is plain Python 3 with no packages to install. It has its own SQLite file.
- The service reads the base app's SQLite file to find people and projects. It never writes to it.
- The code is under the Apache 2.0 licence.

## Quickstart for the base app

You need a Linux server, a DNS name that points to it, Docker Compose, and ports 80 and 443 open. The commands below come from `base/docs/self-hosting.md` and `base/deploy/compose.yaml`.

```sh
git clone https://github.com/khangkhangg/circleAI.git
cd circleAI/base
cp deploy/.env.example deploy/.env
```

Edit `deploy/.env`. Set `ORBIT_DOMAIN` to your domain without `https://`. Set `ORBIT_APP_KEY` to the output of `openssl rand -base64 32` and keep a copy off the server.

```sh
docker compose --env-file deploy/.env -f deploy/compose.yaml pull
docker compose --env-file deploy/.env -f deploy/compose.yaml up -d --no-build
docker compose --env-file deploy/.env -f deploy/compose.yaml logs orbit
```

The log prints a one-time setup URL. Open it and create the root account. Then check `https://<your domain>/health/ready`.

Without `ORBIT_IMAGE` set, use `up -d --build` and Compose builds from source, which is slow. The clone URL above is this project. The base app comes from the upstream Orbit project (`coollabsio/orbit`), and the image name in the table below is the upstream image. CircleAI has no image of its own yet.

## Running the CircleAI service

The service is one Python 3 process with no packages to install. `service/circleai/api.py` ends with a main block that starts it, so you run it as a module from the `service` folder. Settings come from the variables in `service/.env.example`.

```sh
cd service
CIRCLEAI_DB=/path/to/circleai-data/circleai.sqlite \
CIRCLEAI_ORBIT_URL=http://127.0.0.1:8080 \
CIRCLEAI_ORBIT_DB=/path/to/orbit-data/orbit.sqlite \
CIRCLEAI_PORT=8787 \
python3 -m circleai.api
```

What the code does, read from `api.py`:
- It listens on `CIRCLEAI_PORT`, default 8787.
- It creates the database file at `CIRCLEAI_DB` if it is missing, and applies the migrations (see Update).
- It keeps files in `CIRCLEAI_FILES`, or in the database path plus `.files` when that is not set.
- It starts an hourly job that deletes audio past its saved period.

What we only saw in our own Pi update script, not in any repo doc:
- The base app runs as a plain binary on the same machine, and the service runs next to it as `python3 -m circleai.api`.
- An nginx in front sends `/ai/` to the service on `127.0.0.1:8787` and everything else to the base app. `/ai/health` answers 200 when the service is up.
- Both databases and the nginx config live in one data folder in the home directory, outside the git clone.
- The script stops both processes, copies the database files, runs `git reset --hard` to `origin/main`, and starts them again.

The nginx file is not in the repo, so the proxy route is not documented here beyond the line above.

## Environment variables

### Base app

The base app reads only `ORBIT_*` variables and refuses to start on an unknown one. The full list, with defaults, is in `base/docs/self-hosting.md` and `base/docs/operations.md`. The ones you must know are below.

| Variable | Default | What it does |
|---|---|---|
| `ORBIT_DOMAIN` | none, required | Your domain. Caddy and `ORBIT_PUBLIC_ORIGIN` use it. |
| `ORBIT_APP_KEY` | none, required | Encrypts saved secrets. Without it saved secrets cannot be read. |
| `ORBIT_IMAGE` | builds from source | Image to run, such as `ghcr.io/coollabsio/orbit:latest`. |
| `ORBIT_PORT` | `8080` | HTTP port inside the network. |
| `ORBIT_DATABASE_PATH` | `/var/lib/orbit/orbit.sqlite` | SQLite file. |
| `ORBIT_DATABASE_URL` | not set | Use Postgres instead of SQLite. |
| `ORBIT_ATTACHMENTS_PATH` | `/var/lib/orbit/attachments` | Where attachments are stored. |
| `ORBIT_BACKUPS_PATH` | `/var/backups/orbit` | Where backups are written. |
| `ORBIT_TRUSTED_PROXIES` | `127.0.0.1/32,172.30.0.2/32` | Proxies allowed to set forwarded headers. |
| `ORBIT_SMTP_HOST`, `ORBIT_SMTP_PORT`, `ORBIT_SMTP_USERNAME`, `ORBIT_SMTP_PASSWORD`, `ORBIT_SMTP_FROM` | not set | Outgoing mail. |
| `ORBIT_OPEN_REGISTRATION` | not set | Lets people sign up without an invitation. |
| `ORBIT_S3_*` | not set | S3 storage for files and backups. |

### CircleAI service

These are all the variables read in `service/circleai`.

| Variable | Default | What it does |
|---|---|---|
| `CIRCLEAI_PORT` | `8787` | Port the service listens on. |
| `CIRCLEAI_DB` | `circleai.sqlite` | The service database file. |
| `CIRCLEAI_FILES` | `<CIRCLEAI_DB>.files` | Folder for audio and proof clips. |
| `CIRCLEAI_ORBIT_URL` | `http://127.0.0.1:8080` | Address of the base app. |
| `CIRCLEAI_ORBIT_DB` | not set | Path of the base app's SQLite file, read only. Guest links need it. |
| `CIRCLEAI_MODEL_URLS` | empty | Comma list of model addresses that admins who are not the server owner may pick. |
| `CIRCLEAI_PUBLIC_URL` | empty | Address put in emails when no notice address is saved. Guest link emails use only this. |
| `RESEND_API_KEY` | not set | Resend key for email. Used only while no key is saved in Settings. |
| `RESEND_FROM` | not set | Sender address for Resend. |

`CIRCLEAI_FILES` defaults to the database path plus `.files`. It holds audio and proof clips. A copy of this table with placeholders is in `service/.env.example`.

## Add an AI model or key

Open Settings, then "AI models". Only the server owner or an admin can do this. The page has one part for the model and one for speech.

1. Pick a provider: none, a local one, or a cloud one (OpenAI, DeepSeek, Gemini, Groq or OpenRouter).
2. For a local model, type an address such as `http://127.0.0.1:11434/v1`. Only the server owner can type an address. Other admins pick from `CIRCLEAI_MODEL_URLS`.
3. Name the model. For a cloud provider, paste the API key.

The key is stored in the service database as plain text, so protect that file. The API never sends a key back. A bundled speech or language model is not included.

## Resend email

1. Create a Resend account and a sending domain.
2. Set `RESEND_API_KEY` and `RESEND_FROM` on the service, or save the key and sender in Settings.
3. Set `CIRCLEAI_PUBLIC_URL` so links in emails point to your server.

Guest link emails stop after 20 a day. Invites and password recovery come from the base app, which needs its own mail setup. `service/README.md` says to set `ORBIT_SMTP_HOST=smtp.resend.com` and the other `ORBIT_SMTP_*` variables for that.

## Backups

The base app is covered by `base/docs/self-hosting.md`. Make backups in Admin, then Backups, or turn on automatic backups there. The `orbit-backups` volume is on the same disk, so copy it off the server or send backups to S3. Keep a copy of `ORBIT_APP_KEY`.

```sh
docker compose --env-file deploy/.env -f deploy/compose.yaml exec orbit /orbit backup list
```

### Service database and files

The service database uses SQLite in WAL mode, so a plain copy of the main file while the service runs can miss recent writes. Use one of the two ways below. Both are standard SQLite and file tools. They are not scripted in this repo.

Online, while the service runs (needs the `sqlite3` command line tool):

```sh
sqlite3 /path/to/circleai-data/circleai.sqlite ".backup '/path/to/backups/circleai.sqlite'"
cp -a /path/to/circleai-data/circleai.sqlite.files /path/to/backups/
```

Offline: stop the service, copy `circleai.sqlite`, any `circleai.sqlite-wal` and `circleai.sqlite-shm` next to it, and the files folder, then start it again.

To restore, stop the service, put the copies back in the same places and start it. The database holds saved API keys as plain text, so keep backups private. Copying audio files while the service runs can catch a half-written file.

## Update

```sh
docker compose --env-file deploy/.env -f deploy/compose.yaml pull
docker compose --env-file deploy/.env -f deploy/compose.yaml up -d --no-build
```

Make a backup and check it first. Migrations run at startup, and an older image cannot open a newer database. To stay on one version, set an exact tag in `ORBIT_IMAGE`.

### Update the service

1. Back up the service database and files folder.
2. Get the new code with `git pull` in the clone, or unpack a new release if you have one. Releases of the service are not documented yet.
3. Restart `python3 -m circleai.api`.

Migrations are applied by the code. When `connect()` in `service/circleai/db.py` opens the database, it creates a `schema_migrations` table if needed. It then runs every `service/migrations/*.sql` file in name order that is not yet listed there. Each file runs in one transaction with its own record, so a failed file is not marked as done. There is no rollback command, so the backup is your way back.

## Licence

Apache License 2.0. See `base/LICENSE` and `base/NOTICE`. The repo root has no licence file, so the root README links to the base one.

## Report bugs

Not documented yet. See the open questions below.

## Open questions

- Where to report bugs, and a security contact.
- Whether CircleAI will publish its own image. Today the only published image is the upstream Orbit one.
- Releases of the service, if any, and how to unpack one.
- A scripted backup or restore for the service, and a systemd or Compose unit for it.
- The nginx route for `/ai/` as a file in the repo. Today it exists only on our Pi.
- A licence file at the repo root, if the service has the same licence.
