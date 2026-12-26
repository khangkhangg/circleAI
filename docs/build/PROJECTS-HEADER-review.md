# Projects page header: review and proposed design

## Owner rulings 26 Dec

- Header is simplified to two plain lines: "nn projects. nn on track." and "Q4 2026, 5 days left. 13 of 77 key results on track." No bar, chips, names row or owner chips.
- Project status lives on each project row, in a hover (and focus) card that says why, and in the project detail panel under the title.
- Filter by status is a control in the list toolbar, not in the header. Switch workspace stays in both the sidebar and the avatar menu.
- Workspace admins see private projects in full. Panels keep one width, the same as every other panel (440, 400 under 1200).
- New boards (canvas y 83000 and 85000): Projects-header-simple-1440 and -390, Projects-panel-1440, -states-1440 and -390. They replace Projects-header-1440, -states-1440 and -390 (marked in canvas.json). Sections 4 to 7 below are superseded where they conflict; the numbers still need the API counts (PH01).

26 Dec 2026. Method: design-debate-pipeline, designer role (own critic pass in section 11). Read-only study. Code read: `planning/ProjectsPage.tsx`, `planning/common.tsx`, `service/circleai/portfolio.py`. Live page not opened: the Pi load was 0.81 (fine), but the owner's screenshot and the code were enough. Boards: `design-debate/project/Projects-header-1440`, `Projects-header-states-1440`, `Projects-header-390` (canvas y 82000 and 82300). Boards were rendered with headless Chromium and looked at. `support.js` is missing from `design-debate/project/`, so the x-dc runtime did not run; the boards are plain HTML and render fine without it.

Consistent with `PROJECTS-PRIVATE-review.md` and `Projects-portfolio-1440`: the filter bar (status segment, Owner, Access, Team, Due, Health, Period, Save view) and the List/Timeline switch stay as that review defines them. This review only owns the block between the tab strip and the filter bar, plus the count line and paging.

## 1. Short answer

The header should answer one question per glance: "Is anything at risk, and where?" Today it answers it with a 22 px sentence of link soup, and the numbers in it are false: "50 projects. 41 on track" counts the 50 rows loaded, not the 251 projects in the workspace (`portfolio.py` caps rows at `MAX_PROJECTS` and returns `total_projects` and `truncated`, but the page only uses `total_projects` in the grey "Showing 50 of 251" line). The fix is a compact summary strip: one true headline, a segmented health bar whose counts are buttons that filter the list, a named at-risk row that collapses into "34 more", the quarter and key results on one line, and the owner chips moved into the Owner filter. It needs one small backend change (counts over the full set).

## 2. What the header is for (code, verified)

`ProjectsPage.tsx` lines 148-160 render: `PageHeader` (tabs + New project), then an `h1` (`text-xl`, 20 px token but the screenshot shows 22 px because `projectLine(...)` is a sentence; it renders the first two at-risk rows as `<button class="text-primary underline">` plus "is at risk." each, then "And N more at risk."), then a `<p>` with `periodName`, `days_left`, key-result counts (`data.on_track` of `data.results`, which are key results, not projects) and `<PeopleFilter>`, then "Showing n of total" when `data.truncated`.

- `PeopleFilter` is the owner/lead filter. The four initials are its chips (`peopleOn(data.projects)`: only people found in the 50 loaded rows). It is a filter, not a status display.
- `state` per row is `at_risk`, `on_track` or `done` (`BADGE`). There is no "no due date" state, so the health bar has exactly three segments.
- The tab count: `PageHeader` in `common.tsx` adds a count only to Insights (`insights?.problems.length`), nowhere else.

## 3. Findings

