# Objectives and key results: analysis and proposal

Written 17 Dec 2026. Read: `DESIGN-SYSTEM.md`, `GAPS.md`, `COMPETITORS-OKR.md`, `objectives.py`, `portfolio.py` and live pictures (Pi, owner, 1440) in `docs/build/shots-pi/2026-12-17-okr/`. Method claims in section 2 are from memory, not verified.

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

Built (`objectives.py`): objectives per quarter or year, 5 key result sources (typed, project tasks, milestone tasks, milestones on time, sum of quarters), typed check-ins with a note and undo, straight-line expected value, "At risk" after day 14 when behind, close, reopen for 14 days, copy to next period without values, "Serves" links.

| Method point | Source (from memory) | CircleAI today | Gap |
| --- | --- | --- | --- |
| Objective is inspiring, key results are measured outcomes | Doerr | Names are free text. Presets help | Nothing warns when a key result is an output ("Tasks done") |
| Score 0 to 1.0. Committed goals expect 1.0, stretch goals expect 0.7 | Doerr, Google re:Work | Percent 0 to 100 and a state. No kind | No committed or stretch tag |
| 1 company objective, 3 to 5 key results, weekly rhythm with a confidence score | Wodtke | 2 or more objectives, any count of key results. Check-in only when an owner types | No weekly rhythm, no confidence |
| Retro at the end | Wodtke, Perdoo, Viva | Result `achieved` or `missed`. No learning note | No retro |

## 3. Competitors

Only public pages, in my words. Links for Asana, ClickUp, Lattice, WorkBoard and Productboard are in `COMPETITORS-OKR.md`. "Not verified" means I could not read a primary page. Sources are in `COMPETITORS-OKR.md`, plus the pages named here.

| Tool | What works | What does not (source) | Fit for CircleAI |
| --- | --- | --- | --- |
| Linear | Initiatives group projects. Update reminders and a stale icon. https://linear.app/docs/initiatives | No key result number (docs read) | Copy the nudge. Add the number |
| Notion | Free build of OKRs with relations and rollups. https://www.notion.com/help/guides/how-to-create-okrs | You build the maths. A rollup cannot read a rollup | Show a built-in rule instead |
| Asana Goals | Progress from tasks and projects. Sub-goal roll-up. https://help.asana.com/s/article/progress-status-and-connecting-work-to-goals | Forum users say related work does not drive progress. | Close. We allow a milestone source |
| ClickUp Goals | Targets per task, number, money. Folders for team cascade. | Number targets are manual. Percent colour only | Keep our typed check-in |
| Jira, Atlassian Goals | Monthly update, score bands 0.0 to 1.0. https://support.atlassian.com/platform-experiences/docs/use-goal-status-to-track-objectives-and-key-results | Community asks for progress from Jira issues | Copy the monthly update. Align not verified |
| Lattice | Key results with start and target. Objective bar from key results. | A review says goals cannot be completed, so reminders go on | Close step must stop reminders |
| Perdoo | Confidence next to the number. Close with learnings. Clone, move or keep. https://support.perdoo.com/en/articles/2483073-close-okrs | Integration pages not read | Best close flow to copy |
| WorkBoard | Red, yellow, green from target, plus owner confidence. Forecast. | Reviews call it hard for beginners (G2, summary only) | Skip forecast. Keep confidence |
| Productboard | Key result with start, current, target. Parent health from children. | Manual entry | Copy "one off-track child sets the parent" |
| Ally.io, Viva Goals | Close with a score and a reflection. https://learn.microsoft.com/en-us/viva/goals/viva-goals-healthy-okr-program/close-okrs-overview | Viva Goals retired 31 Dec 2025. https://learn.microsoft.com/viva/goals/goals-retirement | Ex-Ally users are a market |
| 15Five, Weekly, Quantive, Gtmhub | Not compared: 15Five returned 404, the Quantive page redirects to workboard.com, the others unread | | |
| Mooncamp | Weekly check-ins, live data from Power BI and Salesforce, Slack updates. https://www.mooncamp.com/okr-software | Alignment page not read | Our edge is meetings, not connectors |
| Tability | AI drafts plans. Short weekly updates. Status reports from check-ins. https://www.tability.io/ | Its OKR-failure article (404 today) is only cited by others | Copy the weekly habit |

Nobody I read creates a number change from a recorded meeting. That is the CircleAI opening, and the owner rule D76 says a model never writes the number, so a meeting can only propose.

## 4. User value by role

