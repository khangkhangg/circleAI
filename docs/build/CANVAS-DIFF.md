# Canvas against the live app

Timeline sections below were redone on 15 Dec 2026 against `http://localhost:5275` (Pi, commit 64eef89), signed in as Maya Okafor in my own Neo tab. The "Other screens" section further down is older (commit 94c9e9e) and was not touched.

Live pictures are in `shots-pi/canvas/live2/`. Board pictures are `shots-pi/canvas/after/board-<board>.jpg` (the board files have not changed).

## Limits of this pass

- Width: Neo has no way to size a window (the windows tool only lists, creates and closes), browser zoom keys do nothing, and the debugging-protocol override was ruled out. So every live picture is at the window width, 1765 px (two use a 1200 px scaled copy). The boards are 1440 px. The 1440 to 1024 resize was NOT done. The 1024 board (Roadmap-default-1024) is not judged.
- Project: boards use "Meridian patient portal". The Pi has a project with that name, so it was used, but its data is different (see "From the Pi's data").
- Not done: Roadmap-open-feature and the "done tasks" fold inside a feature (no Pi feature has done tasks). Tasks-timeline-months was skipped as asked.

## From the Pi's data and not from the code

- Today is 15 Dec on the Pi and 3 Dec on the boards, so 11 tasks are overdue (red bars, hatching, "Overdue n days") where the boards show 1.
- Meridian has 87 tasks (board 76), every task is owned by Maya (so every chip reads MO, and the Blocking table owner column reads Maya Okafor), and its tasks sit directly under M3, M4, M5 and a "No milestone" group. The four "Verify test feature" rows are empty test features.
- No task has a proposed date, so there is no hollow "Proposed" diamond, no "Proposed 22 Dec" label and no "Proposed date" legend item.
- No feature has links, so there are no "Blocks 2" or "Waits on 1" chips.
- M1 and M2 show a diamond but no black bar. Not confirmed whether their tasks lack start dates (likely data); a builder should check one task's dates.
- The Portfolio has 14 projects, most are test projects with five milestone diamonds and no progress. Insights tab reads 1, the board 3. The board is signed in as Hana, the Pi as Maya.

## Fixed since the last pass (confirmed)

1. Roadmap and Work timeline now fit the width. No sideways scroll (the chart and its container are both 1457 px wide).
2. Opening M1 shows a "11 done tasks" fold row.
3. Roadmap link lines go round the labels and enter the blocked task's chip from the right, as on the board.
4. Work toolbar has Select, Display (with Show links), Filter, All work.
5. Portfolio at Month starts near today, not at the right edge.

## Verdicts

| Board | Verdict |
| --- | --- |
| Roadmap-default-1440 | Partly |
| Roadmap-default-1024 | Not judged, no resize |
| Roadmap-quarter-1440 | Partly |
| Roadmap-open-feature-1440 | Partly (Weeks zoom only) |
| Roadmap-blocked-only-1440 | Matches, apart from data |
| Roadmap-chain-selected-1440 | Partly |
| Roadmap-no-links-1440 | Partly |
| Work-timeline-1440 | Matches, apart from data |
| Work-timeline-links-1440 | Partly |
| Portfolio-timeline-1440 | Partly |

## Differences a builder can act on

### Roadmap-default-1440 and Roadmap-quarter-1440 (live: `roadmap-months-top-1765`, `roadmap-months-bottom-1765`, `roadmap-quarter-1765`)

1. Month header at the right edge is cut: "April" shows as "A" or "Ap" at the chart edge. The board ends on a day label, so no label is cut.
2. Quarter zoom: the label "Fix the timezone bug in slot picker" starts flush at the left edge of the chart, and "Connect clinic calendar API" touches the right edge of its bar with no gap. The board leaves a gap of about 8 px.
3. Weeks zoom (and Weeks in Work): a bar that starts left of the chart is cut with no arrow. Only diamond rows get the left arrow. The board draws an arrow on the row. Same for M2 at Weeks.
4. Weeks zoom header: "Launch 12 Feb, off chart" is cut at the right edge ("off chart" runs out). The board shows it whole.
5. The shell shows a bell icon next to the workspace name, an "Ask" tab and extra sidebar links (Objectives, Insights, Chat, Docs, Views). The boards have none of these. Known, not a timeline fault.
6. Blocking table: at this width the columns spread out evenly (Waits on at 707 px, Owner at 1118). Board columns are 612 and 952 at 1440. Check this at 1440 before changing.

