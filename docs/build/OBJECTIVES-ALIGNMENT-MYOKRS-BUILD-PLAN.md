# Objectives v2, Alignment v2 and My OKRs v2: build plan (BP, 30 Dec 2026)

Boards: `design-debate/project/objectives-v2.dc.html`, `alignment-v2.dc.html`, `my-okrs-v2.dc.html`.
All three are mockups. Nothing is built. Web files are under `base/apps/web/src/features/circleai/` (short name `F/`), server files under `service/circleai/`.

Shared rule from the boards: one header family as Projects. Tabs row, title and subtitle, a sticky block (count line, lead avatar stack on the right, one filter row), then the content. Dropdown order: scope, objective, period, teams. The view toggle sits at the far right.

## Section A. Differences between the boards and the live pages

### A1. Shared header (all three pages)

| Board | Live today | Reuse |
|---|---|---|
| Sticky block under the 120 px limit, opaque, bottom line | `PageHeader` in `F/planning/common.tsx`, not sticky, no count line | `F/planning/ProjectsHeader.tsx` already has the sticky header, count line and phone Filters sheet. Extract its shell, do not copy it |
| Lead avatar stack, first avatar is the viewer and selected | no lead filter on any of the three pages. Objectives has a `Mine` switch | `F/planning/LeadStack.tsx` as is (props `leads, selected, viewerId, onToggle, onClear, max`; phone variant is built in) |
| Objective chips row | not on these pages | `F/planning/ObjectiveChips.tsx` (`ObjectivePicker` and `ObjectiveChips`) as is. It adds a `No objective` item, which Objectives must hide |
| Filters sheet below 640 px, "More filters" at tablet | none | the Projects phone sheet in `ProjectsHeader.tsx` |
| Loading shows grey bars on count and stack after 150 ms, header keeps its height | `PageLoading` shows a title and skeleton only | `LeadStack` needs a `loading` prop (new, small) |
| Error keeps the header, body says what happened | `LoadFailure` replaces the whole page | `F/components/states` `LoadFailure` in the body only |

### A2. Objectives (`F/planning/ObjectivesPage.tsx`, 444 lines)

| Board | Live today | New or reused |
|---|---|---|
| Title "12 objectives. 9 on track." and "Q4 2026, 5 days left" | `h1` with `headline()`, an "At risk" line, `PeriodRing` | keep the headline fact, move it to the title block. `days_left` and `on_track` are in the response already |
| Dropdowns: All key results, Objectives, period, All teams | `Choose` View (All key results or At risk), Mine switch, `Choose` Period | reuse `Choose`, `periods()`. `ObjectivePicker` is reused. Teams dropdown is new (`teams` is in the response) |
| Mine switch gone, first avatar replaces it | `mine` URL param | remove `mine`. Lead filter replaces it (decision C3) |
| At risk moves into the scope dropdown | `filter=at-risk` URL param | same param, new place |
| Chips row only with a chosen objective, "Clear objectives" | none | `ObjectiveChips` |
| Count line "Showing 2 of 12 objectives" with `aria-live` | none | new line, same pattern as Projects count line |
| List and Timeline toggle at the far right | none on this page. `PortfolioTimeline.tsx` exists for Projects | new toggle. Timeline plots key result due dates, so it needs a new view over `key_results[].due` (see U5) |
| Row menu: Details, Move up, Move down, Move to top, Edit, Copy to Q1 2027, Archive | `More` menu: Details, Move up, Move down, Copy to, Delete objective | `More` already exists. Add Move to top (server gap S1) and Edit (opens `ObjectivePanel`). "Archive" is the current soft delete, rename the label only (`remove` and `restore` exist). Delete "stays in Details" |
| Move up off on the first row, Move down off on the last | both always on | small change in the `items` array |
| Show 3 more / Show fewer | exists (`ROWS_SHOWN = 5`, `Show {n} more`, `Show fewer`) | board shows 3 key results per row. Change the constant if the owner agrees, no code otherwise |
| Key result panel beside the list from 1100 px, overlay with scrim below | `PANEL` class already switches at `max-panel` | check the scrim and Esc only |
| Empty state with 4 preset buttons | `EmptyState` plus `PRESETS` only on a row with no key results | new empty state, reuse `PRESETS` |
| No result: count 0, one blue Clear filters | none | new |
| Error: "Could not load objectives", Try again | `LoadFailure` | exists, keep inside the body |

