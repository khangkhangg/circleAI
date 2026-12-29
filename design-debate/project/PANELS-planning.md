# Panels audit, planning, quality and decisions

Written 25 Dec 2026. Method: pictures on disk in `docs/build/shots-pi/` (2026-12-22 to 2026-12-23) and the code names under `base/apps/web/src/features/circleai/`. The Pi and Neo were not used. Measurements are read from the 1440 pictures.

Compared against: Linear projects and initiatives, Notion databases, Attio, Pitch.com, Stripe dashboard, Apple HIG (from memory, not re-read today).

## Pictures looked at

| Picture | Panel |
| --- | --- |
| `2026-12-23-3976/objective-panel-1440.png` | Objectives page and objective side panel |
| `2026-12-22-pw/check-in-1024-focus.png` | Check-in page (loading state only) |
| `2026-12-23-b5/release-gate.png`, `2026-12-23-af21/release-coverage.png` | Release gate |
| `2026-12-23-canvas-check/live-home-1440.png` | Project Home with quality block |
| `2026-12-23-board/peek-1440.png` | Task panel on Work board |

## Findings

| Panel | Problem | Fix | New component |
| --- | --- | --- | --- |
| Objective panel (`objective-panel-1440.png`) | The panel is a form. Title sits in a boxed input, Owner, Visible to and Level are 3 outlined dropdowns, and a 100 px empty Comment box and a red Delete sit at the bottom. It shows no progress, so you cannot tell why the objective is At risk. | Lead with progress and the pace line, move fields to flat rows, put Delete in a More menu. | Stat tile, inline editable fields, drawer with tabs |
| Key result rows in list | The state chip says At risk but never why. The numbers (18 of 33) have no pace line or trend. | Pace marker on a bar, and a popover on the chip that says why. | Status pill with popover, progress bar with pace |
| Key result side panel | Does not exist as a detailed view. History of check-ins is only on another page. | Tabs Progress, Check-ins, History, Edit with a sticky Add check-in footer. | Drawer with tabs and sticky footer |
| Check-in page (`check-in-1024-focus.png`) | Loads as 6 grey skeleton rows with no shell hint of what is coming, and takes a full page for one number. | A small sheet with the value, a change chip, three confidence buttons and Next key result, so a Monday round takes 3 keystrokes per result. | Check-in sheet, sparkline with delta |
| Release gate (`release-gate.png`) | 6 flat rows, no total picture, value column starts at different widths, Mark done is a ghost link, and an empty Past decisions block. | A summary bar of segments, check rows that open to show proof, sign-off steps. | Segmented progress, check row with detail, sign-off steps |
| Record go | The picture shows only a disabled "Waiting on Maya Okafor" button. The dialog for record go with open checks was not opened today, so this row describes a proposal. | A dialog that lists what still waits and asks for a reason before it records. | Confirm dialog with reason |
| Decision detail | Panel shows the decision text only. The meeting quote, the checks at the time and the linked release are not together. | Tabs Why, Evidence, Linked, History, with the quote and a clip button first. | Evidence card, comparison card |
| Project card and Portfolio hover card | One line of text and one bar. Quality (bugs, pass rate, gate) is only on Home. | A card with pace, 4 milestone segments, 3 stat tiles and people. | Stat tiles, segmented progress, avatar stack |
| Home Quality block (`live-home-1440.png`) | 4 plain tiles with big grey boxes, 2 of them with no trend. The empty milestones area is a large centred block that pushes Scope below the fold. | Tiles with a line and a delta chip. The empty block becomes a 1 line row. | Stat tile, empty state with first run |
| Task panel (`peek-1440.png`) | Title is 24 px and wraps to 5 lines with no clamp, and property cells are boxed dropdowns in 2 columns. This differs from the flat rows the design system describes in C3. | Clamp the title to 2 lines, flat property rows. | Inline editable fields |

## New components

1. Stat tile with sparkline and delta chip.
2. Progress ring and segmented bar (one segment per week or check).
3. Status pill with popover (why this state).
4. Check row with expandable detail.
5. Sign-off steps.
6. Comparison card (before and after).
7. Inline editable fields.
8. Drawer with tabs and sticky footer (a full height sheet at 390).
9. Palette actions for the open panel.
10. Empty state with guided first run.

All are drawn in `Panels-planning-components-1440.dc.html` with sizes and tokens. They use the colours, 4 px grid, 6 and 10 px radius and 120 ms motion already in `DESIGN-SYSTEM.md`. Each state has an icon and a word, so none relies on colour. No new colour was added.

## Boards

| Board | Widths |
| --- | --- |
| `Panels-planning-key-result-panel` (and `-history`) | 1440, 390 |
| `Panels-planning-check-in-sheet` | 1440, 390 |
| `Panels-planning-release-gate` | 1440, 390 |
| `Panels-planning-record-go-dialog` | 1440 |
| `Panels-planning-decision-detail` | 1440 |
| `Panels-planning-project-card` | 1440 |
| `Panels-planning-components` | 1440 |

## Not looked at

- Roadmap, Insights, Risk register, Test matrix, Context panel and Portfolio timeline panels: no current picture was opened, so there are no rows for them.
- Hover and drag states, since pictures are static.
- Vietnamese text and dark theme.
- 1024 width of the new boards.

## Invented values

All numbers on the boards are made up to match existing boards: Harbor and Finch, Maya Okafor, Daniel Reyes, Priya, build 2.4.1, launch 1 Feb 2027, 18 of 33 tasks, pace line 72 percent, the 62, 71 and 30 percent project bars, the +3 and +10 deltas, and the quote from Daniel. The project card sets for Hotel PMS and Reminder messages are examples. Sparklines are drawn by hand, not from data. Pace line and "Will miss by 5 tasks" are a proposed calculation and are not in the code.
