# Walbox review: what makes it feel modern, and what CircleAI can take

23 Dec 2026. Source: the public marketing page https://walbox.teasted.com/ and the full demo app at https://walbox.teasted.com/preview/ (screens opened by their address, no sign-in, nothing bought or downloaded). Read in Neo with computed styles. Pictures: `docs/build/shots-pi/2026-12-23-walbox/` (20 files, taken in Neo, only my own). All text below is in my own words. Viewport was 1748 CSS px wide, so measurements are CSS px.

Screens walked: marketing page (hero, audiences, carousel, feature tiles, pricing, FAQ), demo Overview, My tasks, Inbox, All projects, Board, Timeline, Calendar, Members, Reports, AI Assistant, Settings (modal), command search, notification popover, collapsed sidebar. Plan: extends `docs/build/MODERN-UI-PLAN.md` (read first, not repeated).

## 1. Design language in 10 lines

1. Quiet neutrals: canvas `#F5F5F7`, white panels `#FFFFFF`, 1 px hairlines (`#EBEBE6`), near-black ink `#14151A`. Colour only means status.
2. One font, Geist, for the app. A serif display face (Faculty Glyphic) only on the marketing page.
3. Four text sizes do the whole app: 24 page title, 17 card title, 14 body, 13 small. 12 for chips. Nothing else.
4. Every panel is a card: 14 px radius, 1 px border, no shadow. Shadows are kept for menus, popovers and hover lift.
5. Pills for anything you click or filter (999 px radius); black pill for the one primary action per page.
6. Each page opens with a title and one muted sentence with live numbers ("You have 5 tasks due this week, and 2 projects need your attention").
7. Status is a small coloured dot plus a word on a grey chip; progress is a thin bar; load and health use segmented bars.
8. Rows are dense but calm: title, a coloured square plus project name under it, then fixed-width cells (priority, subtasks, comments, due chip).
9. Motion is short and quiet: 0.17 s colour changes, 0.2 s card shadow, a 5 px rise on appear, press scales to 0.97. All of it is switched off for reduced motion.
10. An AI strip is part of the layout, not a separate product: attention cards, suggestion chips, and an input bar that sits in the Overview card.

## 2. Token table (measured)

| Group | Value |
|---|---|
| Canvas / surface / subtle / muted / selected / track | `#F5F5F7` / `#FFF` / `#FAFAF9` / `#F2F2F4` / `#EBEBED` / `#E8E8EB` |
| Ink / secondary / tertiary / inverse | `#14151A` / `#5C5E69` / `#A3A5AE` / `#FFF` |
| Borders | default `#EBEBE6`, subtle `#F0F0EE`, strong `#E3E3E0`, control `#E8E8E3`, input `#C9CAD0` |
| Status | success `#12A66A`, warning `#E8A020`, danger `#D92D20`, neutral `#A3A5AE`; text success `#0E7A4E`, text danger `#D92D20` |
| Project dots | blue `#3B82F6`, pink `#E5487F`, violet `#7C5CFF`, green, amber |
| Heat scale (5 steps) | `#F2F2F4`, `#C9EFDB`, `#86D8AD`, `#2FB37A`, `#0E7A4E` |
| AI accents | violet `#B7A3FF`, peach `#FFC4A3`, sky `#9FD0FF`, glow `#EBE3FF` |
| Dark theme | surface `#292C32`, canvas `#202227`, ink `#EEF0F4`, borders `#3A3E46`; the same token names, swapped in one attribute |
| Radii | card 14, large surface 16, row item 12, button 10, chip and icon button 999 |
| Shadows | xs `0 1 2 #0000000A`; menu `0 12 32 -8 #0000001F`; lift `0 6 18 -6 #14151A21`; product `0 12 40 #14141A1A` |
| Type | 24/600 page title (line 32), 17/500 card title (28), 14/400 body (20), 13/500 button and small (18), 12 chip. Tracking -0.015em on titles |
| Heights | page title block 58, button 34 to 35, icon button 36 (28 small), nav item 34, sidebar 247 wide (72 collapsed), search pill 36 |
| Gaps | workspace gap 18 (16 on small), card padding 16 to 22 by 18, section gap 20 |
| Icons | 14 to 18 px line icons, one stroke weight; avatar 28 to 36 round |
| Focus | 2 px solid ink outline, 2 px offset on every focusable item |

