# Panels, work: what feels dated and the fix

Review of 2026-12-23 pictures in `docs/build/shots-pi/` (uxA, uxE) and the code in `base/apps/web/src/features/circleai/work`. I did not open the Pi. The 13 boards are `Panels-work-*.dc.html` in this folder. Names and numbers match the Workload boards (Tomas Silva 6 of 10 pts, Aiko Mori 11 of 10).

Measured values come from the pictures at 1440 wide. Where a picture could not show a state (hover, drag), the row says "not seen".

| Panel | Problem | Fix | New component |
| --- | --- | --- | --- |
| Task page, as panel (`uxE/pw-late-tasks-peek-open.png`) | Properties sit in one wrapped line (Owner, Milestone, dates) with boxed selects. No key hints. Description and breakdown fight for 2 columns at 440 px | One column of 32 px rows, label 104 px, value right, key on hover | Property list |
| Task page header | Back arrow plus breadcrumb, but no prev or next, no N of M, no copy link or pin | Breadcrumb header with J and K arrows | Breadcrumb header |
| Panel width | Fixed 440 px, cannot widen to read a long description | Drag edge 360 to 640 px, pin to keep open | Split pane |
| Comments and activity | "Show activity (1)" is a hidden toggle. Comment box is a small 2 line box with a ":)" button | One feed, day groups, one line events, bubbles only for words, filter All, Comments, Changes | Activity feed |
| Work list context menu (`uxE/pw-late-tasks-row-contextmenu.png`) | Good keys in the menu, but 2 columns of chevrons and no search | Same menu becomes the command picker, typing filters | Command picker |
| Pickers (owner, status, due) | Owner list shows names only. No load, no Recent in the live build I saw | Rows show load (6 of 10 pts) with a warning chip over capacity | Command picker |
| Board (`uxA/04-work-board-1440.png`) | Cards show a bare circle, title and plain text. No hover actions (not seen), 1 blocked column missing, 17 cards in Backlog with 3 empty columns | Quick actions on hover and focus, avatar stack, blocked chip, split-pane peek beside the board | Avatar stack, Split pane |
| Select bar | Fixed bar at the bottom edge, plain buttons | Dark floating bar, keys on actions, batch toast with Undo | Floating action bar, Toast |
| Loading (`uxA/02-projects-skeleton`) | Blank or skeleton for up to 35 s, new rows wait for the server | Skeleton after 150 ms, optimistic row with a pending look | Skeleton and optimistic row |
| New task dialog (`uxE/pw-keys-08-new-task-dialog.png`) | Row of 8 pill buttons, "Create more" toggle is small and gray | Keep, group less used pills under More. Create more gets the key hint | Key hint |
| Phone 390 | Panel is a cramped column | Full height sheet, chip row, pinned comment bar. Pickers become bottom sheets, rows 48 px | Same set, touch sizes |

## Top 10 changes by impact

1. Property list with inline edit and hover key hints (task panel, page, card peek). Fixes the first thing people see.
2. Command picker for every property, with load per person. Ties to Workload.
3. Activity feed with day groups and filter.
4. Floating action bar with batch Undo toast.
5. Split pane with drag width and pin.
6. Board card quick actions and avatar stack.
7. Breadcrumb header with J, K and N of M.
8. Optimistic rows and skeletons, so no screen waits.
9. Phone sheets: panel sheet, picker sheet, pinned comment bar.
10. Key hints everywhere an action has a key, hidden on touch.

## Components, 10, with anatomy and states in `Panels-work-components-1440`

Property list, Command picker, Split pane, Activity feed, Floating action bar, Avatar stack and filter chips, Skeleton and optimistic row, Toast with undo, Breadcrumb header, Key hint. All use existing tokens (4 px grid, radius 6 and 10, 120, 200, 320 ms). No new token. One new value: the dark ink bar uses `--text` as fill.

## Not looked at

Hover, drag and the real panel at 1024 (no picture found). Dark theme. Vietnamese strings. The boards were checked with headless Edge on a copy without the canvas runtime, because `support.js` is not in this folder, so look at them once in the canvas. Invented values: all names and counts come from the Workload boards, task titles MER-10 to MER-15 and the 2 days late chip are made up.
