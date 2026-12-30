# Self-host docs, batch CP (30 Dec)

Docs only. No code, Caddyfile or Pi was touched. No commit.

## What changed

`docs/SELF-HOST-DRAFT.md`
- New section "Run the AI service": Python 3.9 or newer, entry point `python -m circleai.api` from `service/`, port 8787, migrations run at start with no rollback, `/ai/health` check. It shows Caddy and nginx snippets as text for the owner to apply.
- New section "Settings for the AI service": one table with name, default, what it does and secret yes or no, for every `CIRCLEAI_*` name the service reads, plus `RESEND_API_KEY` and `RESEND_FROM`. `CIRCLEAI_ALTCHA_KEY` is marked secret, with `openssl rand -hex 32` to make one. `CIRCLEAI_TZ` has the `Asia/Ho_Chi_Minh` example.
- New section "Back up": what the service backup covers and does not, the retention rule (14 days, 8 weeks), the `backup`, `list`, `restore` and `drill` commands, and the admin routes. Read from `service/circleai/backup.py` and `api.py`.
- The Known gaps line about the undocumented ALTCHA key now points to the table.

`docs/SELF-HOSTING.md`
- Clone URL is now `https://github.com/khangkhangg/circleAI.git`, then `cd circleAI/base`.
- The line that said the clone URL was upstream, and the open question about the repo name, were reworded. Upstream credit stays (`coollabsio/orbit` and the upstream image name).

`docs/build/GAPS.md`: appended `## Builder batch CP (30 Dec)`.

## Things to know

- `CIRCLEAI_WARM` does not exist in the code, so it is not in the table. The draft says so.
- `CIRCLEAI_SCALE` and `CIRCLEAI_SCALE_DELAY` are read only by tests, so they are one line of text and not table rows.
- `CIRCLEAI_ORBIT_DB` also feeds the calendar feed, not only guest links.
- I left `base/` alone. Its docs (`base/docs/self-hosting.md`, `base/README.md`, `base/deploy/README.md`) are the upstream copy and still say `coollabsio/orbit`.
- The 100m upload size in the nginx snippet is a guess. The Python version floor (3.9) comes from `zoneinfo`. `service/README.md` names the version the Pi ran.
- The table says who may use the backup routes by pointing at `backups_route` in `api.py`, because I did not want to guess the rule.

## Needs owner action

1. Choose a LICENSE for the repo root. Today only `base/LICENSE` exists and the service has no licence.
2. Add a Dockerfile (and a compose service or systemd unit) for the Python service. There is none.
3. Apply the `/ai/` route in the real Caddyfile or nginx config. The repo still has none.
4. Decide where bugs and security reports go, and whether CircleAI publishes its own image.
5. Decide if the `base/` docs should say `khangkhangg/circleAI` or stay as upstream.
6. Run the drill and a restore on a copy once, then change DRAFT markers to done.