## 3. Motion table (read from stylesheet rules and `getAnimations()`)

| Thing | What moves | Time and easing | Trigger |
|---|---|---|---|
| Buttons, icon buttons, nav items, rows | colour, background, border, shadow, opacity | 0.17 s `cubic-bezier(0.2,0.75,0.25,1)` | hover, focus |
| Primary button | opacity 0.85 on hover, scale 0.97 on press | same curve | hover, active |
| Small controls (icon btn, pills, tabs, pop options) | scale 0.965 on press, press time cut to 75 ms | 75 ms | press |
| Inbox thread row | scale 0.99 on press | 0.17 s | press |
| Project card | shadow grows to the lift shadow | 0.2 s ease | hover or focus inside |
| Task row | opacity (done fades) | 0.16 s ease | checkbox |
| Checkbox tick | mark scales 0.8 to 1 and fades 0.55 to 1 | 0.18 s ease-out (`walbox-tick`) | check |
| Calendar chip | 1 px ring in event colour | instant | hover |
| Appear (messages, lists, popovers inside) | rise 5 px and fade in | 0.18 to 0.22 s (`walbox-appear`) | open or tab change |
| Dialog and sheet backdrop | fade in | 0.2 s ease-out (`walbox-fade`) | open |
| Skeleton | a light band sweeps across | 1.4 s ease-in-out, loop (`shimmer`) | loading |
| Sidebar collapse | width 247 to 72, labels hide, badges become dots, sprint card becomes a ring with "S14" | 0.2 s `cubic-bezier(0.4,0,0.2,1)` | toggle |
| Notification popover | card of 380 px, 16 px radius, menu shadow, tabs All / Mentions / Assigned with counts | no animation on the card itself (appears at once) | bell click |
| Command search | the search pill grows into a panel with type chips (All, Projects, Tasks, People, Files), first row highlighted, enter key hint | instant, no animation seen | Ctrl+K |
| Live dot (marketing) | spin, halo and ping | 3.2 s and 1.6 s linear, loop | always |
| Reduced motion | all transitions 0.01 ms, animations once, skeleton sweep off | | `prefers-reduced-motion` |

Not tested (Neo cannot do these): drag a board card or table column (a column handle exists, `cursor: grabbing` on press), touch, swipe on the attention carousel, hover lift (the hover rule exists in the stylesheet; a live hover did not register in Neo), number count-up (none seen in the first second after load), dark theme toggle (tokens read, not clicked). The marketing page scroll-reveal and tab hover were seen in pictures only.

## 4. Component catalogue with CircleAI mapping

CircleAI already has `components/ui` (button, badge, tabs, tooltip, popover, command, skeleton, empty, progress, avatar, dialog, table) and `features/circleai/components` (SectionTitle, PageTitle, panelHead, groupHeader, milestoneRow, featureRow, rowChips, statusSlot, states, labels, okr, ItemMenu) plus `palette/Palette.tsx`, `shell/Sidebar.tsx`, `work/BoardView.tsx`, `work/TimelineView.tsx`, `work/MyTasks.tsx`.