### A3. Alignment (`F/planning/AlignmentPage.tsx`, 79 lines)

| Board | Live today | New or reused |
|---|---|---|
| Title is the coverage fact: "31 of 38 projects serve an objective" | `h1` "Alignment, Q4 2026" | new title from counts (see S2) |
| 4 coverage cards under the title, they scroll away | none | new `CoverageCards` (4 cards: projects serving, team objectives with a parent, objectives with a key result, Not aligned). Reuse `PaceBar` from `F/components/okr.tsx` for the bars |
| One period dropdown (Q4 2026) | `ViewSwitch` Month/Quarter/Year plus a period `Choose` | drop the scale switch (decision C2). `scaleOf` and `periodOf` stay for the dropdown |
| Scope dropdown "All levels" with counts, objectives, teams | none | new `Choose` entries |
| Not aligned only toggle (`Switch`) | none | new, reuse `Switch` from `@/components/ui/switch` |
| Tree with guides, chevrons, a progress ring on every node, Level, Score, Status, Lead columns | flat rows with indent, `PaceBar`, `StatusBadge`, `LevelChip`, `Avatar`. No collapse | collapse and rings are new. `row()` is rebuilt as a `treeitem` with `aria-level` and `aria-expanded`. Four levels: company objective, team objective, project, key result (live shows objective and project counts but only objectives as rows) |
| Map view (3 columns, links drawn between, hover lights a path) | none | new `AlignmentMap`, read only, 768 px and up only, no phone |
| Tree and Map toggle | `ViewSwitch` Tree and Table | keep `ViewSwitch`, swap `table` for `map` (decision C2 for the Table view) |
| Save view button | none | no server today. Not in this batch unless the owner wants it (see section C) |
| Not aligned group below the tree, always visible, amber header, count 9, rows with Set parent or Link to objective | `loose` list under "Not aligned to a company objective", objectives only, no projects, no action | extend with projects and the two actions |
| Set parent, Link to objective: a picker with search, 44 px rows, Link project, Undo toast | none (parent is set in `ObjectivePanel`) | picker is new. Reuse `SearchPicker` from `@/components/common/SearchPicker` |
| Node panel at 440 px (400 px below 1200, overlay below 1100), Open objective, Add project | row is a `Link` to `/objectives?objective=` | new `AlignmentPanel`. Reuse `ObjectivePanel` for "Open objective" if it fits, else the board panel is a lighter read-only summary |
| Quiet note ("N objectives have no check-in for 14 days") | exists | keep, move under the cards |
| Empty (set wording as the live page), No result, Loading skeleton, Error | empty and error exist | add No result and the skeleton |

### A4. My OKRs (`F/planning/MyOkrsPage.tsx`, 102 lines)

