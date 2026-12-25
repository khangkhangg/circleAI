# Backup and restore drill

This covers the CircleAI service database only (`circleai.sqlite`). The base server (Orbit) keeps its own data, see "Not covered" below.

## Turn it on

Set `CIRCLEAI_BACKUP_DIR` to a folder outside the project and the database folder, then restart the service. It is off when the variable is not set.

```
CIRCLEAI_BACKUP_DIR=/var/backups/circleai python -m circleai.api
```

The hourly retention loop then writes one backup when none from the last 24 hours exists. Files go to that folder:

- `circleai-YYYYMMDD-HHMMSS.sqlite` (or `.sqlite.gz`): the copy, made with SQLite's online backup, so it is safe while the service writes.
- `circleai-YYYYMMDD-HHMMSS.json`: the manifest with the SHA-256, size, migrations applied, row count of every table, created time and service version (`CIRCLEAI_VERSION`, default `dev`).

The copy gets `PRAGMA integrity_check` before it is kept. A failed check deletes the copy and logs "Backup failed".

Retention keeps the newest backup of each of the last 14 days and 8 ISO weeks. The newest verified backup is never deleted. Files without a manifest are left alone.

## Command line

Run from the `service/` folder.

```
python -m circleai.backup backup  --db circleai.sqlite --dir DIR [--gzip] [--keep-daily 14] [--keep-weekly 8]
python -m circleai.backup list    --dir DIR
python -m circleai.backup drill   --dir DIR [--file FILE]
python -m circleai.backup restore --db TARGET --dir DIR [--file FILE] [--force]
```

`--file` defaults to the newest verified backup. Exit codes: 0 done, 1 failed (bad hash, failed integrity check, drill failed, no backup), 2 wrong arguments, 3 restore refused because the target exists and `--force` was not given.

## Restore drill

`drill` restores into a temp folder, checks the hash and integrity, compares row counts with the manifest, runs the service's own migration runner on the copy (proving it migrates forward), and runs a `SELECT` on every table. It prints PASSED or FAILED and the failing checks. Run it weekly, and after every upgrade.

## Over HTTP

Both routes need the workspace the caller belongs to, as `?workspace=ID`, and use the caller's role in it.

- `GET /ai/admin/backups?workspace=ID`: owner and admin. Returns `{"backups": [{name, size, created_at, verified}]}`. `verified` means the manifest says integrity ok and the file size still matches. The hash is only checked by restore and drill.
- `POST /ai/admin/backups/drill?workspace=ID`: owner only. Runs the drill on the newest verified backup and returns the report (`ok`, `checks`, `seconds`).

Members and guests get 403. With no `CIRCLEAI_BACKUP_DIR` the routes answer 404.

## Restore by hand

1. Stop the service.
2. `python -m circleai.backup drill --dir DIR` to prove the backup is good.
3. `python -m circleai.backup restore --db circleai.sqlite --dir DIR --force`. The old database, with its `-wal` and `-shm` files, is moved to `circleai.sqlite.pre-restore-<time>`. Nothing is written in place: the new file is built beside the target and renamed.
4. Start the service. It applies any newer migrations on start.

Without the tool: gunzip if needed, check the SHA-256 against the manifest, delete `circleai.sqlite-wal` and `-shm`, copy the file over `circleai.sqlite`.

## Not covered

- The Orbit database and attachments belong to the base server. Orbit has its own backup command, which works while the server runs:

  ```
  orbit backup create --database data/orbit.sqlite --attachments data/attachments --backups backups
  orbit backup verify <id>
  orbit backup restore <id>      # stop every Orbit server first
  ```

  The flags are `--database`, `--attachments` and `--backups`. The environment variables are `ORBIT_DATABASE_PATH` (default `data/orbit.sqlite`), `ORBIT_ATTACHMENTS_PATH` (default `data/attachments`) and `ORBIT_BACKUPS_PATH` (default `backups`, must be outside the attachments folder). On the Pi use the same flags as the running Orbit process (`ps aux | grep orbit`). Source: `base/docs/operations.md`, `base/server/cmd/orbit/clap.go`.
- Orbit backups are encrypted with `ORBIT_APP_KEY`. Keep a copy of that key outside the server and outside the backups, or they cannot be restored.
- Backups do not contain files stored in S3 when Orbit uses an S3 bucket.
- CircleAI recordings and files in `CIRCLEAI_FILES` (default `<db>.files`) are not in the SQLite backup. Copy that folder separately.
- The backup folder is on the same machine unless you point it elsewhere. Copy it off the machine (rsync, object storage) yourself.

## Who may list and drill

By default owners and admins may list backups and only owners may run the restore drill. Set `CIRCLEAI_BACKUP_ADMINS` to a comma separated list of user ids to replace that rule: only those users may list, drill and read drill status. The backups belong to the whole instance, not one workspace.

`POST /ai/admin/backups/drill` answers 202 with an id and runs in the background, one at a time (409 while one runs). Read the result at `GET /ai/admin/backups/drill/{id}`. Backup files and manifests are mode 0600 and the folder 0700 on POSIX.
