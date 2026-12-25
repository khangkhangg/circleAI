# Task panel: property block, Walbox critique

Written 25 Dec 2026. Walbox values come from the owner's screenshot of walbox.teasted.com/preview/#tasks/t1 and from the built-in browser (the page content sits in a frame the script tool could not read, so computed styles were not read). Row pitch and label column are read from a screenshot, so they are within a pixel or two.

## Walbox (measured)

- Rows are about 34 px apart. One label column (about 117 px including the gap), and every value starts at the same x.
- Values are plain text with an icon or avatar, no border, no chip. A small up-down mark sits at the right edge.
- Status, Assignee, Due date, Priority and Project are one group under the title, then a rule, then Description.
- The late note is part of the Due value line ("Dec 17 . 1 days late"), not a line under it.
- Edits save on their own and the header says "Save changes".

## CircleAI before

| Row | Problem | Fix |
| --- | --- | --- |
| Status, Priority | Bordered `Button` outline picker, 32 px | Borderless value, hover fill, caret on hover only |
| Owner, Labels | Same boxed picker, own width rules | Same `PropRow` and `PROP_VALUE` |
| Due, Start | `DateField` label `w-24` and hint line `pl-24` under the box | Label column `--panel-label`, weekday note muted on the value line |
| Feature, Milestone | Native `Select`, chevron always visible | `SearchPicker` popover with the same trigger |
| Severity, Environment | Own `h-8` inputs and `w-24` labels | `PropRow` and the same input look |
| Added by | A property row with a comma value | Quiet 12 px footer under the properties |
| Saved | Only after a title edit | Chip in the footer after any inline edit, clears after 1.5 s |

## Rules now

1. One grid: `PropRow` in `work/PropValue.tsx`. Label column `w-(--panel-label)` (6rem), value `flex-1`, row `min-h-9` (36 px), 44 px at width 640 px or less and on coarse pointers.
2. Value trigger `PROP_VALUE`: no border, `hover:bg-hover`, 2 px `outline-accent` on focus, 14 px text, icon or avatar plus text. `Caret` is the only chevron and shows on hover and focus.
3. Every editable row opens a popover: `SearchPicker` for lists, the date popover for Due and Start, `LabelPicker` for Labels.
4. Narrow strip (under 1280 px, no side panel) shows the same list full width, no grid of boxed controls.
5. The shell is unchanged: `WorkPage` already wraps the peek panel in `animate-panel-enter`, and `PanelShell` has no slot for the copy link and open-full-page buttons. Only the property block changed.
6. `PropertyRow` in `components/ui` is untouched, because key results import it.
