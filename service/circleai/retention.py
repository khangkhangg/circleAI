"""Audio deletion (D18). Transcripts, quotes and 10-second proof clips stay unless clips are deleted too."""
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

from . import backup, notes, settings
from .db import connect

CLIP = 10


def overdue(db, workspace_id=None):
    """(recording, where each proof clip starts) for audio past its deletion time."""
    found = notes.rows(db, "SELECT r.id, r.file_name, r.note_id, r.audio_deleted_at, n.workspace_id, "
                       "julianday('now') - julianday(n.created_at) AS age, p.audio_delete_days FROM recordings r "
                       "JOIN notes n ON n.id = r.note_id JOIN jobs j ON j.note_id = n.id AND j.state = 'done' "
                       "LEFT JOIN project_rules p ON p.workspace_id = n.workspace_id AND p.project_id = n.project_id "
                       "WHERE ? IS NULL OR n.workspace_id = ?", workspace_id, workspace_id)
    for row in found:
        chosen = settings.get(db, row["workspace_id"])
        days = row["audio_delete_days"] or chosen["audio_days"]
        done = row["audio_deleted_at"] and not (chosen["delete_clips"] and row["file_name"] == "clips.mp3")
        if done or not days or row["age"] < days:
            continue
        starts = [] if chosen["delete_clips"] else [start for start, in db.execute(
            "SELECT DISTINCT l.start_s FROM proofs f JOIN proposals p ON p.id = f.proposal_id "
            "JOIN transcript_lines l ON l.note_id = p.note_id AND l.seq = f.seq WHERE p.note_id = ? "
            "ORDER BY l.start_s", (row["note_id"],))]
        yield row, starts


def kept(db, workspace_id):
    """How many recordings are due but stay, because cutting their clips needs ffmpeg."""
    if shutil.which("ffmpeg"):
        return 0
    return sum(1 for _, starts in overdue(db, workspace_id) if starts)


def sweep(db, files):
    for row, starts in overdue(db):
        if starts and not shutil.which("ffmpeg"):
            continue
        folder = Path(files, row["id"])
        parts = [folder / str(seq) for seq in notes.chunk_numbers(db, row["id"])]
        if starts:
            try:
                _cut(folder, parts, Path(row["file_name"]).suffix.lower(), starts)
            except (OSError, subprocess.SubprocessError) as error:
                print(f"Audio kept, clips of {row['note_id']} could not be cut: {error}", file=sys.stderr)
                continue
        for part in parts[1:] if starts else parts:
            part.unlink(missing_ok=True)
        db.execute("BEGIN")
        db.execute("DELETE FROM recording_chunks WHERE recording_id = ?", (row["id"],))
        if starts:
            db.execute("INSERT INTO recording_chunks (recording_id, seq, size) VALUES (?, 0, ?)",
                       (row["id"], (folder / "0").stat().st_size))
        db.execute("UPDATE recordings SET audio_deleted_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now'), "
                   "file_name = ? WHERE id = ?", ("clips.mp3" if starts else row["file_name"], row["id"]))
        db.execute("COMMIT")


def _cut(folder, parts, suffix, starts):
    """1 file as long as the recording, silent outside the clips, so that proof times still fit."""
    whole, clips = folder / f"whole{suffix}", folder / "clips.mp3"
    try:
        with whole.open("wb") as out:
            for part in parts:
                out.write(part.read_bytes())
        keep = "+".join(f"between(t,{start},{start + CLIP})" for start in starts)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(whole), "-vn", "-af",
                        f"volume=0:enable='not({keep})'", "-b:a", "32k", str(clips)], check=True, timeout=3600)
        os.replace(clips, folder / "0")
    finally:
        whole.unlink(missing_ok=True)
        clips.unlink(missing_ok=True)


def run_hourly(db_path, files):
    db = connect(db_path)
    while True:
        try:
            sweep(db, files)
            # the address of a sender is kept 30 days, for the abuse limits only
            db.execute("UPDATE intake_tickets SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-30 days')")
            from . import intake  # here, not at the top: intake needs settings, which needs this file
            intake.sweep(db, files)
            quality.weekly(db)
            from . import inbox, mail  # here, not at the top: both import notes
            mail.remind(db, inbox.now())  # D4: no orbit here, so an Inbox notice only
        except Exception as error:  # 1 bad recording must not end deletion for good
            print(f"Audio deletion failed: {error}", file=sys.stderr)
            if db.in_transaction:
                db.execute("ROLLBACK")
        folder = os.environ.get("CIRCLEAI_BACKUP_DIR")  # off unless set
        if folder:
            try:
                backup.nightly(db_path, folder)  # does nothing while a backup under 24 h old exists
            except Exception as error:
                print(f"Backup failed: {error}", file=sys.stderr)
        time.sleep(3600)
