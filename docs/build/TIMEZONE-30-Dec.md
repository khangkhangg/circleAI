# Timezone: one "today" for the service (30 Dec)

Check-ins, history and created_at are stored in UTC (`...Z`). The service compared their first 10 characters with the server's local date, so in Vietnam (UTC+7) the answer was 1 day off between 00:00 and 07:00.

## What was set

`CIRCLEAI_TZ` is an IANA name such as `Asia/Ho_Chi_Minh`. If it is not set, the server local zone is used. Workspaces have no timezone setting in the base app, so the variable is per server.

`service/circleai/dates.py` now has the only clock:
- `now()` is UTC now. Tests replace it.
- `today(base=None)` is the local date.
- `local_date(stamp)` turns a stored UTC stamp into a local date.

Tests need the `tzdata` package on Windows. Linux (the Pi) has it already.

## Finding for docs/SELF-HOST-DRAFT.md

It does not mention `CIRCLEAI_TZ`. Add it to the environment list with the line above, and say that a server in UTC with no value set will count days in UTC.

## Call sites (stored value, and what "today" was)

| File | What is compared | Stored as | Was | Now |
|---|---|---|---|---|
| objectives.py `born`, `quiet` start | key result created_at | UTC stamp | `[:10]` | `local_date` |
| objectives.py `follow_up` | newest history at | UTC stamp | `[:10]` | `local_date` |
| objectives.py `check_ins_due` | last check_ins.at | UTC stamp | `[:10]` | `local_date` |
| objectives.py reopen check (view, reopen) | closed_periods.at | UTC stamp | `[:10]` | `local_date` |
| objectives.py `now()` | stamps written | UTC | own clock | `dates.now()` |
| objectives.py view, check_in future-date check, close, reopen, and the late-task rule | today | n/a | `date.today()` | `local_today()` |
| objectives.py late task `due_at` | task due date | local date text | unchanged | unchanged |
| quality.py `_age` (bug and requirement ages) | created_at | UTC stamp | `[:10]` | `local_date` |
| quality.py `_counts`, insights, gate | today | n/a | `date.today()` | `local_today()` |
| portfolio.py insights age | latest check-in at | UTC stamp | `.date()` of UTC | `local_date` |
| portfolio.py today defaults | today | n/a | `date.today()` | `local_today()` |
| closeout.py `needs_check_in` | newest history at | UTC stamp | `.date()` of UTC | `local_date` |
| workload.py team, member, matrix, rebalance | today | n/a | `date.today()` | `local_today()` |
| calendar_feed.py events window | today | n/a | `date.today()` | `local_today()` |
| shares.py late-decision rule | day (local date text) | local date text | UTC date | `local_today()` |
| api.py my_year default | year | n/a | `date.today().year` | `local_today().year` |

Left as they are, on purpose: expiry and stale checks that compare UTC with UTC (shares expiry, calendar_feed stale, backup, intake rate limits, retention), the `checked_at` text in closeout rows (response shape), and meeting dates in dates.py `resolve` (they use the meeting date, not today).
