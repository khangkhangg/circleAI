# Objectives and key results: analysis and proposal

Written 17 Dec 2026. Read: `DESIGN-SYSTEM.md`, `GAPS.md`, `COMPETITORS-OKR.md` (16 Dec), `service/circleai/objectives.py`, `portfolio.py`, and 7 live pictures in `docs/build/shots-pi/2026-12-17-okr/` (Pi, owner login, 1440). I did not read the React files line by line. Method claims in section 2 are from memory and not verified.

## 1. Definitions

| Word | What it is in CircleAI | Test |
| --- | --- | --- |
| Objective | One sentence about a direction for one period. One owner. Holds 2 to 5 key results. | Could a person feel it is done or not? |
| Key result | One number with a start, a target, a unit and an owner. It says if the objective worked. | Does it measure an outcome, not a job done? |
| Initiative | Not a new object. A Project is the initiative: the bet that should move a key result. | Can you stop it without losing the goal? |
| Milestone | A dated check point inside a project. | Has a date and a finish line. |
| Task | One unit of work. Never a goal. | One owner, one due date. |

Rule: objectives and key results say what changes. Projects, milestones and tasks say what we do. Work moves a number only through an owner's check-in, or through a key result that counts work on purpose.

## 2. Today against the OKR method

Built (read in `objectives.py`): objectives per quarter or year, hidden-from-members flag, 5 key result sources (typed, project tasks, milestone tasks, milestones on time, sum of quarters), units number, percent, money, done, typed check-ins with a note and undo, expected value by straight line, "At risk" after day 14 when behind, close with achieved or missed, reopen for 14 days, copy to next period without values, "Serves" links from projects.

| Method point | Source (from memory) | CircleAI today | Gap |
| --- | --- | --- | --- |
| Objective is inspiring, key results are measured outcomes | Doerr | Names are free text. Presets help | Nothing warns when a key result is an output ("Tasks done") |
| Score 0 to 1.0. Committed goals expect 1.0, stretch goals expect 0.7 | Doerr, Google re:Work | Percent 0 to 100 and a state. No kind | No committed or stretch tag |
| Not tied to pay | Doerr | Nothing ties them | None. Keep it so |
| 1 company objective, 3 to 5 key results, weekly rhythm with a confidence score | Wodtke | 2 or more objectives, any count of key results. Check-in only when an owner types | No weekly rhythm, no confidence |
| Output against outcome. Do not cascade blindly | Castro | A project can serve many objectives. No cascade | Fine. No level either |
| Sandbagging: people set easy targets | critiques | Target is free. No history of target changes | Target edits are not logged |
| Retro at the end | Wodtke, Perdoo, Viva | Result `achieved` or `missed`. No learning note | No retro |

## 3. Competitors

Only public docs and help pages, in my words. "Not verified" means I could not read a primary page. Sources are in `COMPETITORS-OKR.md`, plus the pages named here.

