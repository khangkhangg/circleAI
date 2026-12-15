# Canvas against the live app

Timeline sections below were redone on 15 Dec 2026 and rechecked at bf0b10e the same day. Board pictures (`shots-pi/canvas/after/board-*.jpg`) were compared one by one with the Playwright pictures in `shots-pi/canvas/live3/` (1440 wide, some 1024). Then every control was pressed in my own Neo tab on `http://localhost:5275` (Pi), signed in as Maya Okafor. The "Other screens" section further down is older (commit 94c9e9e) and was not touched.

## Limits of this pass

- Neo cannot size its window, so my live checks are at 1765 px. The 1024 pictures were only skimmed, not judged.
- Open-feature: no Pi feature has done tasks and no "Slot picker" exists, so Roadmap-open-feature is not judged.
- `live3/roadmap-blocked-selected-1440.png` is a copy of the "only linked" picture and shows no selection. The picture is wrong, the app is not: selecting a task in Neo works (see below).
- "Show links" was turned back off after the test.

## From the Pi's data and not from the code (not counted)

- Today is 15 Dec on the Pi, 3 Dec on the boards, so 11 tasks are overdue (red bars, hatching, "Overdue n days") and the "11 d late" pill shows where the board shows a name.
- Meridian has 87 tasks (board 76), all owned by Maya, so every chip reads MO. Tasks sit directly under milestones and a "No milestone" group, and four empty "Verify test feature" rows show.
- M1 and M2 show a diamond and no bar. No task has a proposed date or a link chip ("Blocks 2", "Waits on 1"). No blocked task has a waiting reason.
- The Portfolio has 33 projects, most of them test projects with five diamonds and no progress. The board has 4 projects and is signed in as Hana.

## Verdicts

| Screen | Verdict |
| --- | --- |
| Roadmap, Months (board default) | Matches, apart from data |
| Roadmap, Weeks | Matches, apart from data (one small dot, item 3) |
| Roadmap, Quarter | Matches, apart from data |
| Roadmap, Only linked and blocked | Matches, apart from data |
| Roadmap, task selected (chain) | Matches (behaviour checked in Neo) |
| Roadmap, open feature | Not judged |
| Work timeline, links off | Matches, apart from data |
| Work timeline, Show links on | Partly (item 4) |
| Work timeline, Week | No board picture. Arrow chips are full, no code difference besides item 3 |
| Portfolio timeline, Month | Partly (item 2) |
| Portfolio timeline, Quarter | Matches, apart from data |
| Portfolio timeline, Year | Matches, apart from data |

## Differences caused by code, shortest first

Rechecked in Neo at bf0b10e on 15 Dec 2026 (1765 px, Maya). The four asked-for fixes are confirmed: Meridian full left arrow chip (22 px square, no dot), counts clear of bar ends, "Build reschedule and cancel screens" whole in Weeks, "Fix the timezone bug in slot picker" whole in Quarter with links. Four small differences remain.

1. Fixed at bf0b10e. Portfolio Month: Meridian has the full left arrow chip. "42 of 87" and "0 of 17" sit right of a right-arrow chip, clear of the bar end. Roadmap Weeks shows "Build reschedule and cancel screens" whole beside the chip. Roadmap Quarter with links shows "Fix the timezone bug in slot picker" whole. Earlier fixes (Work Quarter header, last header labels, off-chart chips, blocked-by names) still hold.
2. Portfolio Month and Quarter: the Today line still crosses the "0 of 0" label on rows 1 and 10 (label spans x 920-954 and 944-977, line at 949, Month). Counts of "0 of 0" rows should start right of the line.
3. Roadmap Weeks and Work Week: on bars that start off chart (Roadmap M3, Work M3 and the "Verify test feature 3" row) a small dash or dot sits just left of the arrow chip, on the chart edge. The board has only the chip.
4. Work Month with Show links on: the label "Fix the timezone bug in slot picker" starts at the red link line, so the line touches the first letters. On the board the label sits left of the bar and the line leaves clear.

Pi data, not counted: Portfolio Month has no board picture (the board is Quarter, which matches), and Work Week has no board picture.

## Fixed since the last pass (confirmed in Neo)

- Work, Show links: "Blocked" is now left of the blocked bar, clear of the red line (was 80).
- Work Week: every row that runs off the left has an arrow, not only diamonds (partly 76). Roadmap Weeks still has them only on M1 and M3, which is correct for its data.
- Portfolio Year: the month hidden behind the Today pill matches the board ("Nov, Today pill, Jan") (was 79).
- Portfolio Month header now shows Dec and Jan, not crowded (the header part of 78).
- Roadmap: selecting a task heavies the outline of the whole chain, highlights its row and its Blocking row, closes M4. Escape clears it. M1 and M2 open a "11 done tasks" and "16 done tasks" row.
- Roadmap and Work fit the width with no sideways scroll.
- Portfolio "By objective" now groups rows (was 62).

## Clicked in Neo, all at 1765 px

- Portfolio (`/projects`, Timeline): Month, Quarter, Year, Today (no visible move, the chart already fits), Mine on and off, By objective on and off (groups under objective headings), List, Timeline. The View and Period lists were found but not opened this time.
- Roadmap: Weeks, Months, Quarter, Today (no visible move), Only linked and blocked on and off, arrows on M1, M2, M3, M4 and M5, task row (selects the chain), Escape. All worked, nothing broke. Zoom was left on Weeks.
- Work, Timeline: Week, Month, Quarter, Today (no visible move), Filter menu (opens, Escape closes), All work menu (opens, Escape closes), Display (opens, Show links on and off, Escape closes), Select on and off, then Month and Quarter again. All worked. Zoom was left on Quarter. "New task" and "Delete" were not pressed because they change data.
- Second pass at bf0b10e: Portfolio Month, Quarter, Today, Mine, By objective, List, Timeline, All projects and Period menus (open, Escape closes). Roadmap Weeks, Months, Quarter, Today, Only linked and blocked on and off, task row select, Escape. Work Timeline Display, Show links on, Filter, All work, Select on and off, Week, Month, Quarter, Today. All worked. Display and Filter menus draw about a second after the click.
- Not tested: resize to 1024 or 390, a feature with done tasks, a proposed date.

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
