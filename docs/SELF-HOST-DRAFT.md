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

## Known gaps

- No licence file at the repo root; no Dockerfile for the service.
- `CIRCLEAI_ALTCHA_KEY` (public intake spam check) is not documented. Set a long random value (DRAFT).
- The service cannot read a Postgres base. Use SQLite for now.
