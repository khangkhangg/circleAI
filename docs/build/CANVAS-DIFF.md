# Canvas against the live app

Timeline sections below were redone on 15 Dec 2026 and rechecked at 66ebffa the same day (third recheck, after e4d343d and 1a8c212). Board pictures (`shots-pi/canvas/after/board-*.jpg`) were compared one by one with the Playwright pictures in `shots-pi/canvas/live4/` (1440 and 1024 wide). Then every control was pressed in my own Neo tab on `http://localhost:5275` (Pi), signed in as Maya Okafor. Six screens changed in e4d343d (Feature, Home, Task page, My tasks, Privacy, Ask) were compared in Neo and are updated in "Other screens" below. The rest of "Other screens" is older (commit 94c9e9e) and was not touched.

## Limits of this pass

- Neo cannot size its window, so my live checks are at 1765 px. The 1440 and 1024 judgements come from the Playwright pictures only, and the board has no 1024 picture for most timelines.
- The 1024 judgements at 66ebffa come from `shots-pi/canvas/live5/` (Roadmap Weeks, Months, Quarter only). Playwright drew them on its own "PW" test project, not Meridian. `live5` has no Portfolio and no Work 1024 pictures, so those two are not judged at 1024.
- Open-feature: no Pi feature has done tasks and no "Slot picker" exists, so Roadmap-open-feature is not judged.
- `live4/roadmap-blocked-selected-1440.png` now shows a real selection (heavy outline and highlighted rows). Work Week and Work Quarter have no board picture.
- "Show links" was turned back off after the test.
- Ask: the Pi has no model and no saved answers, so "Download the source list" was not seen and is not confirmed.
- "Propose tasks" on "Verify test feature 3" was pressed once and its proposal declined, which left one declined proposal in that project.

## From the Pi's data and not from the code (not counted)

- Today is 15 Dec on the Pi, 3 Dec on the boards, so 11 tasks are overdue (red bars, hatching, "Overdue n days") and the "11 d late" pill shows where the board shows a name.
- Meridian has 87 tasks (board 76), all owned by Maya, so every chip reads MO. Tasks sit directly under milestones and a "No milestone" group, and four empty "Verify test feature" rows show.
- M1 and M2 show a diamond and no bar. No task has a proposed date or a link chip ("Blocks 2", "Waits on 1"). No blocked task has a waiting reason.
- The Portfolio has 33 projects, most of them test projects with five diamonds and no progress. The board has 4 projects and is signed in as Hana.

## Verdicts

| Screen | Verdict |
| --- | --- |
| Roadmap, Months (board default) | Matches, apart from data |
| Roadmap, Weeks | Matches, apart from data. At 1024 (live5) the labels now sit left of the bars and nothing is cut |
| Roadmap, Quarter | Matches, apart from data |
| Roadmap, Only linked and blocked | Matches, apart from data |
| Roadmap, task selected (chain) | Matches (behaviour checked in Neo) |
| Roadmap, open feature | Not judged |
| Work timeline, links off | Matches, apart from data |
| Work timeline, Show links on | Matches in Neo (6 px gap to the red line). The label is still right of the bar, the board has it left |
| Work timeline, Week | No board picture. Rechecked at fe75dd2: no name is cut, arrow chips are full |
| Work timeline, Month | Matches, apart from data. Rechecked at fe75dd2: whole names outside short bars, chips beside them |
| Portfolio timeline, Month | Matches (d07186d, 1413 px): "0 of 0" is 18 px right of the Today line, whole arrow chips both sides. Rows show reason or next milestone, not the board's lead avatar (no lead on the Pi). The 1024 picture is still stale, so recheck |
| Portfolio timeline, Quarter | Matches, apart from data. "0 of 0" is 12 px right of the line (d07186d) |
| Portfolio timeline, Year | Matches, apart from data. "0 of 0" is 12 px right of the line (d07186d) |

## Differences caused by code, shortest first

Rechecked in Neo at fe75dd2 on 15 Dec 2026 (1765 px, Maya). The two timeline differences from 66ebffa (old items 2 and 3) are fixed. One timeline difference is new and one is still open as a picture, shortest first.

