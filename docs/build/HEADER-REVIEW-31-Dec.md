# Page header review, 31 Dec 2026

Scope: Projects, Objectives, Alignment, My OKRs, Insights, Decisions, Workload. Projects is included because the switch lists it.

How this was checked. I read the code (`PlanningHeader.tsx`, `planning/common.tsx`, `ObjectivesPage`, `AlignmentPage`, `MyOkrsPage`, `ProjectsPage`, `InsightsPage`, `DecisionsPage`, `WorkloadPage`, `Pane.tsx`, `Topbar.tsx`), `DESIGN-SYSTEM.md`, the board `objectives-v2.dc.html` and the Neo shots in `shots-pi`. The built-in browser is signed out and no local QA app answered on 5291, so heights below come from code and boards, not from a live page. Pi shots of Workload, Decisions and Insights after 23 Dec do not exist, so those rows are code only.

## 1. What each page holds today

Two header systems exist. `PageHeader` (in `planning/common.tsx`) is a 56 px bar with 7 underlined page tabs and the primary button. It is used by Projects, Insights, Decisions and Workload. `PlanningHeader` has no bar. It is a title block with a 3 button pill switch plus small text links, and it is used by Objectives, Alignment and My OKRs.

| Page | Title | Subtitle | Page switch | Period | Filters and views | Count chip or line | Actions | Insights dot | Sticky | Height 1440 / 390 (from code) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Projects | h1 in body, text-xl, a sentence of counts | text-sm line, period and days left | 7 tabs in `PageHeader` | In the sticky filter row | View, Objective, Team, Period, Archived, Group switch | "Showing n of m projects" in sticky row | New project in the tab bar | Yes, on Insights tab | Own `div`, z-20, stuck shadow | 56 bar + about 64 title + sticky row, about 3 rows when wrapped / not measured |
| Objectives | h1 in body, text-xl, "Objectives" | One line, at-risk names with "and n more" popover | 3 pill buttons, then 4 small text links | Choose in the title row | Lead stack, key result, objective, teams, view, Saved views, chips | "Showing n of m objectives" | New objective, or Close, or Reopen, in the title row | Dot on the Insights link | `StickyBlock`, z-10 | about 68 title + sticky 111 px (145 with chips) per board |
| Alignment | h1, a sentence ("31 of 38 projects serve an objective") | One sentence plus days left | Same as Objectives | Choose in the title row | Scope, objective, teams, chips, Tree and Map, "Not aligned only" switch | "Showing n objectives and m projects" | New objective | Dot | `StickyBlock` | Same as Objectives, plus the coverage cards scroll under the header |
| My OKRs | h1 "My OKRs", or "OKRs of name" when read only | Name, period, number of key results | Same as Objectives | Choose in the title row | Lead stack, "Due this week only", By objective and By due date | "Showing a and b" | New objective | Dot | `StickyBlock` | Same as Objectives |
| Insights | h1 in body, a sentence of counts ("2 problems, 1 improvement") | Summary line below | 7 tabs | Choose at the right of the h1 | None | None | None | Dot on its own tab | None | 56 bar + about 48 title / not measured |
| Decisions | `PageTitle`, a span unless `render` makes it h1 (not verified) | One p line | 7 tabs | None | Project, Person, State (3 Choose) | None | Add decision in the tab bar | No | None | 56 bar + about 48 title + filters |
| Workload | h1 in body, a sentence ("2 members over capacity") | Scope line sits in the filter row | 7 tabs (Workload only if manager) | Range tabs (week, month and so on) | Team load and Objectives tabs, Range tabs, Filters toggle, Team, Project, Sort | None | Set capacity and Rebalance as secondary buttons in the body | No | None | 56 bar + about 48 title + tabs row + filter row / not measured |

On a phone, `Topbar.tsx` shows only below 900 px, and the 390 Neo shot of Objectives shows the sticky row as count plus one Filters button (about 52 px).

## 2. Inconsistencies

