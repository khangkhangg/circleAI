"""Backup, restore and restore drill for the CircleAI database (see docs/build/BACKUP.md)."""
import argparse
import gzip
import hashlib
import json
import os
import shutil
import sqlite3
import sys
import tempfile
import threading
import time
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

from .db import connect

VERSION = os.environ.get("CIRCLEAI_VERSION", "dev")


class BackupError(Exception):
    pass


class Accepted(dict):
    """A reply for work that carries on in the background (HTTP 202)."""


DRILL_MINUTES = 15  # a running row older than this is a dead drill and no longer blocks


def _create(path, mode=0o600):
    """An empty file that only its owner can read (the mode does nothing on Windows)."""
    os.close(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, mode))
    if os.name == "posix":
        os.chmod(path, mode)  # a umask can only remove bits; this makes sure of the mode


class Refused(BackupError):
    """The target exists and force was not given."""


def sha256(path):
    digest = hashlib.sha256()
    with open(path, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            digest.update(block)
    return digest.hexdigest()


def _open(path):
    path = str(path)
    return sqlite3.connect(path, uri=path.startswith("file:"), check_same_thread=False, timeout=30)


def _tables(db):
    return [r[0] for r in db.execute(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")]


def _counts(db):
    return {t: db.execute(f'SELECT COUNT(*) FROM "{t}"').fetchone()[0] for t in _tables(db)}


def _integrity(path):
    """'ok' or the first problem; a file that is not a database counts as a problem."""
    db = None
    try:
        db = _open(path)
        return db.execute("PRAGMA integrity_check").fetchone()[0]
    except sqlite3.DatabaseError as error:
        return str(error)
    finally:
        if db:
            db.close()


def _manifest_path(backup_file):
    name = Path(backup_file).name
    for suffix in (".sqlite.gz", ".sqlite"):
        if name.endswith(suffix):
            return Path(backup_file).with_name(name[:-len(suffix)] + ".json")
    raise BackupError(f"Not a backup file: {name}")


def _write_atomic(path, text):
    part = Path(str(path) + ".part")
    _create(part)
    part.write_text(text, encoding="utf-8")
    os.replace(part, path)


def backup(db_path, dest_dir, gz=False, keep_daily=14, keep_weekly=8, now=None):
    now = now or datetime.now(timezone.utc)
    dest = Path(dest_dir)
    dest.mkdir(parents=True, exist_ok=True)
    if os.name == "posix":
        os.chmod(dest, 0o700)
    stem = f"circleai-{now:%Y%m%d-%H%M%S}"
    plain = dest / f"{stem}.sqlite"
    final = dest / f"{stem}.sqlite.gz" if gz else plain
    part = dest / f"{stem}.sqlite.part"
    source = _open(db_path)
    _create(part)
    copy = sqlite3.connect(part)
    try:
        source.backup(copy)  # online and safe while another connection writes
        copy.execute("PRAGMA journal_mode = DELETE")  # one file, no -wal beside it
    except BaseException:
        copy.close()
        part.unlink(missing_ok=True)
        raise
    finally:
        source.close()
    copy.close()
    problem = _integrity(part)
    if problem != "ok":
        part.unlink(missing_ok=True)
        raise BackupError(f"integrity_check failed on the new copy: {problem}")
    check = _open(part)
    migrations = [r[0] for r in check.execute("SELECT name FROM schema_migrations ORDER BY name")]
    counts = _counts(check)
    check.close()
    if gz:
        _create(final)
        with open(part, "rb") as src, gzip.open(final, "wb") as out:
            shutil.copyfileobj(src, out)
        part.unlink()
    else:
        os.replace(part, final)
    manifest = {
        "file": final.name, "sha256": sha256(final), "size": final.stat().st_size, "gzip": gz,
        "integrity": "ok", "migrations": migrations, "counts": counts,
        "created_at": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "service_version": VERSION,
    }
    manifest_path = _manifest_path(final)
    _write_atomic(manifest_path, json.dumps(manifest, indent=1))
    prune(dest, keep_daily, keep_weekly)
    return {**manifest, "file": str(final), "manifest": str(manifest_path)}


def entries(folder):
    """Backups newest first. verified = manifest says integrity ok and the file size still matches."""
    found = []
    for path in Path(folder).glob("circleai-*.json"):
        try:
            info = json.loads(path.read_text(encoding="utf-8"))
            data = path.with_name(info["file"])
            size = data.stat().st_size
            found.append({"name": info["file"], "size": size, "created_at": info["created_at"],
                          "verified": info.get("integrity") == "ok" and size == info.get("size")})
        except (OSError, ValueError, KeyError):
            continue  # a broken manifest is not a backup
    return sorted(found, key=lambda e: e["created_at"], reverse=True)


def newest(folder):
    return next((Path(folder) / e["name"] for e in entries(folder) if e["verified"]), None)


def prune(folder, keep_daily=14, keep_weekly=8):
    """Keep the newest backup of each of the last N days and M ISO weeks. The newest verified one always stays."""
    found = entries(folder)
    keep, days, weeks = set(), [], []
    for e in found:  # newest first
        when = datetime.strptime(e["created_at"], "%Y-%m-%dT%H:%M:%SZ")
        day, week = when.date(), when.isocalendar()[:2]
        if e["verified"] and day not in days and len(days) < keep_daily:
            days.append(day)
            keep.add(e["name"])
        if e["verified"] and week not in weeks and len(weeks) < keep_weekly:
            weeks.append(week)
            keep.add(e["name"])
    latest = next((e["name"] for e in found if e["verified"]), None)
    if latest:
        keep.add(latest)
    for e in found:
        if e["name"] not in keep:
            data = Path(folder) / e["name"]
            _manifest_path(data).unlink(missing_ok=True)
            data.unlink(missing_ok=True)


def nightly(db_path, dest_dir, now=None):
    """Back up unless a verified backup from the last 24 hours exists. Returns the new backup or None."""
    now = now or datetime.now(timezone.utc)
    last = next((e for e in entries(dest_dir) if e["verified"]), None)
    if last and now - datetime.strptime(last["created_at"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc) < timedelta(hours=24):
        return None
    return backup(db_path, dest_dir, now=now)


def _verified_copy(backup_file, folder):
    """Check hash and integrity, then write the plain database into folder. Returns (path, manifest)."""
    backup_file = Path(backup_file)
    try:
        manifest = json.loads(_manifest_path(backup_file).read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        raise BackupError(f"No readable manifest for {backup_file.name}: {error}")
    if sha256(backup_file) != manifest["sha256"]:
        raise BackupError(f"{backup_file.name} does not match its manifest hash")
    plain = Path(folder) / "restore.part"
    with (gzip.open(backup_file, "rb") if manifest["gzip"] else open(backup_file, "rb")) as src, open(plain, "wb") as out:
        shutil.copyfileobj(src, out)
    problem = _integrity(plain)
    if problem != "ok":
        raise BackupError(f"integrity_check failed on {backup_file.name}: {problem}")
    return plain, manifest


def restore(backup_file, target_path, force=False):
    target = Path(target_path)
    if target.exists() and not force:
        raise Refused(f"{target} already exists; use force to replace it")
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent, prefix=".restore-") as work:  # same disk, so the rename is atomic
        plain, manifest = _verified_copy(backup_file, work)
        if target.exists():
            stamp = time.strftime("%Y%m%d-%H%M%S")
            for suffix in ("", "-wal", "-shm"):  # an old -wal must not be applied to the restored file
                old = Path(str(target) + suffix)
                if old.exists():
                    os.replace(old, Path(f"{target}.pre-restore-{stamp}{suffix}"))
        os.replace(plain, target)
    return manifest


def drill(backup_file, quiet=False):
    report = {"backup": Path(backup_file).name, "ok": False, "checks": []}

    def check(name, ok, detail=""):
        report["checks"].append({"name": name, "ok": bool(ok), "detail": detail})
        return ok
    started = time.monotonic()
    with tempfile.TemporaryDirectory(prefix="circleai-drill-") as work:
        target = Path(work) / "drill.sqlite"
        try:
            manifest = restore(backup_file, target)
            check("integrity", True, "hash and integrity_check passed")
        except BackupError as error:
            check("integrity", False, str(error))
            manifest = None
        if manifest:
            raw = _open(target)
            counts = _counts(raw)
            raw.close()
            wrong = {t: (n, counts.get(t)) for t, n in manifest["counts"].items() if counts.get(t) != n}
            check("row counts", not wrong, f"{len(counts)} tables match" if not wrong else f"differ (manifest, found): {wrong}")
            db = None
            try:
                db = connect(target)  # the service's own runner: applies any newer migration
                added = [r[0] for r in db.execute("SELECT name FROM schema_migrations ORDER BY name")
                         if r[0] not in manifest["migrations"]]
                check("migrate forward", True, f"{len(added)} newer migration(s) applied")
                for table in manifest["counts"]:
                    try:
                        db.execute(f'SELECT * FROM "{table}" LIMIT 1').fetchall()
                        check(f"smoke {table}", True)
                    except sqlite3.DatabaseError as error:
                        check(f"smoke {table}", False, str(error))
            except Exception as error:
                check("migrate forward", False, str(error))
            finally:
                if db:
                    db.close()
    report["ok"] = all(c["ok"] for c in report["checks"])
    report["seconds"] = round(time.monotonic() - started, 2)
    if not quiet:
        bad = [c for c in report["checks"] if not c["ok"]]
        print(f"Restore drill {'PASSED' if report['ok'] else 'FAILED'} for {report['backup']} "
              f"({len(report['checks'])} checks, {report['seconds']} s)")
        for c in bad:
            print(f"  FAIL {c['name']}: {c['detail']}")
    return report


def _stamp(minutes=0):
    return (datetime.now(timezone.utc) - timedelta(minutes=minutes)).strftime("%Y-%m-%dT%H:%M:%SZ")


def start_drill(backup_file, db_path):
    """Run the drill in a thread. Returns its id, or None while another drill runs (any process)."""
    drill_id = uuid.uuid4().hex
    db = connect(db_path)
    try:
        # one statement, so two workers cannot both pass the check
        if not db.execute(
            "INSERT INTO drill_runs (id, state, started_at) SELECT ?, 'running', ? "
            "WHERE NOT EXISTS (SELECT 1 FROM drill_runs WHERE state = 'running' AND started_at > ?)",
            (drill_id, _stamp(), _stamp(DRILL_MINUTES))).rowcount:
            return None
        db.execute("DELETE FROM drill_runs WHERE id NOT IN "
                   "(SELECT id FROM drill_runs ORDER BY started_at DESC LIMIT 20)")
    finally:
        db.close()

    def work():
        try:
            state, report = "done", {"report": drill(backup_file, quiet=True)}
        except Exception as error:
            state, report = "failed", {"error": str(error)}
        conn = connect(db_path)
        try:
            conn.execute("UPDATE drill_runs SET state = ?, report = ? WHERE id = ?",
                         (state, json.dumps(report), drill_id))
        finally:
            conn.close()
    threading.Thread(target=work, daemon=True).start()
    return drill_id


def drill_status(db, drill_id):
    found = db.execute("SELECT state, report FROM drill_runs WHERE id = ?", (drill_id,)).fetchone()
    if not found:
        return None
    return {"id": drill_id, "status": found[0], **json.loads(found[1] or "{}")}


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m circleai.backup", description=__doc__)
    parser.add_argument("command", choices=["backup", "restore", "drill", "list"])
    parser.add_argument("--db", help="the live database (the target for restore)")
    parser.add_argument("--dir", required=True, help="the backup folder")
    parser.add_argument("--file", help="a backup file; the newest verified one if left out")
    parser.add_argument("--gzip", action="store_true")
    parser.add_argument("--force", action="store_true", help="restore over an existing database")
    parser.add_argument("--keep-daily", type=int, default=14)
    parser.add_argument("--keep-weekly", type=int, default=8)
    args = parser.parse_args(argv)
    if args.command in ("backup", "restore") and not args.db:
        parser.error(f"{args.command} needs --db")
    try:
        if args.command == "list":
            for e in entries(args.dir):
                print(f"{e['created_at']}  {e['size']:>12}  {'verified' if e['verified'] else 'UNVERIFIED'}  {e['name']}")
            return 0
        if args.command == "backup":
            made = backup(args.db, args.dir, args.gzip, args.keep_daily, args.keep_weekly)
            print(f"Backup written: {made['file']}")
            return 0
        chosen = Path(args.file) if args.file else newest(args.dir)
        if not chosen:
            print("No verified backup found.", file=sys.stderr)
            return 1
        if args.command == "restore":
            restore(chosen, args.db, args.force)
            print(f"Restored {chosen.name} to {args.db}")
            return 0
        return 0 if drill(chosen)["ok"] else 1
    except Refused as error:
        print(error, file=sys.stderr)
        return 3
    except BackupError as error:
        print(error, file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