| ID | Finding | Severity |
|---|---|---|
| PH01 | The headline counts the loaded rows. "50 projects" is the page size; the workspace has 251. "41 on track" and "7 more at risk" are computed from 50 rows (`data.projects.filter(...)`). The numbers are wrong in the one place people read first. | blocker |
| PH02 | The headline is a sentence of up to 3 clauses with link-styled names inside body text. A reader must parse prose to learn one number. It wraps to 2 lines at 1440 and 3 or more on a laptop; the at-risk names are not the worst, only the first by rank. | major |
| PH03 | At-risk is not clickable as a count. The only filter is the "At risk N" segment in the filter row, which also counts 50 rows. The headline and the filter disagree on what "at risk" is. | major |
| PH04 | The second line mixes three things: the quarter (a filter), days left (a deadline) and key results (a different object, not projects). One grey sentence, nothing clickable, and "13 of 77 key results" does not say that it belongs to Objectives. | major |
| PH05 | The four owner chips (RM RM MO RA) float to the right with no label. They are a filter (`PeopleFilter`) but look like decoration. Two chips show the same initials. They list only owners of the 50 loaded rows, so the filter cannot find the owner of project 51. | major |
| PH06 | "Showing 50 of 251 projects" sits in the header and only appears when `truncated`. It is a list matter, and there is no way to see the other 201 (no paging control). The portfolio review already requires server paging. | major |
| PH07 | Tab counts have no rule: only Insights has one. Walbox uses count pills on tabs (WALBOX-REVIEW rows 94 and 12), so counts are allowed; the rule is missing. Proposed rule in section 5. | minor |
| PH08 | Heading size breaks the page rule: DESIGN-SYSTEM says the page title is 20/28; the `h1` here is a sentence that renders 22 px on the owner's screen. | minor |
| PH09 | Empty and loading and error states of the block do not exist as design. Loading shows `PageLoading` for the whole page; no skeleton of the header block. | minor |
| PH10 | The header and the future stat cards in `Projects-portfolio-1440` (7 cards: Projects, On going, Done, Private, At risk, Tasks overdue, Average progress) would stack on top of each other and both say "at risk". Needs one owner of the numbers (section 6). | major |
| PH11 | Phone: the sentence wraps to 5 or more lines before the first project is visible, and the chips push the quarter line wider than 390. | major |

## 4. Recommended design (desktop 1440, main column 1132 px)

Order, top to bottom, all inside the existing 56 px `PageHeader` row and the content padding of 24:

1. Tab strip row, 56 px. Tabs unchanged. New project stays the only primary button, 32 px, right, `--accent` blue `#2F56C8`, white text, plus icon 16, radius 6.
2. Headline row, 16 px above, 28 px line. `h1` 20/28 weight 600 (page title token). Text is the one true sentence, from the full set: "36 of 251 projects are at risk". If none: "All 239 projects on going are on track". If there are no projects: "No projects yet". Right side of the same row: muted 13 px, "Q4 2026 · 5 days left" (`periodName`, `days_left`), no link.
3. Health bar, 12 px below, 8 px tall, radius 999, segments separated by 2 px, widths proportional to counts (minimum 0.8 percent for a non-zero count so it stays visible): On track `--ok #1E7445`, At risk `--warn #8A5300`, Done `#C9C9C3`. `role="img"` with an aria-label that spells the counts.
4. Legend row, 8 px below, buttons 32 px high (44 on touch), padding 0 10, radius 6, 14 px: icon 16 plus the word plus the count in weight 600 tabular numbers. Rule: always icon and word, never colour alone (DESIGN-SYSTEM state rule). Click sets the health filter; a second click clears it. The selected button gets `#EAF0FD` fill and an inset 1 px `#2F56C8` line. A zero count is dimmed and disabled, not hidden, so the layout does not jump. To the right on the same row: the key results meter (96 by 6 px bar, "13 of 77 key results on track", link "Objectives" to `/objectives?period=`). It wraps below the legend under 1100 px of main width.
5. Named at-risk row, 8 px below, 28 px high, only if at risk is above 0: muted "Highest rank at risk" then two chips (28 px, 13 px text, border `#E4E4DF`, warn icon 12, max width 260 with ellipsis) and a text button "34 more" that applies the At risk filter. Clicking a chip opens the project panel (existing `setPicked`). Names are the two highest-ranked at-risk projects, so the order matches the list.
6. Filter bar (owned by the portfolio review). Owner chips become the Owner control there.
7. Count line, 12 px below the filter bar: "251 projects" and "sorted by rank"; with filters on: "Showing 4 of 36", the active filters in words, "Clear filters". The header numbers (items 2 to 5) never change with filters; they describe the workspace the reader can see. The count line describes the list.
8. List foot: "Showing 50 of 251" and a "Load 50 more" button (32 px, outline). This replaces the header line.

Block height from the tab strip to the filter bar: 16 + 28 + 12 + 8 + 8 + 32 + 8 + 28 = 140 px. Today it is about 150 and holds less.