| Board | Live today | New or reused |
|---|---|---|
| Title "3 check-ins due this week" and "Hana Kimura, Q4 2026, 4 key results are yours" | title "My OKRs, Q4 2026" and a sentence | change text only. `due` is computed already |
| Sticky header with lead stack (first avatar is me, selected), Owned by me dropdown, Due this week only toggle, Save view, By objective or By due date toggle | none | stack and header reused. Toggle and `Due this week only` are new |
| Check-in card with the first row open: value stepper (minus, number, plus), 3 confidence choices, one comment, Save check-in, Cancel | a link to `/check-in` (page `F/planning/CheckInPage.tsx`) | new `InlineCheckIn`. Reuse `parseNumber`, `confidence.ts`, `checkIn` from `ObjectivesPage` (move that mutation into a shared hook, see U4) |
| Wrong number caught before saving, red box, "Enter a number, for example 122400." | `parseNumber` exists in `F/planning/parseNumber` | reuse |
| Saved: row closes, count drops, toast with Undo, "Saved to history. Leads see it on Insights." | none inline | reuse `toast` from `sonner`, `DELETE check-ins/{id}` exists |
| Key results grouped by objective, group header with progress ring, level chip, score, state, "No parent, Set parent" warning | flat list of rows | grouping is new. `LevelChip`, `PaceBar`, `StatusBadge` reused |
| Row shows bar, percent, state, "7 days ago", Check in button | row shows `LevelChip`, objective name, `PaceBar`, `StatusBadge`. No last check-in age | add `quiet_days` text and button (data exists, see S3) |
| Projects and Tasks that feed my key results | "Tasks of mine that move a key result" only | add Projects block (from `moves` links with `kind=project`) above tasks |
| My last check-ins with Show all 14 | none | uses `GET key-results/{id}/history` per key result, see S4 |
| Right column: My progress ring (average of 4), "Last quarter you ended at 100%", Where I help, My year bars | aside with Where I help and My year bars (`bg-primary` bars) | add the ring and sentence. Rest exists |
| Reading another lead: banner "Viewing Maya Okafor. Read only. Back to my OKRs", Check in buttons off with a hint, clear x | none | new. Data is in `objectives` already, filter on the client |
| Empty (nothing assigned, "Ask Hana Kimura", "Ask Maya Okafor") and All caught up (green card, next due named) | `EmptyState` only for "none yours" | new empty with two asks, new green card |
| Phone: check-in is a bottom sheet, 44 px controls, 16 px text so iOS does not zoom | none | reuse the Projects phone sheet pattern |

## Section B. Which board values are invented, and where the real value comes from

Rule for the build: read real data. Nothing below may be typed into a page.

| Board value | Where the real value comes from |
|---|---|
| Names: Hana Kimura, Maya Okafor, Daniel Reyes, initials HK MO DR, "+6" leads | `leads` list on `GET .../portfolio/projects` (`leads_of`, `PROJECTS-HEADER-API.md`). "+N" is `leads.length - shown`. Viewer from `useCurrentUser` |
| Team names "Product team", "Client team" | `teams.listing` in the objectives response (`teams[]`). Level label comes from `levelName`. The board says "Client team" is only an example (decision list on the board) |
| 12 objectives, 9 on track, Q4 2026, "5 days left" (Objectives) | `objectives[]`, `on_track` per row, `period`, `days_left` in the `view` result |
| 47 objectives, 38 projects, 31 serve an objective, 14 team objectives, 12 with a parent, 45 with a key result, 9 not aligned (2 objectives, 7 projects) | all invented. Real: count from `objectives[]` (`level`, `parent_id`, `key_results.length`, `project_ids`) and from `meta.total_projects` of the portfolio call. The live Projects page shows 417 projects, so "38" must never appear |
| Key results and numbers: Invoiced in Q4 $122,400 of $180,000, New clients signed 1 of 2, People hired 0 of 2, Engineer interviews held 4 of 6, M3 Booking flow tasks done 14 of 22, Weekly active teams 18 of 25, Activation rate 31% of 40%, Onboarding completed 62 of 100, First project created 48 of 60 | invented or sample. Real: `key_results[]` (`actual`, `target`, `unit`, `percent`, `state`, `reason`) |
| Scores and states: 62%, 54%, 91%, 44%, 71%, 64%, 78%, 35%, 83%, 68%, 33%, 28%, At risk, On track, Off track | real: `score` and `state` from `scored()` in `objectives.py`. Note: the board uses a "bad" Off track state for score 33 and 28 that no live rule makes. Live states are `on_track`, `at_risk` (and `done`, `no_value`, `no_target`, `not_started`). Check-in confidence has `off_track` (in `CONFIDENCE`), objective state does not |
| Due dates: Due 31 Dec, 14 Jan, 9 Jan, 20 Dec, 1 Jan, 2 Jan, Due 15 Jan | real: `key_results[].due`, project date from the projects call. Not invented |
| Owners HK MO DR per row | real: `owner.name` and `owner.id` |
| "last 7 days ago", "21 days ago", "4 days ago, next 9 Jan" | real: `quiet_days` (objectives) and the last check-in date from `history[0].at`. "next 9 Jan" is invented (no next-date field exists) and must be dropped or computed as last plus 7 |
| My last check-ins: Engineer interviews held 26 Dec 3 to 4 of 6, Invoiced in Q4 $98,000 to $118,000, People hired 0 of 2 No offers out yet, and the comments | invented. Real: `GET key-results/{id}/history` (`value`, `note`, `at`, `by_name`, `confidence`) |
| My progress 46%, "Average of 4 key results" | real: client average of the 4 `percent` values with the rule in `scored()` (no value counts 0, no target is left out) |
| "Last quarter you ended at 100%" | real: `my-year` `quarters[]` for Q3. The board's Q3 is 100% and Q1 70, Q2 88, Q4 46 | 
| Where I help: 1 team objective, owner of 2, 5 tasks linked, 2 done | real: `teams`, `owned`, `linked` already computed in `MyOkrsPage.tsx` |
| Task names: Interview round for the fourth project hire, Invoice Meridian milestone 3, Lumen change order | invented. Real: `objectives[].key_results[].moves[].tasks[]` |
| Project names: Meridian patient portal (real), Booking flow redesign, SMS reminder rules, Hiring, Q1 planning, Salary review 2027, Finish the Lumen brand refresh | only Meridian is real. Others invented. Real: `projects[]` of the objectives response and the portfolio rows. `PW test 2026-12-25 workload 2` is test data from the live workspace |
| Objective names: Reduce churn, Grow client income, Grow activation, Launch checklist, Deliver on the promised dates, Hire for a fourth project, Verify test objective | samples. Real: `objectives[].name` |
| Workspace "Harbor & Finch", viewer Hana Kimura (admin) | workspace is real in the objectives boards, not an input for the build |
| "Save view" | no saved view exists on any live page |
| "Task names in the mockup are examples" (the board says so itself) | keep that line as the rule |