Owners and admins get one page of key results late for a check-in and the projects that move each. Leads pick a key result from the Work page. Members see which key result their task serves. Guests get 403 and keep it. Hidden objectives stay hidden: counts, search and mentions do not leak (D174).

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
4. Objective score: the average of its key results, each capped at 100 percent. A key result with no value counts as 0 and is marked, not hidden. One with no target shows "No target" and is left out of the average.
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

Source: the Neo tester's section "Key Results panel UX review 2026-12-17" in `GAPS.md` (build 8a8a47d, Pi, owner login, pictures in `docs/build/shots-pi/2026-12-17-kr-ux/`). Numbers are measured by that tester. Part of the slowness is Pi load.

What it is now: a list of objectives with key result rows, and a 440 px panel per key result. The panel opens with a 28 px title, a status line and bar, a small value and note pair, 8 form fields, one Save button, a Delete link and History. It reads like a form. Linear is a calm list with actions on hover, and Notion reads like a document.

| Issue (measured) | Fix, drawn in `Okr-objective-detail-1440`, `Okr-checkin-1440`, `Okr-checkin-390` |
| --- | --- |
| The check-in has no button of its own. One blue Save at the bottom saves the check-in and the field edits together | A "Check in" form (value, confidence, date, note) with "Add check-in" and Ctrl Enter. Field edits save on change |
| A new objective lands at the bottom of a 9,249 px page. The form stays open for 2.4 s and nothing scrolls | Close the form at once, scroll to the row, open its panel |
| "+" creates a row named "New key result" and opens the panel after 12.8 s with focus left on "+" | Open the panel with the Name field selected. Save no row until it has a name |
| At 390 px sections scroll sideways (394 to 458 px in 342 px), owner names are cut, 147 controls are under 44 px | Two-line rows, 48 px high, the whole row is the target |
| At rest: 165 "..." buttons, 43 "+" buttons, about 126 boxed "No value yet" values | Actions on hover or focus (always on touch). A missing value is muted text |
| Headings sit over the wrong cells ("Set by" at x 1028, "Typed" at x 916). Avatars sit 8 px apart (1312 and 1304) | One grid for the header, objective row and key result row. Rename "Set by" to "Source" |
| The panel says the name twice and "Due date" twice | The title is the Name field, edited in place. Enter saves, Esc cancels |
| Esc does not close the panel | Esc closes it and returns focus to the row. A visible close button shows "Esc" |
| Delete, Undo, delete again gives a raw "Not found" (404) | Check the restore call. Never show a raw error |
| Close marks a key result with no target as "Missed" | Show "No target" and let the owner choose |
| The objective panel lists 77 projects as switches with no search | A search picker with the chosen projects as chips (drawn) |
| "and 27 more" and the chips are not links | "27 more" opens the At risk view, a chip filters the list |

Fold-in from the tester:

1. Step 2 needs its own check-in surface first (button, value, confidence, note, date).
2. "No check-in for 7 days" is a marker on the row and in the headline, as well as an Inbox notice.
3. The panel order is: title, check-in, "Work that moves this", History, a closed "Details" group.
4. The "Moves" picker needs search and a short chosen list.
5. Roll-up rule 4 gets "No target": it shows as "No target", not 0 and not Missed.
6. Fix the grid before step 3 indents a tree.
7. A check-in can be edited and deleted from History (hover). Atlassian deletes only in the week of posting (https://support.atlassian.com/platform-experiences/docs/use-goal-status-to-track-objectives-and-key-results). The retro is a field of the close form (Perdoo is the model).
8. Cap the page before adding rows.
9. Competitor facts: the Atlassian edit and delete rule, a weekly two-minute check-in at Tability (reminders not verified), clone or move at close in Perdoo. Asana, ClickUp and Lattice pages could not be read on 17 Dec.

## 6. How a person reaches the goal from the Work page

1. In project Work, a band at the top reads the key results this project moves, with the number and the gap ("Bookings by phone, 31 of 40 percent, At risk").
2. A milestone or feature row has a "Moves" chip. A click opens a picker of key results, with "Add a key result" at the end that opens a small form (name, unit, start, target).
3. The key result has "New work for this" which opens New task or New feature with the link set.
4. A weekly check-in line sits on the band: "Update 31 to a new value".
5. Month, Quarter and Year switch on the Objectives page and on the band, so the same line reads monthly progress, quarter score and the year total.

See `design-debate/project/Okr-work-link-1440.dc.html`.

## 7. Not looked at, invented, unverified

Not looked at: Reddit threads, Jira Align, dark theme, 390 and 1024 of the live pages, pricing. Invented: all names, numbers and effort days, and every screen in the boards (none is built). Unverified: Doerr, Wodtke, Castro and re:Work points (memory) and vendor claims (marketing).