| # | Walbox component | Anatomy, sizes, states, motion | CircleAI file today | Change and size | Risk |
|---|---|---|---|---|---|
| 1 | App shell and sidebar | 247 px rail on white, section labels in small caps (WORKSPACE, PROJECTS, TEAM), 34 px items with icon, count pill, red badge for unread; active item grey fill; bottom sprint card; collapses to 72 px icon rail with dots and a progress ring | `shell/Sidebar.tsx`, `Rail.tsx`, `sidebarData.ts` | Add count pills and the collapsed ring card; sizes and labels only. Small | Vietnamese labels are longer: test at 247 px |
| 2 | Page header | 24/600 title, one muted sentence with numbers, actions at the right (ghost filter, black primary) | `components/PageTitle.tsx`, `home/homeHeader.tsx` | One header with a `summary` line (plan slice 3). Small | Keep one sentence only |
| 3 | Attention strip | Card with title and "Updated" time, 1 / 5 pager arrows, cards with icon tile, status dot and word, one sentence, one muted sentence, an action link with arrow; "Try" suggestion chips below | none (plain link line on Home) | New `AttentionStrip` fed by the existing at-risk data (plan slice 5). Medium | Needs a real source, not static copy |
| 4 | Stat tile with sparkline | Label, icon top right, big number 24, one muted line (red for overdue, green for gain), 60x30 sparkline | `home/ScopeCounts.tsx`, `okr.tsx` stat parts | `StatTile` for Home, Projects, Insights. Small to medium | Sparkline needs history data |
| 5 | Task row (card list) | Square checkbox, title 14, under it a coloured square plus project name 13 muted; right side: priority dot and word, subtask count, comment count, due chip; group labels OVERDUE 2, TODAY 2, UPCOMING 5 in small caps red/grey | `work/MyTasks.tsx`, `components/rowChips.tsx`, `layout.tsx` | Fixed-width cells through the shared RowGrid; due chip red when overdue. Medium | Row height must stay 40 or 44 |
| 6 | Tabs with count pills | Underline tabs "All 12 / Today 2 / Upcoming 5", count in a round grey chip, black chip when active | `components/ui/tabs.tsx` | Add `count` slot to tabs. Small | None |
| 7 | Pill filter bar and segmented control | White pills with label and value ("Project All", "Assignee Anyone"), grey track segmented Grid / List, Week / Month / Quarter | `work/savedViews.tsx`, `ui/toggle-group.tsx` | Style pass, shared `FilterPill`. Small | Mobile wraps |
| 8 | Project card | Folder icon tile, name, one muted line, status chip, 4 px bar, percent, avatar stack, task count, due date, "..." menu; hover lift | `planning` project list, `home` cards | New `ProjectCard` with grid and list switch. Medium | Many data fields exist already |
| 9 | Board column and card | Column with dot, name, count, plus and menu; card shows project dot and name, priority dot and word, title, an amber "No updates in 3 days" chip, avatars, subtask and comment counts, due chip (red if late); "Add task" at column foot | `work/BoardView.tsx`, `docs/build/BOARD-DRAG-UX.md` | Restyle card and column head; keep owner-approved drag spec. Medium | Do not break drag tests |
| 10 | Timeline (Gantt) | Month header, "Today" black pill on a vertical line, striped fill for done part, light fill for rest, dashed forecast delay with "+4d", diamond milestones with label, row = dot, name, status text in colour, dates, avatar, percent; hover card with owner, dates, progress, forecast, AI line and "Open project" | `work/TimelineView.tsx` | Add today pill, striped done fill, forecast delay and hover card. Medium to large | Wide screens only; list on phone |
| 11 | Calendar month with day panel | Event chips tinted by project colour, "+1 more", today as black disc; side panel with week strip, hour lines, red "now" line, event cards with Join button, "Focus time" suggestion card | none in CircleAI today | Not now; only the tinted chip and now-line idea for Timeline | Out of scope for product |
| 12 | Data table (Members) | Column headers with drag grips, avatar plus name plus email, role, team chip, status chip with dot, project dots, load bar with percent (red over 100), local time, "..." menu, footer with seats | `components/ui/table.tsx`, planning people tables | Use load bar and status chip in the people table. Small | Privacy: email shown only to admins |
| 13 | Inbox two-pane | Left list: avatar, name, project, time, red unread dot, 2-line preview, type chip (Mention, Risk alert, Assigned); right thread with AI summary box, messages, file chip, status-change line, reactions, reply box with key hint | `inbox/InboxPage.tsx` | Add type chips and the AI summary box. Medium | Needs real summary text source |
| 14 | Report cards | Burndown line with dashed ideal, segmented delivery bar, velocity bars with average line and striped fill, heat-map dots per project and week | `insights` pages | `SegmentBar`, `HeatDots` as small SVG parts. Medium | Chart data shape |
| 15 | Command search | Pill input with key hint; opens a panel below with type chips and rows (colour square, name, meta line, status chip, enter hint) | `palette/Palette.tsx` (152 lines) | Add type chips and meta line; keep keyboard code. Small | Focus trap tests |
| 16 | Popover (notifications) | 380 px, 16 px radius, tabs with counts, day groups (TODAY, YESTERDAY), avatar, text with bold names, unread dot, inline Accept / View buttons | bell in `Header.tsx` | Add tabs and inline actions. Medium | Needs accept action API |
| 17 | Settings dialog | 800 px dialog, left nav (Account: Profile, Notifications, Appearance; Workspace: General, Members and roles, Billing, Integrations, Access), content on the right, Cancel and Save in footer | settings pages | Only pattern for the owner's settings page. Large | Out of scope now |
| 18 | AI chat page | Header with title, recent chats, credits chip, New chat; answer with a small table, numbered steps, action buttons (primary, ghost, text), "Sources" chips, copy and thumbs icons | `circleai` Chat page | Sources chips and action row. Small to medium | Behaviour exists; style only |
| 19 | Toast, skeleton, empty action | Toast with button, shimmer skeleton, empty state with one action | `ui/sonner.tsx`, `ui/skeleton.tsx`, `ui/empty.tsx` | Already close; add shimmer | None |