Tokens used (all exist in DESIGN-SYSTEM or the portfolio board): text `#1B1B18`, muted `#5C5C56`, border `#E4E4DF`, control border `#85857F`, sunken `#EEEEEA`, accent `#2F56C8`, accent tint `#EAF0FD`, ok `#1E7445` on `#E7F4EA`, warn `#8A5300` on `#FFF1D6`, danger `#B42318`. One proposed value: danger tint `#FDECEA` for the error panel (check against the token file before building).

### Tab counts: one rule

A pill (20 px, radius 999, `#EEEEEA`, 12 px, weight 500, tabular numbers) appears on a tab only when something waits for the reader: Insights shows its problem count today; Decisions may show open decisions that need the reader if the API gives it (not verified). Projects, Objectives, Alignment, My OKRs and Workload never show a count, because a total is not a to-do. The count is hidden at 0. Counts belong to the reader's queue, not to the data size.

### Why the owner chips go

They are the owner filter. In the new bar the filter is a labeled control, "Owner: Anyone", that opens a list of everybody who owns a project (from the server, not from the 50 rows), with avatars, search, and "Mine" kept as a switch.

### Quarter line and key results

Quarter stays in two places by purpose: the Period control in the filter bar (the filter, changes the data) and the muted "Q4 2026 · 5 days left" on the headline row (the context, read only). Key results are a different object from projects: they sit at the right of the legend as a small meter with a link to Objectives. If the key result count is 0 for the period the meter is hidden.

### New project button

Stays at the right of the tab strip, one primary per page. No second button in the strip. It stays visible in every state, including error.

### Paging

The cap of 50 is shown at the list foot only. "Load 50 more" fetches the next page with the same filters (server paging, as required by the portfolio review). The count line shows the real total after filtering.

### States (board `Projects-header-states-1440`)

| State | Block |
|---|---|
| Loading | Skeleton of the same height (about 132 px): headline bar 300 by 20, meta 150 by 14, health bar 8, three legend blocks 32, names bar 28. No spinner, no counts, a dash if text must show. Appears after 150 ms. |
| Empty | Headline "No projects yet", one sentence, one dashed panel with New project. No bar, no legend. |
| All on track | "All 239 projects on going are on track". At risk shows 0, disabled. No names row. No amber anywhere. |
| Many at risk | Same layout, "202 of 251 projects are at risk". No banner; the bar shows proportion. |
| Error | Existing `LoadFailure` panel with "Try again"; the tab strip and New project stay. If only the counts fail, headline "Projects", dashes in the legend, Try again. |
| Filter active | Header unchanged. The selected legend button is highlighted. The count line says "Showing 4 of 36", names the filters, offers Clear filters. |

### Phone 390 (board `Projects-header-390`)

Top bar 56 px: menu, "Projects", New project as a 44 px icon button with the label "New project". Tab strip scrolls horizontally and keeps the active tab centred (already done in `PageHeader`); Insights keeps its pill. Headline 20/28 wraps to at most 2 lines; the quarter line goes under it (13 px). The bar is full width. Legend becomes three 56 px cards (count 18/24 weight 600, icon plus word 12 px); tapping At risk filters. One at-risk name and "+35 more" in a 44 px row; tapping "+35 more" expands the names in place (3 names, then "Show all 36 in the list"). Key results is a 44 px row. Filters, status select and Period are 44 px controls in one row; Filters opens the sheet from the portfolio board. Rows are two-line cards. Foot: "Showing 50 of 251" and a 44 px "Load 50 more".

## 5. Rejected alternatives