Data only: M1 and M2 no bar, tasks directly under milestones, red overdue bars, no Proposed diamond, no chips on features, "No milestone" group.

### Roadmap-open-feature-1440

7. Only the Weeks zoom could be compared. See 3 and 4. The feature "Slot picker" with done tasks and "Overdue 2 days" pill could not be built from the Pi data.

### Roadmap-blocked-only-1440 (`roadmap-only-linked-1765`)

Layout, subtitle ("6 tasks of 87 have a link or are blocked"), red link into the chip, grey links with arrowheads, legend and Blocking table all match. No code difference found. Data: no feature rows, pink fills because the tasks are overdue.

### Roadmap-chain-selected-1440 (`roadmap-chain-selected-1765`)

8. Selecting a task highlights its row in the left list (blue edge) and its row in the Blocking table, and closes M4, as on the board. The selected bar's outline is not heavier than other bars in the picture; the board draws about 2 px black. Check with a zoom.
9. Escape clears the chain and reopens M4 (works). The board's "n done tasks" fold rows in the chain could not be tested (data).

### Roadmap-no-links-1440 (`roadmap-pw-test-no-links-1765`, Pi project "PW test 12-14 05:29")

10. The legend (Overdue, Blocked, Date), the Blocking line "Nothing is blocking anything here." and the toolbar match. The project opens at Months, the board at Weeks. Bars: milestones show only a diamond (data).

### Work-timeline-1440 (`work-timeline-month-1765`)

Toolbar (All work, List, Board, Timeline, Filter, Display, Select, Week, Month, Quarter, Today, New task), the header M2 marker, feature bars with "dates from tasks", in-bar labels, hatching and the "Blocked" label all match. Differences:

11. Week zoom (`work-timeline-week-1765`): bars start off the left edge with no arrow (same as 3).
12. Quarter zoom: the "Fix the timezone bug" label sits left of its bar and runs to the chart's left edge. Not on the board.

### Work-timeline-links-1440 (`work-timeline-links-month-1765`, Display, Show links on)

13. "Blocked" sits right of the blocked bar and the red line starts from the same side, beside the label. The board puts "Blocked" left of the bar, so the line leaves clear of the text.
14. The red link enters the Fix chip from the right with an arrowhead, and grey links drop to Build and Set up staging with arrowheads, as on the board.
15. Show links is off by default and lives in Display. The board's default picture also has no lines, so this agrees.

### Portfolio-timeline-1440 (`portfolio-quarter-1765`, `portfolio-month-1200`, `portfolio-year-1765`)

At Quarter the toolbar order (All projects, Mine, By objective, period, Month, Quarter, Year, Today, List, Timeline), row heights, "At risk" and "On track" pills, rank column and today pill match.

16. Month zoom: the label ("0 of 17") drops under the bar at the right edge, over the next row, and the bar of Meridian runs off the left edge. The board puts the label to the right of the bar.
17. Month zoom header: "Nov" and "Dec" labels crowd at the left, side by side.
18. Year zoom: the month label "Dec" is hidden behind the Today pill (reads "D" then the pill).
19. A bell icon next to the workspace name (live only, see 5).

## Clicked on these screens

All at 1765 px. Not at 1024 or 390.

- Portfolio: Month, Quarter, Year (work), Today (no visible change), Mine and By objective (rows filter, then group under objective headings; both switched back), View and Period lists open with their options (a value was not chosen), List and Timeline (switch), row click (side panel with "Open project" and "Close panel", closed). Zoom was left on Year, as found.
- Roadmap: Weeks, Months, Quarter, Today (no visible change, the chart already fits), Only linked and blocked (works, count text changes), M1 arrow (opens "11 done tasks"), task row (selects the chain), Escape (clears it). Feature arrows were not pressed. Zoom left on Months, switch off.
- Work, Timeline: All work menu (All work, Mine 39, Overdue 9, Blocked 3 shown, none chosen), Filter menu (Status, Owner, Due, Milestone, Feature, Source, Priority shown, none chosen), Display (Show empty groups, Show links; links turned on then off), Select (checkboxes appear, then off), List, Board, Timeline, Week, Month, Quarter, Today. "New task" was not pressed because it creates data. Layout left on List, zoom on Month.
- Resize 1440 to 1024: not possible, see Limits.

## Other screens

These results are from commit 94c9e9e.

