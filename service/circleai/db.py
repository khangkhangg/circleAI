import sqlite3
from pathlib import Path

MIGRATIONS = Path(__file__).parent.parent / "migrations"


def connect(path):
    db = sqlite3.connect(path, isolation_level=None, uri=str(path).startswith("file:"), check_same_thread=False, timeout=30)
    if not str(path).startswith("file:") and str(path) != ":memory:":
        # readers go on while a job writes, which else fails them after the timeout
        db.execute("PRAGMA journal_mode=WAL")
    # no disk sync per commit: it held the write lock for seconds on an SD card, and WAL stays consistent without it
    db.execute("PRAGMA synchronous=NORMAL")
    db.execute("CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY)")
    done = {row[0] for row in db.execute("SELECT name FROM schema_migrations")}
    for file in sorted(MIGRATIONS.glob("*.sql")):
        if file.name not in done:
            sql = file.read_text(encoding="utf-8")
            db.executescript(f"BEGIN; {sql}; INSERT INTO schema_migrations VALUES ('{file.name}'); COMMIT;")
    return db