| Alternative | Why not |
|---|---|
| Keep the sentence, fix the numbers | The sentence is still prose with links; the numbers become true but the form still costs a parse. Also two filters (names and segment) stay unlinked. |
| Seven stat cards (portfolio board) as the header | One 11 to 12 px label and a 20 px number per card is the standard Asana and Linear pattern, but seven cards at 1440 compete with the filter row, push the list down about 90 px, and repeat "at risk". Private, Average progress and Tasks overdue are not decisions on this page. Kept: the bar covers On track, At risk, Done. Dropped: Private (it is the Access filter), Average progress (vanity), Projects (headline). Tasks overdue moves to Workload and Insights, where it already has an owner. Needs the owner's yes (Q3). |
| Sparkline tiles (Walbox stat tile) | Needs history we do not store per project. Revisit when snapshots exist. |
| Donut chart for health | Takes 120 px of height, labels collide with three segments, and a bar reads faster at 8 px. |
| Chips for every at-risk name | 36 names. The row would need paging inside a header. Two names plus a count that filters is the same information, shorter. |
| Hide the header and rely on filters (Linear's projects view has no summary) | Linear can because its views are saved filters and its lists are short. Here the owner asked management for a high level view, and 251 projects need a number before a list. |
| Page size selector (25, 50, 100) | Moves the cap into a setting. Load more is simpler and needs one control. |
| Group list by health (Notion board by status) | A list view choice, not a header matter; the sort by rank stays because rank is the owner's plan. |

Competitor notes, not copied: Linear's Projects page leads with the filter and display bar and groups rows by status; Notion database views have the view tabs then filter, sort and a count only through a footer calculation; Asana portfolios show the status column and a "Group by" bar, with no summary strip in the list view; Jira's project list is a plain table with a count in the page title. None of them puts a true workspace count and a clickable health split above the list, so the design here is reasoned from the Walbox rule "one header with a summary line" (WALBOX-REVIEW row 93) and the owner's screenshot, not copied. I did not open the live products in this pass.

## 6. Data needed from the API

Today `portfolio.py` `project_rows` takes the newest `MAX_PROJECTS` (50) of the shown set, computes facts for those, and returns `projects`, `total_projects`, `truncated`. `portfolio()` also returns `on_track` and `results` for key results over all objectives of the period, and `days_left`, `starts_in`.

A backend change is needed. Add to the portfolio response, computed over the full set the reader may list (after Orbit scope), before the cap:

```
counts: { total, on_track, at_risk, done, private }   // projects, not key results
at_risk_top: [{ id, name, rank }]                     // two highest-ranked at-risk
```

Cost: state needs the same facts used for the badge (`base.risk` per project and the `_WORK` cache). Computing it for 251 projects each load is more than for 50. Options: (a) compute state for all in one SQL pass over tasks and milestones; (b) keep it per project in the existing `_WORK` cache with a short TTL (the cache already exists for the 50 rows); (c) store `state` in `project_values` on write. Recommend (b) first, measure on the Pi seed (251 projects), then (a) if above 300 ms. `private` and `done` counts come from Orbit rows after the portfolio review's status change; until then `done` equals `finished` (every task done) and `private` is omitted from the board.

Owner list for the Owner filter: `owners: [{ id, name, count }]` over the full set, same query. `members` already exists in the response (`base.members`), so the first release can use it.

Paging: the portfolio review already requires `cursor` and server filters; the header counts must ignore filters except Period, so the same endpoint returns `counts` for the period and the filtered `projects`/`total_matching`. The web must stop using `data.projects.length` for any headline number.

Web-only fallback if the backend is not ready: show the headline as "At least 9 of 50 loaded projects are at risk" with "Showing 50 of 251". Not recommended: it is honest but hard to read.

## 7. Implementation plan

| File | Change |
|---|---|
| `service/circleai/portfolio.py` | `counts` and `at_risk_top` over the full set before `MAX_PROJECTS`; keep `total_projects`; `owners` list. |
| `service/circleai/api.py` | Pass filters (state, owner, period) to `project_rows`; no new route. |
| `planning/api` types (the `Portfolio` type used by `usePlanning`) | Add `counts`, `at_risk_top`, `owners`. |
| `planning/ProjectsSummary.tsx` (new) | The block: headline, bar, legend buttons, names row, key results meter. Props: `counts`, `names`, `period`, `kr`, `value` (health filter), `onChange`. Skeleton and error variants in the same file. |
| `planning/ProjectsPage.tsx` | Replace the `<section aria-label="Where the workspace stands">` (lines 149-161) with `<ProjectsSummary>`; lift health filter into state next to `view`; delete `projectLine` use for the headline; move `PeopleFilter` into the filter bar; count line and "Load 50 more" at the list foot; drop `data.truncated` header line. |
| `planning/PeopleFilter.tsx` | Becomes a labelled dropdown ("Owner: Anyone"); options from `owners`. |
| `planning/common.tsx` | `PageHeader`: count pill rule (hide at 0, pill style 20 px grey); optional `counts` prop per page if Decisions gets an API count. |
| `vi.ts` and `i18n` strings | New keys: headline variants, "Highest rank at risk", "{n} more", "Load {n} more", "Showing {a} of {b}", health words; Vietnamese covered by `vi.coverage.test.ts`. |
| Boards and docs | `Projects-portfolio-1440` must drop its 7 stat cards in favour of this strip (Q3). |

Order: (1) backend counts and the web types, (2) `ProjectsSummary` behind the existing page, (3) filter wiring and paging, (4) PeopleFilter move, (5) tab pill rule, (6) phone pass and Vietnamese strings.

Effort: about 4 days with the backend, tests and phone pass (1 day backend and measure, 1.5 days component and states, 0.5 filter wiring, 0.5 PeopleFilter and tab rule, 0.5 phone and strings).

## 8. Tests

- Web unit (`ProjectsSummary.test.tsx`): headline variants (some, none, empty); the legend buttons set and clear the filter; zero count disabled; names row hidden at 0 at risk; "34 more" applies the filter; counts come from `counts`, not from `projects.length` (test with 3 rows and `counts.total` 251).
- `ProjectsPage` tests: "Showing 50 of 251" at the foot only; Load more appends a page with filters kept; header numbers do not change when a filter is set; owner filter lists owners not in the first page.
- `PageHeader` test: pill only when count above 0; Projects tab never shows one.
- Service (pytest): `counts` equal the row states for a seed of 251 projects with private ones excluded for a non-member; `at_risk_top` order equals rank order; counts ignore the cap; counts respect Orbit scope (a member and an outsider differ).
- Playwright on the Pi (`UX test 2026-12-26 header ...` names, read-only): headline equals the API total; clicking At risk filters; no horizontal scroll at 390 and 768; no console errors (helpers already fail on them); screenshot compared by eye with the board.
- Accessibility: bar has a text alternative; buttons have names with counts ("At risk, 36, filter"); focus ring visible; 44 px targets on touch.

## 9. Not verified

- The live page in this pass (judged from the code and the owner's screenshot). Real totals for on track, at risk and done across all 251 projects: unknown; the boards use samples (203, 36, 12). The screenshot gives only the first 50 (41 on track, 9 at risk).
- Whether `state` can be computed for 251 projects fast enough (needs measuring on the Pi).
- Whether the Decisions tab has an API count of open items.
- Competitor product behaviour was not re-opened; the notes above are from earlier reviews and general knowledge, marked as such.
- Rendering used a plain headless Chromium (no `support.js`, no Google Font fetch guaranteed), so font metrics may differ by a pixel from the app.

## 10. Owner questions

1. Is the headline "36 of 251 projects are at risk" (the decision) right, or do you want the portfolio sentence "251 projects. 239 on going, 12 done." first? Recommendation: at risk first, because it is the thing that needs action; the other numbers sit in the legend and the filter bar.
2. Do health segment counts include Done projects in "of 251"? Recommendation: yes, the total is every project the reader can see; at risk and on track count only on going ones.
3. Drop Private, Average progress and Tasks overdue from the header (the portfolio board's stat cards)? Recommendation: yes; keep Private as the Access filter and Tasks overdue in Workload.
4. May the backend compute counts over all projects on each load (about one extra pass over 251 rows)? Recommendation: yes, with the `_WORK` cache and a measurement on the Pi first.
5. Should Decisions get a count pill when decisions wait for the reader? Recommendation: yes if the API has it; otherwise leave Insights as the only pill.
6. Should the key results meter stay on this page? Recommendation: yes, it links to Objectives and costs one line; hide it when the period has no key results.

## 11. Critic pass (own)

- "Counts that never change with filters will confuse people." Kept, with the count line directly under the filter bar saying what matches, and the selected legend button showing the health filter. A header that changed with every filter could not state the workspace total.
- "Two at-risk names are arbitrary." They are the two highest-ranked, so they match the first at-risk rows of the list; the label says "Highest rank at risk".
- "A bar adds decoration." It carries three numbers as proportion and doubles as the filter; it is 8 px tall and replaces a whole sentence.
- "Backend work for a header." Without it the numbers stay wrong (PH01). A web-only fallback exists but is worse.
- "At risk in amber on 8 px is hard to see." Colour is never the only signal: icon and word in the legend, count in digits, aria-label on the bar.