## 5. Plan: 10 small slices (add to MODERN-UI-PLAN, slices 7 to 16)

| Slice | What | Files | Tests | Size |
|---|---|---|---|---|
| 7 | Page `summary` sentence under every page title, live numbers | `PageTitle.tsx`, `homeHeader.tsx`, pages | one test per page: sentence shows counts | small |
| 8 | Tabs with count pills | `ui/tabs.tsx`, Inbox, My tasks | count shown, black chip when active | small |
| 9 | Press and hover feel: one shared motion token set (0.17 s curve, 0.97 press, 75 ms press time) and the reduced-motion block | `index.css` | source test: reduced-motion rule exists; no arbitrary durations | small |
| 10 | Appear and tick animations (5 px rise, checkbox tick) | `index.css`, checkbox | reduced-motion test; tick class on checked | small |
| 11 | StatTile with sparkline | new `components/StatTile.tsx`, Home | renders number, muted line; sparkline hidden when no history | medium |
| 12 | Task row restyle: project square, due chip red when overdue, group labels | `MyTasks.tsx`, `rowChips.tsx` | overdue chip colour; same x for cells | medium |
| 13 | Board card: "No updates in N days" chip, count row, column head with count | `BoardView.tsx` | chip shows after N days; drag tests still pass | medium |
| 14 | Command search type chips and meta line | `Palette.tsx` | chip filters the result list | small |
| 15 | Timeline: today pill, striped done fill, forecast delay, hover card | `TimelineView.tsx` | today pill at right x; hover card fields | medium |
| 16 | Sidebar: count pills, collapsed 72 px rail with ring card | `Sidebar.tsx`, `Rail.tsx` | collapse keeps badges as dots; labels hidden | medium |

Order: 9, 10, 7, 8, 12, 11, 13, 14, 16, 15. Slices 9 and 10 are first because they cost almost nothing and change the whole feel. Do each on the Pi and check with the circleai-ux-test rows named in MODERN-UI-PLAN section 5.

## 6. Not worth copying

- The serif display font and the 74 px hero: this is a selling page, not a work tool.
- The dotted background and purple glow behind the attention card: pretty, but adds noise to a dense work page.
- Calendar page with meeting Join buttons and focus-time booking: CircleAI is not a meeting product.
- Credits chip in AI chat: no credits in CircleAI.
- Seat and plan footer, Pro plan, billing settings: not our model.
- Fake local-time column for members: only if teams are across time zones.
- Black pill for every primary action: keep our one primary per page rule, but check contrast with our brand colour first.

## 7. Accessibility and reduced motion

- Focus ring (2 px ink, 2 px offset) is global: copy that exactly. It is the biggest accessibility win for little code.
- Status is dot plus word, never colour alone: good. Priority also shows a word. Copy this.
- Grey meta text (`#A3A5AE` on white) has low contrast (about 2.5 to 1). Do not copy tertiary grey for anything the user must read; use `#5C5E69` (about 6.5 to 1).
- Reduced motion rule is complete (transitions 0.01 ms, animations once). Add the same block to CircleAI and a source test.
- Press scale on icon controls must keep a 44 px touch target on touch screens (Walbox icon buttons are 28 to 36 px: too small for CircleAI's touch rule).
- Popovers appear without motion, which is safe; keep them that way unless motion is added with reduced-motion guard.

## 8. What could not be tested

Drag of cards, columns and timeline bars; touch and swipe; a live hover (Neo's pointer did not trigger `:hover`, rules read from the stylesheet instead); dark theme switch (tokens read only); count-up numbers; sign-in flow (not touched on purpose); pricing and Buy links (not clicked). The demo is public but its data is made up, so no real numbers were learned.