1. Project Home at 390 (`live5/project-home-390.png`, picture only, taken at 66ebffa): the feature row shows its icon, "At risk" and "0 of 4" but no feature name. Commit 23f9d8b ("feature row wraps on phones") should fix it. Neo cannot size, so it is not rechecked.
2. Roadmap and Work name column: three long task names end in "..." ("Build reschedule and cancel scree...", "Send revised booking screens to ...", "Set up staging data for clinic staff ...") while the chart has free width.
3. Portfolio Month at 1024 (`live5/portfolio-month-1024.png`, 66ebffa): the Today line crosses "0 of 0" on rows 1 and 10, and rows 14 to 17 end in half diamonds. At 1765 the labels are now 17 px right of the line, so the 1024 picture is probably stale. Retake it.

Vietnamese text (English screen text off), 1765 px: see rows 112 and 113 in `UI-TEST.md`. Most labels stay English, and the Today pill, Home milestone dates and the "Xep hang" heading break.

Pi data, not counted: the 1024 pictures show PW test data, so counts and names differ from the board.

Pi data, not counted: Portfolio Month has no board picture (the board is Quarter, which matches), and Work Week has no board picture.

## Improved Projects timeline at d07186d (Neo, 1413 px, Maya, 15 Dec 2026)

Neo's window was 1413 px wide, not 1765. Compared with `Portfolio-timeline-improved-1440.dc.html` (read as html, there is no 1440 picture in `after/` for it).

Matches: bars take state colour (green on track, amber at risk, pale red outline past due) with a fill for tasks done, diamonds by state (black done, hollow due, red at risk), count label right of the bar, whole 22 px arrow chips both sides, objective pill under the name, objective chips (All, one per objective, No objective) filter rows (38, 1, 35, 1, back to 38), legend, Month, Quarter, Year, Today, Mine (2 rows, back to 38), By objective (groups, back to 38), List and Timeline, and a row opens the project panel. No sideways scroll and no cut or overlapping text at 1413. Today pill in Year reads "15/12" whole in Vietnamese.

Not testable on the Pi (data): "+N" pill (every project has 1 objective), lead avatar (no project has a lead), proposed diamond and "Proposed {date}" in the project panel (no proposed dates), hatch from due date to Today (no project is past its due date), 1765 and 1024 widths.

Differences caused by code, shortest first:

1. Legend adds "Past its due date" and "Milestone at risk", the board has neither.
2. "Rank" heading wraps to 2 lines in Vietnamese ("Xếp hạng").
3. Second line is cut ("8 tasks overdue and 1 blocked in M3 Bo...", "1 task overdue in PW M1 · PW early · Ne...") and long names are cut ("PW test canvas 06..."), because the name column is about 190 px, the board has 360 px.
4. Vietnamese still shows English on this page: "On track", "At risk", "0 of 17", "0 of 33 key results on track", the reason line, and the sidebar line "Local models, no data leaves this server".

## Fixed since the last pass (confirmed in Neo)

At fe75dd2 (Neo, 1765 px): Portfolio Month "0 of 0" on rows 1 and 10 now starts at x 968 against a Today line at 950.6, and Quarter at 835 and 838 against 824.8. No bar name is cut in Work Week or Month, and Month keeps whole names outside short bars. Roadmap is unchanged and fine. Every control on Portfolio, Roadmap and Work timeline worked. "Show links" was turned back off.

At 66ebffa (the first four in Neo, the fifth from a picture):

- Portfolio Month: right-arrow chips are 22 by 22 px, the same as Meridian's left chip (measured, was about 11 px).
- Work Week: "Write SMS reminder copy" keeps its first letter, and "1 of 1, dates from tasks" has a gap of about 8 px to its diamond.
- Roadmap Weeks, Months, Quarter and Work Week, Month, Quarter: no header label or bar label is cut at the right edge at 1765 px ("Launch 12 Feb, off chart", "29", "Sept" whole).
- Roadmap at 1024 (`live5`): labels sit left of the bars and nothing is cut. Arrow chips are full.
- Project Home milestones list (Done 2, M3 open, M4, M5) and New project (loads, no failed request, start date "Tue 15 Dec") match.

