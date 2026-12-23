# Board card and drag: look and feel (23 Dec 2026)

Page: `/projects/<id>/work?view=board`. Code: `features/circleai/work/BoardView.tsx` (columns, drag) and `components/work.tsx` `BoardItem` (card). The other board, `features/tasks/components/TaskBoard.tsx` (Tasks page), is far richer and is the model to copy from.
Pictures: `docs/build/shots-pi/2026-12-23-board/` (Pi, 1440 and 390). Numbers: `numbers.json` in the same folder. Spec: `e2e/playwright/zz-board-drag.spec.js`.

## What is dated, measured

Card at rest: 224 x 70 px, padding 8px, radius 6px, 1px border rgb(228,228,223), white, no shadow. Title 14px/400. Column: 240 px wide, radius 8px, 8px padding, gap 8px.

1. Pressed and mid-drag look the same as rest. Measured: opacity 1, no shadow, no transform, transition "0s all". The only drag feedback is the browser's ghost picture (HTML5 `draggable`, `setData`). Nothing marks the card that stays behind.
2. No drop placeholder. A dropped card has no gap, line or slot showing where it will land. The code only moves between columns (`onMove(task, statusId)`), never reorders inside a column, so the position is not under the user's control.
3. Column highlight is missing. Over a column the column background is rgb(245,245,242) with no ring and no tint, which is the same as rest (picture `overcolumn-1440.png`).
4. No settle animation. After a drop the card appears in the new column at once (transition 0s).
5. Hover is only a grey fill (rgb(238,238,234)), no lift. The pointer is `pointer` for the whole card, not a grab hand, and nothing says the card can be dragged.
6. Cancel with Esc: no visible state either way, because there is no drag state in React at all.
7. Keyboard: Space on the card title opens the status menu (picture `keyboard-space-1440.png`). That works but it is not a keyboard drag: no pick up, arrows and drop. TaskBoard has arrow keys across columns, BoardView has none.
8. Touch at 390 px: the long press shows only the grey pressed fill (picture `longpress-390.png`). HTML5 drag does not start on touch in most browsers, so a phone user moves a card only through the status menu button.
9. Card density: with 0 properties a card is still 70 px, with a long title 170 px. The "Done keeps 4, others 30 then Show more" cap works (30-card column shows a cap), but there is no auto-scroll while dragging near an edge, and no scroll inside a column during a drag was checked (see limits).
10. Side peek (`?task=`): opening a card shrinks the board and wraps the toolbar to a second row (picture `peek-1440.png`), so the columns jump down 40 px.

## Compare (public docs, own words, read 23 Dec)

- Linear (https://linear.app/docs/board-layout): cards drag between columns with the mouse and stay where dropped. A card can be dropped into a hidden column. Keyboard: Option/Alt + Shift + Up or Down sends a card to top or bottom, Space peeks. Order follows the list order.
- Notion (https://www.notion.com/help/boards): click, hold and drag to move within and across groups, and drag column headings to reorder. Card shows properties the user picks. Lift, ghost and drop line looks: not verified.
- Jira (https://support.atlassian.com/jira-software-cloud/docs/what-is-a-jira-software-board/): the page only says cards move between columns and shows swimlanes. Issue type icon, key, avatar, drop zone looks: not verified.
- Look of the lift, shadow and drop line in all three: not verified from docs, only from general product knowledge.

## Target spec

1. Anatomy: status icon, title (2 lines, then cut), one meta row (Sev chip, due, subtasks), avatar bottom right. Width fills the column, min height 56 px, padding 10px, radius 8px.
2. Hover: border darkens one step, no fill change. Cursor `grab`. Pressed: cursor `grabbing`.
3. Lift: the dragged card follows the pointer as an overlay, 1.02 scale, rotation 0 (no tilt), shadow `0 8px 24px rgb(0 0 0 / 0.12)`, opacity 1. The source slot stays as a dashed outline at 40% opacity.
4. Placeholder: a 2px primary line or an empty slot of the card height at the insert position, cards below move down in 150 ms.
5. Column highlight: ring 1px primary at 40% and a 4% primary tint on the whole column; empty column shows "Drop here".
6. Settle: card eases into the slot in 150 ms. Cancel (Esc or drop outside) returns it in 150 ms.
7. Reduced motion: no scale, no tilt, no slide; only the line and the highlight.
8. Touch: long press 250 ms starts a drag, haptic-free, page does not scroll during the drag, edge auto-scroll at 48 px from the edge. The status button stays as the sure way.
9. Keyboard: Space picks up, arrows move across columns and rows, Space drops, Esc cancels; a live region says "Moved to In Progress, position 2 of 5".
10. Peek open: keep the toolbar on one row.

## Where our code does it, and the work

| Item | Where | Size |
| --- | --- | --- |
| Drag state, overlay, placeholder, in-column order | `BoardView.tsx` plus a drag hook; reuse `useGroupDrag` and `BoardZone` from `TaskBoard.tsx` | L, 3 to 4 days |
| Card anatomy, hover, pressed | `BoardItem` in `components/work.tsx` | S, half a day |
| Column highlight, empty "Drop here" | `BoardView.tsx` section classes | S |
| Keyboard drag and live region | new hook, reuse `focusAdjacentColumn` | M, 1 to 2 days |
| Touch long press and auto-scroll | drag hook | M, 1 to 2 days |
| Toolbar wrap with peek | `WorkPage.tsx` | S |
| Tests | `BoardView.test.tsx` plus `zz-board-drag.spec.js` | M |

Cheapest big win: render `TaskBoard` for this page too, since it already has placeholder, virtual lists, keyboard and group drop, instead of growing the 70-line `BoardView`.

## Not tested

Real drag pictures: headless Chromium here does not show the native drag ghost, and the Playwright drop did not move a card (Todo stayed at 2), so overlay, drop and settle were judged from code and numbers, not pictures. The circleai-ux-test rules C81 to C92 and C01 to C30 were not run as a skill; the numbers above are my own reading of them. Auto-scroll and reduced motion not tested.