1. Page switch. Pages 1 to 4 use underlined tabs in a 56 px bar. Pages 5 to 7 use a pill switch plus text links. The order differs (Projects first against Objectives first). Moving from Objectives to Insights swaps the whole header.
2. Title place and form. Every title is in the body, never in the bar. Some are nouns (Projects, Decisions), some are sentences with live counts (Insights, Workload, Alignment). Decisions may have no h1 at all.
3. Subtitle. Present on Projects, Objectives, Alignment, My OKRs and Decisions, absent or moved on Insights and Workload.
4. Period. In the title row, in the sticky row, beside the h1, as Range tabs, or missing.
5. Primary action. In the tab bar (Projects, Decisions), in the title row (planning pages), in neither (Insights, Workload, whose actions sit in the body).
6. Sticky. Four pages pin a block with three different markups and z-indexes. Three pages pin nothing and scroll the filters away.
7. Control types. Select, `SearchPicker`, `ViewSwitch`, `UnderlineTabs` used as a toggle, `Switch`, popover chips. Three different view toggles.
8. Count wording. "Showing n of m x" on four pages, nothing on three.
9. Wrapping and overflow. Both headers use `flex-wrap`. At 768 the sticky block can wrap to 3 rows. `PageHeader` scrolls its tabs sideways and keeps the active tab in view, `PlanningHeader` wraps.
10. Targets. Tabs and links use `min-h-control` and `touch:min-h-11`. Filter buttons use `h-7` and `h-8` with `touch:h-control`. The Rank button uses `w-16`.
11. Focus order. In `PageHeader` the tab nav comes before the h1. In `PlanningHeader` the h1 comes first.
12. Sentence case. Labels are sentence case everywhere. "Team load" and "Not aligned only" are fine.

## 3. Shared today and duplicated

Shared: `Choose`, `SearchPicker`, `LeadStack`, `ViewSwitch`, `Button`, `Switch`, `Popover`, `PickedChips`, `CountLine`, `PeriodRing`, `StickyBlock` (3 pages), `PageHeader` (4 pages), the phone Filters dialog (Objectives only).

Duplicated: the page switch (two versions), the sticky filter row (`StickyBlock` against the Projects own `div` against none), the title block (h1 in four forms), the count line, the secondary action row (Workload).

## 4. Ranked problems with Walbox rule numbers

1. Two page switches (C15, C29). Same thing must look the same.
2. Pinned block too tall on Objectives and Alignment, 111 to 145 px (rules 46 and neo-m 5: pinned under 25 percent of the window and filters only).
3. Filters do not fold into a sheet below 1100 px on Projects, Alignment, Workload (rules 17, 63).
4. Primary action in 3 places and absent on 2 pages (C15, owner rule 34 for phones).
5. Titles are sentences on some pages and nouns on others, and one page may lack an h1 (C26, C27, heading order test).
6. Three sticky markups (rule 53 scroll margin cannot be one value).
7. Count line differs or is missing (rules 48, 64).
8. Targets under 44 px on touch for `h-7` and `h-8` controls (C37, rule 40).
9. Header cells that must truncate (rule 31, proposed 2 and 28): check the 90 character title at 1440 to 390.
10. Focus order differs (C31).

## 5. Three concepts

Boards: `design-debate/project/header-concept-a.dc.html`, `-b`, `-c`. Each shows the same header on all 7 pages at 1440, 1024 and 390 with Harbor and Finch data. Each board also lists structure, pinned height, control order, what moves below 1100 px, overflow and reuse.

| | A. Tab strip and one control row (Linear) | B. Quiet title and one Filters popover (Notion) | C. One compact app bar (shell) |
| --- | --- | --- | --- |
| Structure | Title row 56, tab strip 40, control row 44 sticky | Page picker as title 56, properties line, sticky Filters row 44 | One 56 bar: title, segmented switch, Filters, primary |
| Pinned 1440 / 390 | 45 / 45 px | 45 / 45 px | 56 / 56 px |
| Page switch | 7 underlined tabs, scroll sideways | Dropdown from the title, 7 pages | Segmented 3 pages plus More (4 pages) |
| Primary | Title row right, icon at 390 | Bar right, icon at 390 | Bar right, icon at 390 |
| Filters | Inline to 1100 px, then More filters, then sheet at 390 | One Filters popover with count badge at all widths | Filters popover, icon at 390 |
| Overflow menu | Workload actions, Saved views | Set capacity, Rebalance, Saved views, Copy link | The 7 pages, period, Workload actions |
| Reuses | `PageHeader` nav, `Choose`, `LeadStack`, `ViewSwitch`, `StickyBlock` | `Popover`, `DropdownMenu`, `SavedViews`, `PickedChips` | `SegmentedControl`, `Choose`, `Popover` |
| New | `PageTitleRow`, `ControlRow` | `PagePicker` | `AppBarHeader` |
| Risk | Two rows of chrome before the list (96 px) | Siblings are one click further away | Crowded at 1024, title truncates, 3 plus 4 split |