Earlier:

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
- Third pass at e4d343d: Portfolio Year, Month (header and chips), Roadmap Weeks, Work Timeline Month with Display, Show links on and off. All worked.
- Changed screens at e4d343d: Home (Share dialog, Edit on the proposal, quote chip to Inbox, Done 2, M4 and M5 chevrons, a Slipping row opens the task panel, Details opens the project panel). Feature page (Propose tasks, Edit on the PRD, meeting row, task row). Task page (More, sub-task More, Add link, Status, Owner, Due, Start, Feature, Add a file). My tasks (title link, quote chip, project group fold and unfold). Privacy (both dropdowns, See all). Ask ("Hide my private items" on and off). Not pressed: Accept task, Decline, Undo, Add line, Delete task, New task, Save, Export all data.
- Fourth pass at 66ebffa: Portfolio Month, Quarter, Year, Today, Mine on and off, By objective on and off, List, Timeline, All projects and Period menus. Project Home, Roadmap Weeks, Months, Quarter, Today, Only linked and blocked on and off, arrows on M1 to M5, task select, Escape. Work Timeline Week, Month, Quarter, Today, Filter, All work, Select on and off, Display with Show links on and off. New project opened and not saved. All worked, nothing broke. Not pressed: Delete, New task, Accept task, Decline.
- Not tested: resize to 1024 or 390, a feature with done tasks, a proposed date.

## Other screens

Home, Feature, Task page, My tasks, Privacy and Ask were rechecked at e4d343d (1765 px in Neo, boards at 1440, so widths differ). Their old lists were replaced. The rest are from commit 94c9e9e.

### Home-default-1440: match, with 2 small differences (e4d343d)

Launch date right of the progress line, decision row with buttons right and "10 more to decide" on the heading, Done 2 row, feature rows with icons and bars, Slipping with status icons and avatars, Scope table with a Change column, Objectives and value table all match.

1. Done features show a green progress bar, the board uses black.
2. "Details" is a button, the board draws it as a blue link.

Data: the Scope line has no tasks, so "Tasks done" is empty. Nothing is ruled out. There is no "Serves" objective name like the board's.

### Feature (Verify test feature 3): match (e4d343d)

2 columns, owner and milestone line under the bar, "+ New task" in the header, "Propose tasks" in the Breakdown header, the "2 requirements, 1 with a task" note beside the PRD title, numbered requirements with task chips and From meetings rows all match. The board shows the Slot picker feature, which the Pi lacks.

1. After "Propose tasks" the proposal row sits under the PRD with Accept, Edit and Decline, and the button leaves the Breakdown header. No board picture shows this state, so it is not judged.

### TaskPage-default-1440: match, with 2 differences (e4d343d)

Dates read "Fri 18 Dec", Status has an icon and Owner an avatar, the quote block and a paperclip beside Comment are there. The old items 2, 3 and 4 are fixed.

1. Status reads "In Progress", the board reads "In progress".
2. Open sub-tasks are listed first. The board keeps their original order.

### Tasks-mytasks-default-1440: match (e4d343d)

"My tasks, N open" with New task, meeting items on 2 lines with the quote chip, plain status icons, plain dates and milestones all match. Titles are links and the quote chip opens the note. Data: 41 open and a Hiring group instead of 7. "Undo" was not pressed.

### Setup-privacy-default-1440: partly (e4d343d)

The second menu column is gone, the table has check and warning icons, the AI models choice and an audio deletion dropdown above the audit log are there. "Export files" reads "The file you download. It holds guest replies and monthly question counts".

1. The app adds two table rows (Project memory, Questions and answers), a "Who can export all data" box with Save, and a "Memory and questions" section. The board has none of them.
2. The footnote "To check for yourself, run ..." is missing.
3. The table is narrower than the page, the board spans the full width.

### Ask: not confirmed (e4d343d)

The Pi has no model and no saved answers, so "Download the source list" was not seen. The page still uses project tabs, not the board's breadcrumb. "Hide my private items" works.

### Recheck at fe75dd2 (15 Dec 2026, Neo, 1765 px, Maya)

Pages were opened on Meridian and set beside their `after/board-*.jpg`. The entries below replace the older ones for the same screens. Boards with no picture in `after/` could not be judged: Tasks table, Tasks panel, Tasks timeline-months, Home value panel, Ask answer, Ask panel, Connect, and the guest and no-access boards (only `.dc.html` exists). Record bar and recording states were not opened because Record can start a recording.

Shortest first:

