# Clock-dependent tests, 31 Dec 2026

Builder S saw 3 service failures in one full run while the date rolled from 30 to 31 Dec. They vanished on rerun. This pass ran the suites with a moved clock to find every test that reads the real date.

## Method

Service: a scratch runner (not committed) patched `datetime.datetime`, `datetime.date` and `time.time`. It also rewrote `'now'` and `CURRENT_TIMESTAMP` in SQL, because SQLite reads the real clock and would otherwise disagree with Python. It ran `unittest discover` at 12:00 UTC on 2026-12-31, 2027-01-01, 2027-01-04, 2027-02-28, 2028-02-29 and 2027-07-01. It also ran at 18:00 UTC on 2026-12-30 and 2027-01-03, when this server (UTC+7) is already on the next day and the UTC date is still the old one.

Web: `bun test --timeout 100000 --preload ./clockpreload.ts src` with `setSystemTime` to 2027-01-01 and to 2028-02-29.

## Tests that failed

| Test | Failed at | Cause | Fix |
| --- | --- | --- | --- |
| `test_objectives.Objectives` and `BugsTest` `test_closing_keeps_achieved_and_missed_and_reopens_for_14_days` | 2027-02-28, 2028-02-29, 2027-07-01 | The close was stamped with the real date, then the test reopened on a fixed 2027-03-01 and expected "more than 14 days". Only true before about 15 Feb 2027. | Test pins `dates.now` to 2027-01-04. |
| same test, second cause | any pinned clock | `objectives.py` imported `now as _dates_now`, so patching `dates.now` never reached the close stamp. | Product fix: `objectives.now()` calls `dates.now()`. The test above failed first, then passed. |
| `test_calendar_feed.CalendarFeedTest.test_feed_lists_my_open_tasks_milestones_and_launches` | 2027-02-28, 2028-02-29, 2027-07-01 | Tasks due 24 and 25 Dec 2026 fall out of the feed window (overdue too long). | `setUp` pins `dates.now` to 2026-12-25. |

## Not failures

Three tests failed in the first runs only because the scratch runner did not move SQLite's clock (`test_intake` ticket cap, `test_intake_public` limits, `test_shares` email limit, `test_memory_more` access mail). They pass once SQL time moves with Python time. They are not date bugs. The web test `lib/stylesReady.test.ts` "the wait gives up after the timeout" fails only because `setSystemTime` freezes the clock, so no time passes. It passes at the real clock.

## Result

After the fixes the service suite passed at all dates above, including the 18:00 UTC runs. The web suite passed at 2027-01-01 and 2028-02-29 apart from the frozen-clock test. The grep for hard-coded 2026 "future" dates found no more cases: every test with one passed at the moved dates, so no more pins were needed.

## Still open

- `inbox.now()` and `quality.now()` read `datetime` directly, not `dates.now`. Tests that pin `dates.now` do not move them. No test fails because of this today.
- Builder S's 3 original failures were not reproduced by name. The likeliest cause is the 17:00 to 24:00 UTC window, when the UTC date and the local date differ and SQL `date('now')` or `datetime('now')` is compared with a local date. The 18:00 UTC runs did not fail, so this is unproven.