"Partly" means the same layout with the listed gaps. Gaps that come only from missing demo data are marked "data".

### Portfolio-default-1440: partly

1. `List, Timeline` is a dropdown, and the board has a segmented control.
2. Header tabs are smaller, and `New project` has no icon.
3. Lead, value and ROI are mostly empty (data).

### Home-default-1440, Home-default-1024, Home-portrait-768: partly

1. Put `Launch ..., in N days` on the right of the `tasks done` line. The app stacks it under the bar.
2. Move Share and add `...` in the tab row. The app gives Share its own row.
3. Make `Needs a decision` a row with buttons on the right and `N more to decide` on the heading. The app draws a box with buttons below.
4. Add row chevrons, feature icons and feature progress bars in Milestones, and name the done milestones.
5. At 1024 and 768 the milestone rows have no progress bar.
6. Add status icons and owner avatars in Slipping. At 1024 and 768 show 3 rows and `2 more`, not 5.
7. Make `Objectives and value` a Serves, Value, Why table.
8. Section headings are smaller than on the board.
9. No `Serves:` link under the headline (the cause may be data, not checked).

### Work-list-1440, Shell-default-1024, Work-portrait-768: partly

1. Put the overdue chip beside the date. The app puts it below, so rows are 2 lines tall.
2. Hide or fold done milestones as the board does, and use black bars, not green.
3. Add the Filter, Display, Select icons and the All work chevron.
4. At 1024 and 768 the board drops the `Owner` heading. The app keeps it, crowded against `Due`.
5. At 768 the app cuts `M3 Booking flow` and feature names.

### Work-board-1440, Work-board-1024: partly

1. Columns must be To do, In progress, Blocked, Done. The app has Backlog, Todo, In Progress, Done and no Blocked column.
2. Give columns a grey background, a status icon and a smaller heading.
3. Put the status icon on the title line. The app gives it its own line, so cards are about 1.5 times as tall.
4. Add the date icon and the waiting reason on cards.
5. Cap Done with `37 older`.

### Inbox-default-1440, Shell-phone-390: partly

1. The app adds a sample-proposals warning and `Name 3 speakers` cards above the list, so the first proposal sits lower.
2. At 390 the first Accept button is narrow and Decline sits after it. The board puts Decline left and a full-width Accept.
3. The Mentions tab has no count (data).

### TaskPage-default-1440: partly

1. No quote block, `Applied by AI` line or requirement suggestion (data, the task did not come from a meeting).
2. Dates show as `12/04/2026` in browser inputs. The board shows `Fri 4 Dec`.
3. Status has no icon and Owner no avatar.
4. No `Reply` on comments and no attach icon. The app adds an `Add a file` button.

### TaskPage-default-1024, TaskPage-portrait-768: does not match

1. Put Status, Owner and Due in a strip under the title. The app keeps a right column at 1024 and moves all fields below the comments at 768.
2. Put Start, Feature, Milestone and Added by in 2 columns under Description.

### Feature-default-1440: does not match

The app picture shows a small test feature, because the demo has no `Slot picker` feature.

1. Use 2 columns, with Breakdown, meetings and activity on the left and the PRD on the right. The app uses 1 column.
2. Put Owner, Milestone and due date in a line under the progress bar. The app has a right side panel.
3. Add `+ New task` in the header.
4. Format the PRD with headings and numbered requirements with task chips. The app shows lines that start with `-`.

### Notes-list-default-1440: partly

1. Add the Interviews filter chip and type icons.
2. Add the chevrons on `New note` and the People column.

### Notes-activity-default-1440: partly

1. Day headings have no chevron.
2. The list is narrower than the board.
3. No `Since the last meeting` divider (data or missing, not checked).

### Decisions-project-1440: partly

1. Move `Add decision` to the tab row.
2. Show state as a chip on the right, and `Why` and `What followed` as label columns.
3. Day headings have no chevron. Quotes and `Play 10 seconds` are missing (data).

### Context-default-1440: partly

1. Show Data rules as 1 card with 5 columns and a `Change in project settings` link. The app has a 5-row list.
2. Add section chevrons, and put each description beside its heading.
3. Add the Memory section with `Open Memory`.
4. Move `Add entry` to the tab row.

### Memory-default-1440: partly

1. Use a `Meridian patient portal > Memory` breadcrumb, not the project tabs.
2. The title reads `Search covers` because no model is set.

### Ask-ai-off-1440: partly

