# Year boundary audit, 30 Dec 2026

Dates checked with a pinned clock: 2026-12-31 (23:59 on the web side), 2027-01-01 00:00, 2027-01-04 (first Monday), 2026-12-28 (Monday of ISO week 53), and leap day 2028-02-29. Python tests: `service/tests/test_year_boundary.py`. Web tests: `planning/yearBoundary.test.ts` and `work/dateWords.yearEdge.test.ts`.

Bugs found: 3. All fixed, each with a failing test first. No bug in the four files owned by others.

## Bugs

| Function | File:line | Dates | Verdict | Fix |
| --- | --- | --- | --- | --- |
| `next_period` | `service/circleai/objectives.py:988` | any month period, for example 2026-12 | BUG: `int("2026-12")` raised ValueError, so copying a monthly objective to the next period gave a 500 | Month periods now roll to the next month, December to January of the next year |
| `periodStart` | `base/apps/web/src/features/circleai/planning/timeline.ts:10` | 2026-12 | BUG: returned `2026-12-01-01`, an invalid date, so the portfolio timeline got NaN on a month period | Return `${period}-01` for `YYYY-MM` |
| `monthDay` | `base/apps/web/src/features/circleai/work/dateWords.ts:9` | typed "feb 29" with today 2028-03-05 | BUG: moved to next year and returned 2029-03-01 | After the year bump, return null when the month changed |

## Python functions

| Function | File:line | Checked at | Verdict |
| --- | --- | --- | --- |
| `period_range` | `objectives.py:37` | 2026-Q4, 2027-Q1, 2026-12, 2027-01, 2028-02, 2028-Q1, 2028 (366 days) | OK |
| `gone` (days_left, starts_in) | `objectives.py:55` | 12-31, 01-01, 01-04 against 2026-Q4, 2027-Q1, 2026 | OK: Q4 shows 0 days left on 12-31 and Q1 starts in 1 day |
| `quarter_of` | `objectives.py:387` | 2026-12, 2027-01 | OK |
| `next_period` quarter and year | `objectives.py:988` | 2026-Q4, 2027-Q1, 2026 | OK. Month form fixed above |
| `my_year`, `view` year labels | `objectives.py:830`, `objectives.py:593` | year string built from the passed year | OK |
| default period | `portfolio.py:404`, `api.py:614` | `(month - 1) // 3 + 1` gives Q4 in Dec and Q1 in Jan | OK by arithmetic, not run (inline expression) |
| `resolve` | `dates.py:14` | friday, this friday, next monday, next friday, tomorrow, end of the week, end of the month on 12-28, 12-31, 01-01 | OK. Weeks start on Monday, "next X" means the X of next week |
| `span` week, sprint, month, quarter, year | `workload.py:108` | 12-31, 01-01, 01-04, 2020-12-31, 2021-01-03 | OK. The sprint parity uses the day count, so it does not reset on 1 Jan |
| `prune` weekly keep | `backup.py:162` | backups from 12-27 to 01-04 | OK: uses the ISO year and week, so 12-31 and 01-01 stay one week |
| `nightly` 24 hour rule, backup file names | `backup.py:185`, `backup.py:100` | UTC stamps `%Y%m%d-%H%M%S` | OK: UTC, sorts correctly across the year |
| `needs_check_in` (14 and 7 days) | `closeout.py:33` | last check-in 12-20 and 12-28 | OK |
| `_week` | `quality.py:581` | 12-31, 01-01, 01-04 | OK: 2026-W53, 2026-W53, 2027-W01 (ISO year, not calendar year) |
| burnup week steps, `weekly` | `quality.py:171`, `quality.py:296` | step back 7 days | OK: plain `timedelta` |
| `overdue`, `sweep` | `retention.py:15` | uses SQL `julianday` | OK |
| calendar feed window, DTEND | `calendar_feed.py:113`, `calendar_feed.py:182` | date plus 1 day on 12-31 | OK |
| `due` from stage weeks | `projects.py:112` | start plus weeks | OK |

## Web functions

| Function | File:line | Checked at | Verdict |
| --- | --- | --- | --- |
| `periods`, `currentPeriod`, `periodOf`, `periodsFor` | `planning/words.ts:19`, `31`, `15`, `16` | clock at 2026-12-31 23:59, 2027-01-01 00:00, 2027-01-04 | OK: 2027-Q1 appears the second the year changes |
| `nextPeriod` | `planning/words.ts:26` | 2026-Q4, 2026 | OK for quarters and years. A month period gives NaN, but the only caller closes quarters (`ObjectivesPage.tsx:225` checks `-Q`), so no fix |
| `scaleOf` | `planning/words.ts:12` | 2027-01 | OK |
| `place`, `fitZoom`, `frame` | `planning/timeline.ts:17`, `30`, `20` | day counts over 12-31 to 01-01 and 2028-02-28 to 03-01 | OK: date-only strings parse as UTC, so no DST shift |
| `axis`, `months` | `planning/timeline.ts:44`, `33` | Dec 2026 to Feb 2027 | OK: Q4 2026 then Q1 2027, week marks start on the first Monday (12-28) |
| `quarter`, `ticks` in the work timeline | `work/TimelineView.tsx:133` | months 12 and 1 | OK: `month / 3.01` gives Q4 for 12 and Q1 for 1 and 3 |
| `parseDay`, `yearNote` | `work/dateWords.ts:38`, `60` | tomorrow, next week, in 2 days, fri, mon on 12-31 and 01-01; "jan 1" on 12-30 | OK: next year once the date has passed |
| `DonationReminder` month check | `app/shell/DonationReminder.tsx:17` | year and month both compared | OK |
| `todayIso` | `planning/keyResultStatus.ts:35` | local date via `en-CA` | OK (already tested with Asia/Ho_Chi_Minh) |
| `toISOString().slice(0, 10)` uses | `timeline.ts:22`, `PortfolioTimeline.tsx:27`, `WorkPage.tsx:412` | all on date-only inputs plus whole days | OK: no UTC shift for a user at UTC+7 |

## Not covered

- Server date is the server's local date (`date.today()`), while check-ins are stored in UTC. Between 00:00 and 07:00 in Vietnam the UTC date is one day behind. This affects "days since last check-in" by at most 1 day. Not changed.
- Roadmap and `Record.tsx` weekday logic were read, not run.
- ProjectsPage.tsx, LeadStack.tsx, ObjectiveChips.tsx and PageEditor.tsx: read for date code, found none that touches periods.