## Section C. Owner decisions still pending (one question each, my default first)

1. Does Objectives share the Projects header? Yes. Same tabs, title block, count line, lead stack, filter row. Only the dropdown contents differ.
2. Sticky height. The board reads 145 px with chips and 111 px without. The limit is 120 px. Default: keep the block sticky at 111 px, and let the chips row scroll away so the block stays 117 px. (The board's alternative: sticky at 145 and fail the limit.)
3. Column header sticky? Default: yes, 28 px, inside the block (111 px total, 145 px with chips).
4. Views on Objectives: List and Timeline only, no Tree? Default: yes, a Tree repeats what the open row shows.
5. Does the first avatar replace the Mine switch? Default: yes, the first avatar is the viewer, one click to My OKRs. The `mine` URL param is removed.
6. What does choosing a lead do? Default: objectives she owns plus objectives with a key result she owns (same rule as Projects: leads or owns an objective that it serves). Other objectives dim.
7. Move to top on objectives? Default: yes, next to Move up and Move down. Key results get no top (they have no rank).
8. Show more on key results? Default: keep "Show 3 more" with Show fewer, no server call.
9. Is Archive the label for the current delete? Default: yes, with Undo through `restore`. Delete forever stays in Details.
10. Key result panel overlay below 1100 px? Default: yes. At 1024 the main column is 764 px, so the panel overlays on a scrim.
11. Alignment views: Tree and Map, and drop the live Table view? Default: both Tree and Map. The board keeps Tree as the default and Map read only, for review.
12. Where does Not aligned live? Default: a group below the tree, always visible, count in an amber header. The alternative is a filter only.
13. Alignment scope dropdown. Default: All levels (company, team, mine). "Mine" means objectives I lead and everything under them.
14. Period on Alignment. Default: one period dropdown (Q4 2026) as on Projects. The live Month, Quarter, Year switch goes. Month and Year views show No objectives in Neo checks because objectives are set per quarter.
15. Coverage cards. Default: 4 cards under the title, they scroll away. The alternative is the title line only (cards cost 98 px).
16. Save view button. Default: leave it out of this batch, because no saved view exists on any live page.
17. Check in: inline on desktop, bottom sheet on a phone? Default: yes. The old "Check in" link opened a separate page (`CheckInPage.tsx`). Keep that route working.
18. Who can read other leads? Default: anyone in the stack can be read, only the owner checks in, buttons off with a hint on hover. Note: the server lets an admin check in for any owner (`check_in()` in `objectives.py` refuses only when the reader is not the owner and not an admin). Decision needed: keep the server rule and let admins check in from the read-only view, or match the board.
19. Check-in rhythm. Default: due weekly. The server already nudges at 7 days (`NUDGE_DAYS`) and shows Quiet at 14 days (`QUIET_DAYS`), so "due this week" is `quiet_days >= 7` and "Quiet" stays at 14. The board's copy says the live page flags at 14 days. A rhythm picked per objective is not built.
20. Progress summary. Default: plain average of key results (the same rule as `scored()`), not weighted by target.
21. Confidence words. Default: On track, At risk, Off track. These are the `CONFIDENCE` constants.
22. Names of teams on the boards ("Product team", "Client team") are examples. The workspace's real team names come from the data.

## Section D. Work units, files, and merge safety

Order: U0 first and alone. After it merges, U1 to U4 can run in parallel (no shared file). U5 to U7 need U1/U2/U3.

| Unit | Touches | Notes |
|---|---|---|
| U0 Shared header | `F/planning/ProjectsHeader.tsx`, `F/planning/ProjectsPage.tsx`, new `F/planning/PlanningHeader.tsx`, `F/planning/LeadStack.tsx` (loading prop), `F/planning/common.tsx` | Hot files, also edited by other builders. One builder, merge before U1 to U4 start. No other unit edits these files |
| S server | `service/circleai/objectives.py`, `service/circleai/portfolio.py`, `service/circleai/api.py` | Separate builder. Three small changes (S1 to S3 below). Only this unit touches the three server files |
| U1 Objectives page | `F/planning/ObjectivesPage.tsx`, `F/planning/objectivesKeys.ts`, new `F/planning/ObjectivesFilters.tsx`, `F/planning/ObjectivePanel.tsx` (Edit entry only) | Owns `ObjectivesPage.tsx` alone |
| U2 Alignment page | `F/planning/AlignmentPage.tsx`, new `AlignmentTree.tsx`, `CoverageCards.tsx`, `NotAligned.tsx`, `ProgressRing.tsx`, `AlignmentPanel.tsx` | Owns `AlignmentPage.tsx` alone. `ProgressRing.tsx` is also used by U3, so U2 creates it first and U3 imports it |
| U3 My OKRs page | `F/planning/MyOkrsPage.tsx`, `F/planning/myKeyResults.ts`, new `InlineCheckIn.tsx`, `MyOkrsAside.tsx` | Owns `MyOkrsPage.tsx` alone. `CheckInPage.tsx` stays untouched |
| U4 Shared check-in hook | new `F/planning/useCheckIn.ts`, small edit in `ObjectivesPage.tsx` (the `sendCheckIn` and `checkIn` block) | Runs inside U1 (same file). Do not give it to a second builder |
| U5 Objectives Timeline | new `F/planning/ObjectivesTimeline.tsx` (read `PortfolioTimeline.tsx` first) | New file only, plus one line in `ObjectivesPage.tsx` owned by U1 |
| U6 Alignment Map | new `F/planning/AlignmentMap.tsx` | New file only, mounted from `AlignmentPage.tsx` by U2 |
| U7 Copy and i18n | `F/i18n/*` strings, `okr.tsx` only if a label changes | Last, one builder. All new strings go through `t()` and the Vietnamese file |

Files that two units would both touch, so one unit owns them: `ObjectivesPage.tsx` (U1 and U4), `ProjectsHeader.tsx` and `ProjectsPage.tsx` (U0 only), `okr.tsx` (U7 only), `objectives.py` and `portfolio.py` (S only).

### Service work (S)

Exists, no change: `GET objectives?period=&tasks=1`, `PATCH objectives/{id}` (parent, team, project_ids, owner), `POST objectives/{id}/move` (up, down), `POST objectives/{id}/copy`, `DELETE` and `POST .../restore`, `POST objectives/key-results/{id}/check-ins`, `DELETE .../check-ins/{id}`, `GET .../key-results/{id}/history`, `GET my-year`, `check_ins_due` in the inbox listing, and the portfolio `lead` and `objective` filters with `leads` (`PROJECTS-HEADER-API.md`).

Missing:

- S1. `POST objectives/{id}/move` with `direction: "top"` (`move()` and `swap()` in `objectives.py`; `rank-move` on projects already has `top`, mirror it).
- S2. Coverage numbers for Alignment. Objectives have `parent_id`, `level` and `project_ids`, but no endpoint says which projects serve no objective. Add `coverage` to the objectives `view` result: `{projects_total, projects_serving, team_total, team_with_parent, with_key_result, not_aligned: {objectives, projects: [{id, name}]}}`. `total_projects` comes from `base.projects`. Without it the client must call the portfolio for 417 rows to count.
- S3. Objectives `view` carries `quiet_days` and `owner` per key result, but not the last check-in date or the objective name on due rows. My OKRs can build both from the same response. No endpoint needed. The inbox `check_ins_due` list only has `id`, `name` and `days`, so My OKRs must not use it.
- Not needed: a server `lead` filter for objectives. The rule (objective owner or a key result owner) runs on the client over the response, which already holds every visible objective. Add it only if the response must page.
- Not built, not asked: saved views, per-objective check-in rhythm, a next check-in date.

## Section E. Tests per unit (keep each short)

U0 Shared header
- header renders count line, lead stack, filter row; sticky block height stays under 120 px at 1440 (use the existing `ProjectsHeader.test.tsx` pattern)
- phone width shows one Filters button and the sheet opens with 44 px rows
- `LeadStack` with `loading` shows two bars and no avatars; the Projects page still passes its existing tests

S server
- `move` with `top` puts the objective at position 1 and leaves the others in order; unknown direction still returns 400
- `view` returns `coverage` that matches a fixture (2 team objectives, 1 with parent, 3 projects, 1 serving)
- `coverage.not_aligned.projects` excludes archived projects and projects the reader cannot see

U1 Objectives
- no lead chosen: no chip row, count says "Showing 12 of 12"
- choose a lead: list shows her owned objectives and objectives with a key result she owns, others dim, count updates
- choose two objectives in the dropdown: dropdown turns blue with the badge `2`, chip row appears, Clear objectives removes it
- Move up is off on the first row, Move down off on the last, Move to top calls the server and the row goes first
- Archive asks first and Undo restores it
- 0 rows with a filter shows "No objectives match these filters" and one Clear filters button
- loading keeps header height; error shows the line and Try again

U2 Alignment
- tree shows 4 levels with `aria-level` 1 to 4 and a collapse button per parent
- Not aligned group is visible when everything is collapsed and shows the count 9 (2 objectives, 7 projects) from fixture data
- Set parent opens the picker, Link project closes it, the row leaves the group and the coverage number goes up, Undo toast reverts
- Not aligned only toggle hides the tree rows with a parent and a serving project
- panel opens at 440 px at 1440, overlays with a scrim below 1100 px, Esc closes it
- no `Month` or `Year` switch is rendered; the period dropdown lists quarters
- Map renders three columns and arrow keys move between nodes (U6)

U3 My OKRs
- title says "3 check-ins due this week" from fixture data
- Check in opens the row inline with the value box, 3 confidence choices and a comment; Save sends one POST and the row closes
- "abc" in the number box turns the box red, shows the sentence, and does not send
- Undo in the toast deletes the check-in
- choose another lead: banner "Viewing Maya Okafor. Read only." and Check in buttons are disabled with a hint
- no key results owned: empty state with the two asks; none due: the green "All caught up" card names the next one
- My progress equals the average of the key result percents in the fixture

U4 Shared check-in hook
- optimistic update shows the new value and state at once; a refused save puts the old numbers back (move the existing assertion from `ObjectivesPage` tests)

U5 Timeline
- one bar per key result with a due date; a key result with no due date lands in a "No due date" row

U6 Map
- hover on a node lights its path; click opens the panel; hidden below 768 px with no toggle

U7 Copy
- every new string exists in the Vietnamese file (existing i18n key test); no emoji, Font Awesome style icons only, sentence case

Cross checks (run once after merge, on the Pi through Neo, not from HTML): 1440, 1024, 768 and 390 widths; keyboard order through header, avatars, dropdowns, rows; real data entry, edit and delete of an objective and a check-in; document realistic data (417 projects, test objectives with long names).