## 6. Recommendation: concept A

Reasons:

1. Four of seven pages already use its tab bar, and the scroll-active-tab-into-view code is built.
2. Alignment, My OKRs, Decisions and Workload are not in the sidebar, so the tabs are their only door. B hides them, C splits them.
3. Pinned height is 45 px, which meets rules 46 and neo-m 5. Title and tabs scroll away.
4. One title row gives every page the same place for title, subtitle and the one primary button (C15).

Cost: 96 px of chrome above the list before scroll. Accept it, because Objectives today is about 68 plus 111 px.

Rules for all pages:

- Title is a noun in an h1 ("Alignment"). The live sentence moves to the subtitle ("31 of 38 projects serve an objective").
- Order in the control row: count line, leads, filters, switch, view toggle. Period is the last filter.
- Below 1100 px filters past the second fold into More filters. At 390 they are one Filters button (sheet, 44 px) plus the view toggle as icons.
- Primary is an icon button at 390. Secondary actions go to a `...` menu below 1100 px.

## 7. Migration plan by page

1. Add `planning/PageFrame.tsx`: `PageTabs` (the nav now in `common.tsx PageHeader`), `PageTitleRow` (h1, subtitle, secondary, primary), `ControlRow` (renamed `StickyBlock`, one 44 px row, shadow only when stuck, `scroll-margin-top` 45 px). Move the Objectives phone Filters dialog into `ControlRow`.
2. `ObjectivesPage.tsx`, `AlignmentPage.tsx`, `MyOkrsPage.tsx`: replace `PlanningHeader` with the three parts. Period moves into `ControlRow`. Delete the pill switch and the related links.
3. `ProjectsPage.tsx`: swap `PageHeader` and the own sticky `div` for the same parts. Keep the `--proj-top-h` measure working.
4. `InsightsPage.tsx`: h1 to `PageTitleRow`, period into `ControlRow` (count and period only).
5. `DecisionsPage.tsx`: `PageTitle` to `PageTitleRow`, the three `Choose` into `ControlRow`.
6. `WorkloadPage.tsx`: Set capacity and Rebalance to secondary or the `...` menu, Team load and Objectives to `ViewSwitch`, Range to `Choose`.
7. Remove `PlanningHeader.tsx` and update `PlanningHeader.test.tsx`, `objectivesCap.test.tsx`, `headingOrder.test.tsx` and the page tests that look for the pill switch.

## 8. Test list

- At 1440, 1024, 768 and 390 on all 7 pages: `scrollWidth` equals `clientWidth` (no horizontal scroll), and the pinned height is 45 px or less after scrolling 2000 px.
- Each page has exactly one h1, first in the main landmark, sentence case, and a 90 character title truncates with a `title` and keeps the primary on screen (rules 31 and 2).
- On touch and at 390 every header control, tab, icon button and switch is 44 by 44 px or more (C37, rule 40).
- Tab order: h1, then tabs, then primary, then control row. Focus ring on every control (C31).
- The same 7 tabs in the same order on every page, the active tab has `aria-current="page"` and is in view at 390.
- The Insights dot shows on the Insights tab only when there is a count.
- Filters sheet at 390 shows the chosen count in the badge, and the count line equals the list (rules 48, 64).
- Scroll a control into view under the sticky row and click it (rule 53).
- Reduced motion: the stuck shadow appears with no animation.