1. Use a breadcrumb, not the project tabs.
2. Add the `Saved answers` table below (the app may have none saved, not checked).

The board also shows the search box open with results. I compared only the page behind it.

### Ask-list-1440: not counted

The server has no model, so the app shows the search page and no question box. No data fills this board.

### Scope-list-1440: partly

The board draws only the Scope block, without sidebar or tabs.

1. Add the `Scope and changes` link.
2. Rows with progress and change chips could not be seen (data).

### Objectives-default-1440: partly

1. Move the quarter picker to the right.
2. Use `...` menus. The app shows `Details` and `More` as text.

### Insights-default-1440: partly

1. Move the quarter picker to the right.
2. Use the warning, arrow and calendar icons. The app uses circles.
3. Use `...` instead of `More`.

### Note-speakers-1440: partly

1. The app adds an audio player, a sample warning and an open transcript.
2. No project tabs, Recorder row or draft tasks table.
3. Only 1 name choice per speaker (data).

### Note-default-1440: not counted

The demo has no processed meeting with named speakers, so decisions, waiting items and summary cannot be shown.

### Tasks-mytasks-default-1440: does not match

1. Use a `My tasks, N open` title and `New task`. The app keeps the older header with project picker, search, Filter, Display and a view tab.
2. Show meeting items on 2 lines with the quote chip.
3. Show rows with plain status icons, date and milestone. The app uses yellow and red icons, flags, cut milestone names and red underlined dates.

### Setup-privacy-default-1440: partly

1. The app adds a second settings menu column.
2. Add check and warning icons and the AI models choice.
3. Use a dropdown for audio deletion, and put Audio deletion above Audit log.
4. The app adds `Who can export all data` and Save.

### Templates-1440: partly

1. The app adds the settings menu column.
2. Add the `Who may do what` table.

### Create-project-1440: partly

1. The start date shows as `12/14/2026`, and the board shows `Thu 3 Dec`.
2. The board suggests a preset from the typed name. I did not type, so this is not checked.

### Create-palette-1440: not compared like for like

The board shows results for typed text, and I opened the palette empty. The app palette is wider and taller than the board's.

## Boards not compared

I compared 43 of 358 boards. The other 315 are below, and none of them counts as a match.

- Flow, People, Components and `-rivals` boards are documents or studies, not app screens. The component preview pages are not in the Pi build.
- Loading, error, empty, no-access, guest, member and AI-off states need other accounts or changed data.
- Connect, sign-up and setup boards were not opened.
- Record boards were skipped, because Record can start a recording.
- Panels, menus, dialogs and other widths not listed above were not opened.

