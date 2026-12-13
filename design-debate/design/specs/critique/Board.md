# Board critique

Orbit values come from `TaskBoard.tsx`. Ours come from headless Edge renders. Drag and hover are compared from source.

## 1. Blocker: two different boards
`Tasks-board-1440/1024` are flat rows with 1 px dividers, other filters and no trays. Both are in `canvas.json`, against D95, D115 and `WorkViews.md`.

Fix: remove them from the canvas.

## 2. High: cards are too tall
Ours measure about 121 px with a 1-line title, so To do shows 6 cards. The 44 px status button sets line 1.

Fix:
- Card: padding 10px, gap 7px, about 90 px high.
- Line 1: 20 px high. The status button stays 44x44 with margin -12px.
- Title: 13/18px, weight 500, 2 lines at most (now 14/20).
- Meta: 12/16px.
- Avatar: 20 px (now 24).
- Cards: 7 px apart (now 8).

## 3. High: overdue adds a line
"Tue 1 Dec" and "Overdue 2 days" both show. `WorkViews.md` says overdue words replace the date.

Fix: one 18 px chip in the date's place.

## 4. High: 1024 hides 2 columns
Nothing shows that Blocked and Done exist.

Fix: `grid-auto-columns:264px`, gap 12px, padding-left 12px and no right padding. Blocked then shows about 180 px.

## 5. Medium: meta row
Feature names are cut ("Booking form and co...") because the date is pushed right.

Fix: left-pack with `flex-wrap:wrap; gap:4px 12px`. Add a 12 px calendar icon before the date, as Orbit does.

## 6. Medium: heavy chips and toolbar
Dark `#85857F` outlines on AI, "Waits on", "Blocks" and toolbar buttons make ours busier than Orbit.

Fix:
- Chips: 18 px high, `1px #E4E4DF`, radius 999px, padding 0 7px.
- Filter, Display, Select: borderless, 32 px (44 at 1024), pushed right with `margin-left:auto`.
- View menu and layout switch: `#E4E4DF` edges.

## 7. Medium: column headers and spacing

| Part | Ours | Fix (Orbit) |
|---|---|---|
| Header text | 14px/600, dark | 12px/600, `#5C5C56` |
| Count | beside name | `margin-left:auto`, weight 400 |
| Header icon | 16px | 14px, gap 7px |
| Tray padding | 0 8px 8px | 0 7px 7px |
| Column gap | 16px | 12px |
| Board side padding | 24px | 12px |

Keep the "+" and all 4 columns at 1440.

## 8. Medium: clipped bottom
Trays stop 16 px short of the screen, so cut cards look empty.

Fix: `padding-bottom:0`, tray radius 6px 6px 0 0.

## 9. Medium: interaction states missing
Build `workboard-drag-1440` with:
- Hover: `translateY(-1px)`, shadow `0 4px 6px rgba(27,27,24,.08)`, darker border.
- Dragged card: dashed border, 35% opacity.
- Drop slot: 1px dashed `#2F56C8` at 40%, fill at 10%, at least 44 px.
- Target tray: 1px inset ring.
- Empty column: "No tasks", 72 px high, 12px.

## 10. Low: left edges
Title and status icon are 3 px out. Item 2 aligns them.

## Not copied
Coloured status icons, project dots and labels stay out (design system, D119).