1. Scope-list-1440: there is no such page (`/projects/<id>/home/scope` answers "Page not found"). The Scope table sits on Project Home and was judged there (e4d343d).
2. Memory-default-1440: match (breadcrumb "Meridian patient portal > Memory", table, Left out section, Hide my private items). The board's "..." menu at top right is missing. With no model the title reads "Search covers" (Pi data).
3. Insights-default-1440: match (picker right, warning, arrow and calendar icons, "..." menus). The "Insights" tab shows a count of 2 here and the board shows 3 (data).
4. Objectives-default-1440: match (picker right, "..." menus, "Set by" column). The Insights tab on this page has no count, the board shows "Insights 3". The Actual box has no "of N" text when a key result has no target (data).
5. Notes-activity-default-1440: match (day chevrons, "Since the last meeting" divider, full width). Two differences: AI rows ("AI proposed 2 changes ... 2 are waiting") have no chevron to open them, and decision and scope rows show the person's avatar where the board draws a quote icon.
6. Notes-list-default-1440: match (type icons, full width, New note chevron). The "Interviews" filter chip is missing, and the People heading has no sort chevron.
7. Work-list-1440: match (Filter, Display, Select icons, All work chevron, overdue chip beside the date, one line per row). Done milestones M1 and M2 are shown with green bars where the board hides them and uses black. The "+" touches the count ("11 of 11+").
8. Context-default-1440: match (one Data rules card with 5 columns, "Change in project settings" link, section chevrons, Memory section with "Open Memory"). The Data rules cells lack the grey line under "Who can open it", "Guests" and "Audio", and the intro line and Memory line use other words. The body is narrower than the board.
9. Templates-1440: match (no menu column, breadcrumb, "Who may do what" table). The table is narrower than the board's full width. Counts differ (36, Doc 9 against 37, Doc 10) because the Pi has one template less (data).
10. Decisions-project-1440: partly. The page body is narrower than the board's full width. "What followed" rows have no flag or task icon, "Why" is plain text and not a quote with a Play button (the Pi has no clips), and the heading line reads "from 0 meetings" (data).
11. Note-default-1440 (a processed "Verify test" meeting with confirmed names, now judged): partly. The app keeps a "Who spoke" list with an inline "Change names" link, the board has "Change names" and "..." in the top bar and no list. The board has a collapsed "4 applied by AI" row with a chevron, the app has a plain disclosure triangle "2 applied". "Edit" sits in the Due column in the app and next to the date text on the board. The sample-transcript warning is Pi data (no speech model).
12. Record-default-1440 (opened from the Record button, not started): partly. The app panel has a "Record" heading with Close, the board has none. "Who is in this meeting?" is a "Add a member" dropdown with no member chips, the board lists members as chips with an Add button. The note-type line reads "Everyone who can open ... will see the note. Guests will not.", the board reads "Visible to the 9 members of ...".
13. Work-board-1440: partly. The app has 5 columns (Backlog, Todo, In Progress, Blocked, Done), the board has 4 (To do, In progress, Blocked, Done). Filter and Display sit beside the tabs, the board puts them at the right edge, and Select is missing on Board. The Done column runs off the right edge with no "37 older" line. Column colour, status icons, date icons and waiting reasons now match.
14. Ask-ai-off-1440: not like for like. With no model the Ask tab shows the memory page ("Search covers") under the project tabs, the board shows it under a breadcrumb "... > What search covers" with a search overlay. There are no saved answers on the Pi, so "Saved answers" was not seen. "No model is set" reads "AI is off" on the board.

### Older results (commit 94c9e9e)

These results are from commit 94c9e9e. Screens rechecked in the block above (Notes list, Notes activity, Decisions, Context, Memory, Scope, Objectives, Insights, Note, Templates, Work list, Work board, Record, Ask with AI off) are replaced by it.

"Partly" means the same layout with the listed gaps. Gaps that come only from missing demo data are marked "data".

### Portfolio-default-1440: partly

1. `List, Timeline` is a dropdown, and the board has a segmented control.
2. Header tabs are smaller, and `New project` has no icon.
3. Lead, value and ROI are mostly empty (data).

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

### TaskPage-default-1024, TaskPage-portrait-768: does not match

1. Put Status, Owner and Due in a strip under the title. The app keeps a right column at 1024 and moves all fields below the comments at 768.
2. Put Start, Feature, Milestone and Added by in 2 columns under Description.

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