| Family | Boards not compared |
| --- | --- |
| Main (1) | Main |
| People (9) | persona-maya, persona-priya, persona-hana, persona-lukas, roles, journey-maya, journey-priya, journey-hana, journey-lukas |
| Flow (15) | 01-hosted-sign-up, 02-self-host-first-run, 03-invite, 04-record-tab-audio, 04b-record-room-ipad, 05-upload-recording, 06-processing-review, 07-proposals-inbox, 08-undo-ai-change, 09-deadline-change, 10-create-task-by-hand, 11-share-with-guest, 12-milestones-and-scope, 13-record-one-to-one, clicks |
| Shell (6) | rivals, default-1440, rail-panel-1024, portrait-768, palette-1440, guest-1024 |
| Record (12) | rivals, default-1440, bar-1440, tab-silent-1440, safari-1024, processing-1440, phone-inbox-390, phone-record-390, phone-recording-390, error-mic-1440, notice-member-1440, bar-1024 |
| Inbox (11) | rivals, date-change-1440, mentions-1440, applied-1440, declined-1440, empty-1440, default-1024, default-390, drafts-1440, error-1440, loading-1440 |
| Home (14) | rivals, panel-m3-1440, panel-1024, accepted-1440, no-milestones-1440, error-1440, guest-1024, accepted-1024, ai-off-1440, recording-1024, loading-1440, no-access-1024, value-panel-1024, value-panel-1440 |
| Setup (8) | rivals, self-host-setup-1440, hosted-sign-up-1440, data-check-1440, invite-1440, privacy-audit-all-1440, privacy-exporting-1440, privacy-default-1024 |
| Note (11) | rivals, drafts-1440, transcript-1440, panel-1440, default-1024, guest-1440, 1on1-1440, error-1440, two-voices-1440, empty-1440, no-access-1440 |
| Notes (12) | rivals, list-default-1024, list-panel-meeting-1440, list-waiting-names-1440, activity-default-1024, activity-panel-1440, activity-private-1440, failed-1440, processing-1440, list-empty-1440, list-error-1440, list-loading-1440 |
| Tasks (16) | rivals, table-1440, table-panel-1440, table-panel-1024, board-1440, board-1024, guest-1024, mine-overdue-1440, proof-private-1440, status-menu-1024, drafts-waiting-1440, empty-1440, error-1440, loading-1440, panel-links-1440, table-1024 |
| TaskPage (20) | rivals, ai-off-1440, by-hand-1440, doc-template-1440, guest-owner-1024, panel-1440, private-1on1-1440, blocked-1440, proposed-1440, suggested-1440, undo-1440, error-1440, guest-1024, links-1024, links-1440, links-add-1440, links-private-1440, loading-1440, no-access-1024, subtask-menu-1024 |
| Feature (15) | rivals, ai-off-1440, breakdown-proposed-empty-1440, default-1024, guest-1024, new-1440, proposed-1440, workstream-1024, done-open-1440, move-dialog-1440, no-access-1024, task-panel-1440, error-1440, loading-1440, task-panel-1024 |
| Ask (21) | answer-1024, answer-1440, audience-check-1440, behind-1440, check-failed-1440, debate-typed-1440, names-1440, palette-1440, private-tomas-1440, answer-changed-1440, error-1440, sources-first-1440, list-empty-1440, panel-1024, answer-people-1440, inbox-tagged-1440, make-meeting-1440, meeting-agenda-1440, organised-1024, organised-1440, selected-1440 |
| Memory (8) | rivals, tomas-1440, ai-off-1440, error-1440, default-1024, empty-1440, no-access-1024, panel-docs-1440 |
| Work (21) | board-ai-off-1440, list-1024, list-display-1440, list-panel-1440, list-select-1024, rivals, blocked-1440, error-1440, private-1on1-1440, subtasks-open-1440, board-links-1440, empty-1440, empty-ai-off-1440, empty-filter-1440, guest-view-link-1024, list-links-1440, loading-1440, no-access-1440, board-blocked-reason-1440, board-drag-1440, board-dropped-1440 |
| Create (15) | made-1440, project-ai-off-1024, project-audit-1440, project-blank-1440, rivals, task-row-1024, toast-1440, palette-inbox-1440, project-serves-1440, error-1440, palette-nothing-found-1440, project-client-1440, project-remote-1440, project-1024, project-no-access-1024 |
| Templates (10) | save-flag-1440, doc-panel-1440, objective-panel-1440, filter-task-1440, member-1440, 1024, empty-1440, loading-1440, no-access-1024, preset-panel-1440 |
| Portfolio (17) | ai-off-1440, daniel-1440, default-1024, lead-1440, no-objectives-1440, panel-1440, rivals, 2027-1440, by-objective-1440, hide-amounts-1440, sorted-1440, empty-1440, error-1440, loading-1440, member-1440, no-access-1440, panel-1024 |
| Insights (17) | ai-1440, ai-off-1440, daniel-1440, default-1024, home-hana-1440, home-maya-1440, home-priya-1440, maya-1440, panel-1024, panel-kr-1440, rivals, 2027-1440, clear-1440, fixed-1440, link-menu-1440, member-1440, no-access-1440 |
| Objectives (19) | ai-off-1440, close-quarter-1440, daniel-1440, default-1024, edit-cell-1440, maya-1440, new-preset-1440, rivals, year-2027-1440, closed-1440, panel-counted-1440, panel-money-1440, saved-1440, empty-1440, error-1440, loading-1440, member-1440, no-access-1440, panel-1024 |
| Components (11) | actions-1440, create-1440, inputs-1440, labels-1440, lists-1440, memory-and-ask-1440, okr-1440, overlays-1440, proof-and-ai-1440, states-1440, work-1440 |
| Connect (8) | admin-1440, blocked-project-1440, default-1024, default-1440, empty-1440, made-1440, new-1440, panel-activity-1440 |
| Context (6) | ai-off-1440, conflict-1440, default-1024, empty-1440, entry-panel-1440, proposed-1440 |
| Decisions (6) | all-1440, all-member-1440, project-1024, project-ai-off-1440, project-empty-1440, project-panel-1440 |
| Scope (6) | empty-1440, home-hana-1440, item-open-1440, list-1024, move-note-1440, two-columns-1440 |
