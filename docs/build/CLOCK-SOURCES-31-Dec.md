# Clock sources in service/circleai (31 Dec)

Rule: a UTC stamp written to storage, or compared with another UTC stamp, is fine. Anything shown or compared as "today" for the user goes through dates.today() or dates.local_date(). Python code now reads the clock only through dates.now().

## Python, now through dates.now()
- dates.py:17 the one clock. Fine.
- inbox.py:27 now(), :144, :524 (restore window, UTC vs UTC). Fixed to dates.now().
- quality.py:31 now(). Fixed.
- shares.py:33 _now() and expiry checks (UTC vs UTC). Fixed.
- releases.py:80, :131 release stamps. Fixed.
- intake.py:237, :502, :552, :556, :637 rolling hour or day windows (UTC vs UTC). Fixed.
- csv_import.py:175 stale claim window (UTC vs UTC). Fixed.
- backup.py:95, :187, :279 file and age stamps (UTC). Fixed.
- calendar_feed.py:28, :155 feed stamps (UTC vs UTC). Fixed.
- objectives.py:36 already dates.now().

## Local date for the user
- intake.py:123 `_month()` took the month start from the UTC date, so on 31 Dec 18:30Z (1 Jan in Ho Chi Minh) it counted December. Verdict: must be local. Fixed with dates.month_start().

## SQL clock (SQLite UTC)
- notes.py:103, :136, :166 recording heart-beat stamps and a 60 second window (UTC vs UTC). Fine.
- retention.py:18 age in days from julianday('now') vs a UTC stamp (rolling age). Fine.
- retention.py:61 audio_deleted_at stamp, :88 30 day purge of ip_hash (UTC vs UTC). Fine.
- privacy.py:95 and shares.py:204 last 24 hours, rolling (UTC vs UTC). Fine.
- teams.py:64 deleted_at storage stamp. Fine, never compared with a local date.
- No `date('now')` or CURRENT_TIMESTAMP anywhere in circleai. No SQL compares a stored UTC stamp with a local "today".

## time.time() (epoch seconds, not a calendar date)
- notes.py:183, :211, :242 job timing. projects.py:150, :159 undo window. memory.py:67, :80 cache age. altcha.py:29, :36 token expiry. All durations. Fine.
- backup.py:220 time.strftime for a file name. Fine.
