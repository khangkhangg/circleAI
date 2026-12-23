# Modern UI plan, from the project Home review

23 Dec 2026. Page: `/projects/01a27dc7-.../home` on the Pi (build 6313c1a, 1440 px). Picture: `shots-pi/2026-12-23-home/home-1440-pi.jpg`. References: `ref-walbox.jpg` (walbox.teasted.com, read in Neo) and `ref-linear.jpg` (linear.app/features). Notion and Linear details beyond those two pages are from general knowledge and not re-read today: mark "not verified".

## 1. What is wrong on this page (measured)

| # | Finding | Evidence |
|---|---|---|
| HM01 | **Expanding a milestone shows nothing when it has no features.** "PW sim Brief" (9 tasks, open) and "PW sim Create" (6 tasks, clicked open in Neo) show no rows below. | `home/HomePage.tsx` line 242: the "N tasks with no feature" summary renders only when `isOpen && alone.length && group.features.length`. With zero features the whole body is empty. |
| HM02 | **Even when it shows, "detail" is one count line.** Tasks with no feature are never listed, and a feature row has no chevron: it opens the feature page, its sub-tasks never show inline. | HomePage.tsx 231-247, 322-325. |
| HM03 | **Columns do not line up between sections.** Milestone names start at x 819 (after a chevron), Final finding names at x 772. Bars start at x 1633 (milestones) and x 1402 (Final finding). The state chip is left aligned in one list and centred by width in the other. Value cells `0 / 5`, `104 / 100`, `Check-in 16 Dec` sit at three different x. | Picture. Two grids with different templates: `ROW_GRID` (`home/layout.ts`) vs the Final finding rows. |
| HM04 | **Text sizes are not one scale.** 20/600 is used for the project title, the headline and the launch line (3 roles, same size). Section titles are 16/600, but their side notes differ: "0 of 5 done" 14 grey, "So far" 16 dark, "0 in, 0 out" 16 grey. Row text is 14, meta 13, chips 12. | `evaluate_in_page` count: 12/500 x13, 13/400 x15, 13/500 x4, 14/400 x17, 14/500 x6, 16/400 x1, 16/600 x4, 20/600 x3. |
| HM05 | **No hierarchy in the header.** Title, headline and launch date compete at the same size and weight. | Picture. |
| HM06 | **Dated look:** every list is a bare ruled row with a thin outline progress bar, blue underlined links in the middle of the page, outline buttons everywhere, no card or tile for the things that need attention. | Compare with `ref-walbox.jpg`. |

## 2. What modern products do (read today, own words)

- **walbox (CRM template, read in Neo):** Geist type, 14 to 16 px body on a warm off white (#FAFAF9), 1 px light borders (#E5E6EA) and white surfaces, almost no shadows. Small uppercase section labels (WORKSPACE, PROJECTS), counts in round grey badges, a one line muted sentence under each page title ("You have 8 tasks due this week..."), an "attention" strip of cards with an icon tile, a status dot and label, one action link with an arrow. Task rows show the title and under it a coloured square plus the project name, with the due date as a small chip at the right. Pill shaped controls, black primary button.
- **Linear (features page):** dark and light themes with very small type, one icon per state, pills for view tabs, side panel with property list (status, priority, owner as icon plus value), breadcrumb header with a star and "..." menu, command bar as the main way to act.
- **Notion / Linear lists (not verified today):** grouped lists with a count and a collapse chevron, one fixed row height (about 32 to 40 px), hover reveals actions, inline edit, status shown by an icon, not a tinted chip.

## 3. Components to build or fix

All use design tokens only (the token test bans arbitrary Tailwind values).

1. **DataRow and RowGrid.** One grid template shared by header, group rows and child rows (we already did this for Objectives: `KR_COLS`, `kr-cols` in `index.css`). Fixed widths for date, progress, count, state and menu cells, name takes the rest. Replace `ROW_GRID`, the Final finding rows, Objectives rows, Insights rows. Rule: same x within 1 px at 1440, 1024, 390.
2. **TreeRow (expandable).** Chevron, icon, name, then cells. Children indent by one step (24 px) and use the same cells. Used for milestone to feature to task. Always shows its children when open, or a quiet "No tasks yet" with an Add button. This fixes HM01 and HM02.
3. **StatusIcon and ProgressRing/Bar.** One icon set for states (not started, in progress, at risk, done); chips only for At risk and Off track. Thin bar 4 px, ring for counts. Replace tinted chips on every row.
4. **SectionHeader.** Title 16/600, count in a round grey badge, one muted note, actions at the right. One component for Milestones, Final finding, Scope, Objectives and value, Decisions.
5. **PageHeader.** Title 20/600, one muted sentence under it, key facts as property chips (Launch date, At risk, Owner), not a second 20 px line.
6. **AttentionStrip.** Cards with icon tile, status dot and label, one sentence, one action. Replaces the blue "PW sim Reach the target audience" link line and the "At risk" row of text. Max 3 on a phone with "See all".
7. **PropertyChip and PropertyList.** Used in side peek and headers: icon, label, value, click to edit.
8. **SidePeek.** Already started in Objectives and Board: one shared shell (expand, close, autosave, Esc).
9. **EmptyState, Skeleton (page shaped), Toolbar and FilterBar, KeyHint.** Small shared pieces so every page does empty, loading and keys the same way.

## 4. Type scale and spacing rule

| Role | Size / weight | Where |
|---|---|---|
| Page title | 20 / 600 | one per page |
| Section title | 16 / 600 | SectionHeader |
| Body, row title | 14 / 400 | rows, buttons |
| Meta, cell values | 13 / 400, muted | dates, counts, notes |
| Label, chip, badge | 12 / 500 | chips, column headers |
| Numbers | tabular nums, same size as their row | all |

Rules: a role never changes size between pages. Row height 40 px (fine pointer) and 44 px touch. Section gap 32 px, header to first row 8 px. Borders 1 px, shadow only for floating things (menus, drag lift, side peek). Muted text colour for meta only, never for the main value.

## 5. Build order

| Slice | What | Size | Tests |
|---|---|---|---|
| 1 | Fix HM01 and HM02 now: TreeRow shows features and the milestone's own tasks, feature row expands to sub-tasks, empty body text | small to medium (HomePage.tsx, layout.ts, a new TreeRow in components) | milestone with 0 features lists its tasks; feature row expands; counts match |
| 2 | RowGrid shared by Milestones and Final finding (HM03) | small | x equal within 1 px (Playwright), source test for one template |
| 3 | Type scale and PageHeader (HM04, HM05) | small | a test that lists the allowed font-size classes per role |
| 4 | SectionHeader, StatusIcon, ProgressBar restyle | medium | snapshot of icons, chip only for At risk and Off track |
| 5 | AttentionStrip on Home, then Projects and Insights | medium | permissions per role, 390 px top 3 |
| 6 | Roll out RowGrid and TreeRow to Projects, Timeline list, Insights, Decisions, Inbox lists | large, one screen per slice | the circleai-ux-test rows C39, C67, C81, C93 per screen |

Order of screens: Home, Projects, Roadmap and Timeline lists, Docs lists, Inbox. After each slice: deploy to the Pi, run the circleai-ux-test rows above with Playwright and Neo, and compare the picture with the board.

## 6. Not verified
- Notion and Linear row, collapse and hover behaviour: from general knowledge, not read today.
- Mobile layout of the Home page was not photographed today (390 and 1024).
- The 93-rule run was not done for this page; this review measured alignment, type sizes and milestone expand only.