| Tool | What works | What does not (source) | Fit for CircleAI |
| --- | --- | --- | --- |
| Linear | Initiatives group projects. Update reminders and a stale icon. https://linear.app/docs/initiatives | No key result number (docs read) | Copy the nudge. Add the number |
| Notion | Free build of OKRs with relations and rollups. https://www.notion.com/help/guides/how-to-create-okrs | You build the maths. A rollup cannot read a rollup | Show a built-in rule instead |
| Asana Goals | Progress from tasks and projects. Sub-goal roll-up. https://help.asana.com/s/article/progress-status-and-connecting-work-to-goals | Forum users say related work does not drive progress. https://forum.asana.com/t/automate-goal-progress-by-tasks-from-specific-project-sections/1017347 | Close. We allow a milestone source |
| ClickUp Goals | Targets per task, number, money. Folders for team cascade. https://help.clickup.com/hc/en-us/articles/6325733579671-Create-a-Goal | Number targets are manual. Percent colour only | Keep our typed check-in |
| Jira, Atlassian Goals | Monthly update, score bands 0.0 to 1.0. https://support.atlassian.com/platform-experiences/docs/use-goal-status-to-track-objectives-and-key-results | Community asks for progress from Jira issues | Copy the monthly update. Align not verified |
| Lattice | Key results with start and target. Objective bar from key results. https://help.lattice.com/en/articles/16542061-create-a-key-result | A review says goals cannot be completed, so reminders go on | Close step must stop reminders |
| 15Five | Not verified, page returned 404 | | Not compared |
| Perdoo | Confidence next to the number. Close with learnings. Clone, move or keep. https://support.perdoo.com/en/articles/2483073-close-okrs | Integration pages not read | Best close flow to copy |
| Weekly | Not verified | | Not compared |
| WorkBoard | Red, yellow, green from target, plus owner confidence. Forecast. https://workboard.com/blog/resolve-confidence-predictions.php | Reviews call it hard for beginners (G2, summary only) | Skip forecast. Keep confidence |
| Productboard | Key result with start, current, target. Parent health from children. https://support.productboard.com/hc/en-us/articles/29223362626067 | Manual entry | Copy "one off-track child sets the parent" |
| Ally.io, Viva Goals | Close with a score and a reflection. https://learn.microsoft.com/en-us/viva/goals/viva-goals-healthy-okr-program/close-okrs-overview | Viva Goals retired 31 Dec 2025. https://learn.microsoft.com/viva/goals/goals-retirement | Ex-Ally users are a market |
| Quantive, Gtmhub | The `quantive.com/okr` page redirects to workboard.com. Not verified | | Not compared |
| Mooncamp | Weekly check-ins, live data from Power BI and Salesforce, Slack updates. https://www.mooncamp.com/okr-software | Alignment page not read | Our edge is meetings, not connectors |
| Tability | AI drafts plans. Short weekly updates. Status reports from check-ins. https://www.tability.io/ | Its OKR-failure article (404 today) is only cited by others | Copy the weekly habit |

Nobody I read creates a number change from a recorded meeting. That is the CircleAI opening, and the owner rule D76 says a model never writes the number, so a meeting can only propose.

## 4. User value by role

| Role | Gets today | Should get |
| --- | --- | --- |
| Owner, admin | Sees all objectives, money key results, closes and reopens periods | One page to see which key results are late for a check-in and which projects move each |
| Lead | Links own project to an objective | A key result to pick from the project Work page, and a nudge when the number is old |
| Member | Sees objectives, checks in own typed key results | Sees which key result their task serves, in the task panel |
| Guest | 403 on objectives | Nothing. Keep it |

Hidden objectives stay hidden: counts, search and mentions do not leak (D174).

## 5. Proposal, 3 steps, smallest first

### Step 1. Link work to a key result (about 3 to 4 days, my guess)

A project, milestone or feature gets a "Moves" link to one key result. The Work page shows a chip on the row. The key result shows a "Work that moves this" list with done and total counts. No new maths: the existing counted sources stay.

### Step 2. Weekly check-in with confidence (about 4 to 5 days)

A check-in gets a confidence (On track, At risk, Off track) set by the owner, next to the number. A weekly nudge goes to the owner in the Inbox when no check-in came in 7 days. The page shows the owner's confidence and the computed state side by side, and a gap shows a flag.

### Step 3. Levels, alignment, views (about 8 to 10 days)

Objectives get a level (company, team, person) and an optional parent. The alignment page shows the tree. Month, Quarter and Year views read the same check-ins. The close step adds a retro note and a carry-over choice per key result.

### Data model sketch

```
objectives   + level (company|team|person), parent_id NULL, team_id NULL
             period: 'YYYY-MM' | 'YYYY-Qn' | 'YYYY'      (period_range already reads quarter and year)
key_results  + kind (metric|milestone|task_rollup)       (derived from today's how)
             + confidence (on_track|at_risk|off_track) NULL
             + commit (committed|stretch)
check_ins    + confidence
moves_links  (key_result_id, kind project|milestone|feature, ref_id)   -- new
closed_periods + retro TEXT
```

A team needs a team object. I found none in `service/circleai`. Step 3 starts there, and until then level "team" is a label with no members.

### Roll-up rule

