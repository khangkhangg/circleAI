# Insights speed, 30 Dec

## The problem

On the Pi, `GET /ai/.../insights` took 15 to 45 s with 417 projects. It read the milestones of every project one by one, at about 300 ms each and 8 at a time.

## What needs milestones

| Part of the page | Needs milestones |
| --- | --- |
| Objective with no project, key result with no result or no target, quiet key results | No |
| Projects serve an objective, "No objective" rows, summary count | No |
| Lead missing | No |
| Quality rules (Sev1, pass rate, requirements, old bugs, blocked tests) | No, they read quality data |
| At risk (project state and reason) | Yes, the reason comes from the milestone's tasks |
| Late (past its date), due soon | Yes, the date is the last milestone date |
| "No due date" part of a setup row | Yes |

## What changed

- `Base.prefetch(ids, cap)` in `objectives.py`: after the all-milestones route and the cache (`FETCHED`, 600 s), it reads at most `cap` cold milestone lists. The rest are kept in `base.unread`. Tasks and statuses are still read for all projects.
- `project_rows(..., milestone_cap=)` in `portfolio.py`: a capped read skips the row cache, and its rows are not written to the work cache. The Projects page never sees a project with empty milestones.
- `insights()` uses `INSIGHTS_MILESTONE_READS = 120`. For projects in `unread` it makes no "no due date" claim. Late and due soon skip them already, because their date is empty.
- The response keeps its shape and adds `partial` (true while some projects are unread) and `skipped` (how many). The web ignores both, so it works unchanged. No web change was made.
- Each call warms up to 120 more projects. A second call within 600 s reads the next 120, so 417 projects are complete after 4 calls. With the all-milestones route on the base app, nothing is capped and `partial` stays false.

## Known limit

While `partial` is true, the at-risk count can be lower than the true count, because those projects look on track until their milestones are read.

## Expected Pi time (estimate, not measured)

120 reads, 8 at a time, 300 ms each is about 5 s for a cold call, and 0 reads when warm. Down from 15 to 45 s. A later web line such as "Still counting..." can be shown when `partial` is true.

## Tests

`service/tests/test_insights_speed.py`: a cold call makes at most 120 milestone reads and still counts 417 of 417 projects, a second call reads the next 120, the Projects page still reads what was skipped, and skipped projects are not called undated.
