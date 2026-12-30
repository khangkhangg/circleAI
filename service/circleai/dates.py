import os
import re
from calendar import monthrange
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

# English only, as SPEC.md 5.2 sets for version 1
WEEKDAYS = "monday tuesday wednesday thursday friday saturday sunday".split()
MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split()
MONTH = (r"(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|"
         r"sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)")
DAY = r"(\d{1,2})(?:st|nd|rd|th)?"
NUMBERS = "a one two three four five six seven eight nine ten eleven twelve".split()


def now():  # the one clock; tests replace it
    return datetime.now(timezone.utc)


def _zone():  # shortcut: one zone per server, no per-workspace setting exists; add one if teams span zones
    name = os.environ.get("CIRCLEAI_TZ")
    return ZoneInfo(name) if name else None  # None = server local zone


def today(base=None):
    return now().astimezone(_zone()).date()


def month_start():
    """UTC stamp of local midnight on the 1st of this month."""
    first = datetime.combine(today().replace(day=1), datetime.min.time(), _zone())
    return first.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def local_date(stamp):
    """Local date of a stored UTC stamp such as 2026-12-30T17:00:00Z."""
    d = datetime.fromisoformat(str(stamp).replace("Z", "+00:00"))
    return (d if d.tzinfo else d.replace(tzinfo=timezone.utc)).astimezone(_zone()).date()


def resolve(phrase, meeting_date):
    """Return the date the phrase means, or None so that nothing is guessed."""
    text = re.sub(r"^(?:(?:by|on|before|due|the)\s+)+", "", " ".join(phrase.lower().split()))
    monday = meeting_date - timedelta(meeting_date.weekday())

    if text in ("today", "tonight"):
        return meeting_date
    if text == "tomorrow":
        return meeting_date + timedelta(1)
    if m := re.fullmatch(rf"(this |next )?({'|'.join(WEEKDAYS)})", text):
        day = WEEKDAYS.index(m[2])
        if m[1] == "next ":
            return monday + timedelta(7 + day)
        if m[1] == "this ":
            found = monday + timedelta(day)
            return found if found >= meeting_date else None
        return meeting_date + timedelta((day - meeting_date.weekday() - 1) % 7 + 1)
    if m := re.fullmatch(rf"in (\d{{1,3}}|{'|'.join(NUMBERS)}) (day|week)s?", text):
        count = int(m[1]) if m[1].isdigit() else max(NUMBERS.index(m[1]), 1)
        return meeting_date + timedelta(count * (7 if m[2] == "week" else 1))
    if re.fullmatch(r"end of (the )?week", text):
        friday = monday + timedelta(4)
        return friday if friday >= meeting_date else None
    if re.fullmatch(r"end of (the )?month", text):
        return meeting_date.replace(day=monthrange(meeting_date.year, meeting_date.month)[1])
    try:
        if re.fullmatch(r"\d{4}-\d\d-\d\d", text):
            return date.fromisoformat(text)
        if m := re.fullmatch(rf"{MONTH} {DAY}", text):
            month, day = m[1], m[2]
        elif m := re.fullmatch(rf"{DAY} (?:of )?{MONTH}", text):
            day, month = m[1], m[2]
        else:
            return None
        found = date(meeting_date.year, MONTHS.index(month[:3]) + 1, int(day))
        return found if found >= meeting_date else found.replace(year=found.year + 1)
    except ValueError:
        return None