1. Task rollup key result: done tasks over counted tasks of the linked projects. Containers, cancelled and duplicates do not count (exists).
2. Milestone key result: done tasks of the milestone, or milestones done by their date (exists).
3. Metric key result: only the latest check-in. Tasks never change it. Linked work shows next to it as "should move this", with the owner's confidence.
4. Objective score: the average of its key results, each capped at 100 percent. A key result with no value counts as 0 and is marked, not hidden.
5. Parent objective: the average of child objective scores, one level deep. One off-track child sets the parent to "At risk" unless the owner writes a reason.
6. Progress counts work (how many tasks). Outcome is the metric. The page shows both and never mixes them in one bar.

### Monthly, quarterly, annual

| View | What it reads |
| --- | --- |
| Month | Check-ins dated in the month on the open quarter's key results, and the work done in the month |
| Quarter | Objectives of the quarter. Score, confidence, state |
| Year | Quarter objectives, rolled by "sum of quarters" (exists) or "average of quarters" (new) |

### What we will not do

- No link to pay, bonuses or reviews.
- No forced 0.7. A key result is tagged committed or stretch, and the tag is shown, never a hidden scale.
- No forced cascade. A person's objective may have no parent.
- No number written by a model or by task counts on a metric key result.
- No weights per task.

### Two rejected alternatives

1. A separate Initiative object between key result and project. It adds a layer and a page, and a project already is the bet.
2. Every done task moves every linked key result (Asana style). It confuses output with outcome, and users of that style ask for section-level control.

### Open owner questions, with defaults

1. Is "committed or stretch" wanted? Default: yes, off until a team turns it on.
2. Weekly or monthly nudge? Default: weekly for the owner, monthly for admins.
3. Can a member add a key result to a team objective? Default: leads and admins only (as D173).
4. May a meeting propose a check-in? Default: yes, as a proposal the owner accepts.
5. Who sets a team? Default: admins, in Settings, Members.
6. Show confidence to guests who got a shared project? Default: no.

## 5b. Key Results panel today

Status: the Neo tester's section "Key Results panel UX review" was not in `GAPS.md` when I finished, so nothing from it is folded in. The list below is only what I saw in one 1440 picture (`shots-pi/2026-12-17-okr/objectives-1440.jpg`) and in `objectives.py`. I did not click each element.

| Issue seen | Fix, shown in `Okr-objective-detail-1440` and `Okr-checkin-1440` |
| --- | --- |
| The value of an empty typed key result is an outlined "No value yet" button, which looks like an action and repeats on every row | Plain value text, and one "Check in" button with a plus icon |
| Column headings (Actual, Progress, State, Set by) do not sit over their cells | One grid: name 328, now 136, progress 152, state 112 |
| Every key result shows a chip, even "Not started", so 126 rows are noisy | Chip only when a state exists. Not started is plain text |
| The "Set by" column mixes the word "Typed", a link and a "Project at risk" note | Source goes to the sub line, in 12 px grey |
| No history on the row. Undo and notes are hidden | A 6-point trend and the last note on the card |
| No expected mark on the bar, so "At risk" has no visible reason | A tick at the expected value, and the reason in words |
| Icon-only "..." and "+" controls with no label | Keep the icons, add tooltips and names, 32 px targets |
| The headline mixes 20 px text with 20 px links in blue | Plain 20 px sentence, links only in the list |
| 126 key results from test data hide the real ones | Not a design fault. Clear the test data before the owner reviews |

## 6. How a person reaches the goal from the Work page

1. In project Work, a band at the top reads the key results this project moves, with the number and the gap ("Bookings by phone, 31 of 40 percent, At risk").
2. A milestone or feature row has a "Moves" chip. A click opens a picker of key results, with "Add a key result" at the end that opens a small form (name, unit, start, target).
3. The key result has "New work for this" which opens New task or New feature with the link set.
4. A weekly check-in line sits on the band: "Update 31 to a new value".
5. Month, Quarter and Year switch on the Objectives page and on the band, so the same line reads monthly progress, quarter score and the year total.

See `design-debate/project/Okr-work-link-1440.dc.html`.

## 7. Not looked at, invented, unverified

Not looked at: Reddit threads, 15Five, Weekly, Jira Align, any dark theme, the 390 and 1024 widths of the live pages, pricing.

Invented in the mockups: all names and numbers (Harbor and Finch, Meridian, Maya), the effort days, and the screens in the boards. No board is built.

Unverified: Doerr, Wodtke, Castro and re:Work points are from memory. Vendor claims are marketing.
