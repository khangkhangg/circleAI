# Key result panel: critique and new design

Written 25 Dec 2026. Boards: `Okr-key-result-panel-1440.dc.html` (default and empty), `Okr-key-result-panel-edit-1440.dc.html` (hover, focus, popover, error, menu, composer open), `Okr-key-result-panel-390.dc.html` (phone), `Okr-key-result-motion-1440.dc.html` (motion sheet). Icons are Font Awesome, copied to `design-debate/project/fa/` so the boards work offline. No app code was touched.

## What I looked at, and what I could not

- Walbox, `walbox.teasted.com/preview/#tasks/t1`: the task details sheet, the Status popover, and the stylesheet. I measured computed styles and read the CSS rules. I did not open its other screens (projects, inbox, reports, settings), so what I say about forms, timelines and segmented controls comes from the sheet, the popover and the CSS rules for filter pills and tabs.
- Our live panel: I could not sign in. The pane at `localhost:5275/objectives` shows the sign-in page, and I will not type a password. I used the owner's screenshot (title Interviews held, Not started chip, New value, three-button How sure are you, Note, blue Add check-in, Work that moves this, Edit with bordered fields, plain Delete link) and read the code in `planning/ObjectivesPage.tsx` (`ResultPanel`), `components/overlays.tsx` (`SidePanel`) and `components/labels.tsx` (`ViewSwitch`). The code and the screenshot agree.
- The old Panels audit (`PANELS-planning.md`) listed "Key result side panel" as one row and asked for tabs and a sticky footer. It never measured rows, controls or motion. That is why this panel slipped through.
- Not checked: dark theme, Vietnamese strings, hover states on the live app, focus order with a screen reader.

## The finding that matters most

Our design tokens already match Walbox. `--dur-base` is 170 ms and `--ease-out` is cubic-bezier(.2,.75,.25,1). Walbox uses exactly 170 ms and exactly that curve on every control. We also own `animate-panel-enter`, `animate-tick` and `animate-appear`, which are the same effects as Walbox's `walbox-appear` and `walbox-tick`. The key result panel just does not use any of it. It is built from the plain Input, a bordered toolbar and h3 headings, so it looks like a 2019 admin form even though the system underneath is current.

## 1. Critique, row by row

Walbox numbers come from computed styles on the task sheet. Our tokens are from `index.css`.

| Area | What the panel does now | Why it looks dated | Walbox pattern | Exact tokens for us |
|---|---|---|---|---|
| Hierarchy | Title, chip, thin bar, one grey line, History, composer, Work, Edit, Delete. Order follows how the code grew. | The most used action (check-in) is in the middle. The thing you read first (how far along) is a 6 px bar. | Title 20/28 semibold, then a property block, then content, composer pinned at the bottom. Sheet header is sticky. | Header 56 px sticky. Title `--text-xl` 20/28. Progress block 96 px. Composer pinned. |
| Header | Only Expand and Close icons, no name of where you are. | You cannot tell it is a key result of which objective without reading the page behind. | Header line "Task details, Brand Refresh 2.0" at 13 px grey, save and close at the right, 1 px bottom border. | Breadcrumb 13 px, `--t2`. Actions 32 px (44 on touch). Add a More menu. |
| Density | Edit section uses 5 to 8 stacked bordered fields, each about 32 px plus gaps. | The panel is 70 percent form. Reading and editing look the same. | Property rows 32 px tall, no border, no background until hover. One column of label and value. | Row 32 px, 44 px on touch. Label 96 px (design system C3). |
| Label and field pattern | Label 112 px (`w-28`) on the left, a full bordered input on the right. | Boxed inputs on every row is the old "settings form" look. Label width is 112 here and 96 in the system. | Label 13 px `--t2` left, value is plain text. On hover the row gets `--bg-muted`. A chevron shows only on choice rows. | `.pv` 32 px, radius 6, padding 0 8, hover `--hover`, focus 2 px `--acc` ring. |
| Borders | Every input has `border-control-edge`, the toolbar has borders, History has none. | 8 outlines in one narrow column makes noise and hides the one important button. | One 1 px line under the header and one over the composer. Nothing else is outlined until focus. | Lines `--bd` only on header and composer. Focus border `--bds` plus ring. |
| Type scale | Title `text-2xl`, section heads `text-lg` (Work, Edit) and `text-sm` (History). | Three sizes of section head, and `text-lg` is as loud as the title. | Section label 13 px weight 500, same everywhere. | Section head 12/16 semibold `--t2`, count in `--off`. |
| Status chip | `StatusBadge` next to the name, says At risk, no reason. | Chip with no reason; the pace sentence is 3 lines lower. | Walbox puts status in the property list as a dot plus word, with a chevron. | Keep the chip, 24 px. Put the reason in the progress block: "3 points behind", "Expected 36% today". |
| Progress | `PaceBar` 6 px plus "33% done, 36% expected today" in small grey text. | The headline number is the same size as body text. No sense of trend. | Walbox shows counts as plain stat tiles with a sparkline on the overview (13 px caption, 28 px number). | Progress block `--sunken`, radius 10, padding 16. Number 28/36. Ring 64 px with a pace tick. Sparkline 96 by 32. |
| Check-in composer | Label "New value" (112 px), narrow input, label "How sure are you?", toolbar, label "Note", Add check-in. Button is full colour, left aligned under the form, form sits between History and Work. | Seven things in a column before the button. After a long History the button is off screen. The blue button is the only colour on the panel, so it also shouts when there is nothing to add. | Comment bar: one 38 px pill pinned to the bottom, 14 px padding, top border 1 px. It grows only when used. | Collapsed pill 40 px, radius 10, `--sunken`. Open card radius 10, 12 px padding, gap 12. Sticky action bar with Cancel, Add check-in, key hint. |
| Confidence control | `ViewSwitch`: three bordered cells, first and last rounded, background swap, no motion. Label says "How sure are you?" above it, 4th label in the form. | The control looks like a toolbar, not a choice. Colour is not used to say which is good or bad. Nothing slides. | Walbox tabs and filter pills: 30 px, radius 16 or 7, pressed state fills `--bg-inverse`, 170 ms. | Segmented 36 px (48 touch), track `--sunken`, white thumb that slides, colour dot per cell (`--ok`, `--warn`, `--dg`). |
| Empty state | No check-ins: History heading just disappears. Work: one grey sentence. | Two different empty looks, neither tells you what to do. | `.empty-state` with `animate-appear`: one sentence and one action. | `EmptyState` sm: dashed `--bds` box, bold line, one sentence, one button. |
| Destructive action | A ghost "Delete key result" under the Edit form, same size as any link. | Sits next to the fields you edit, one mis-click from Edit. It is also the last thing in a long scroll, so it is not found when needed. | Walbox keeps destructive actions out of the form, in menus, in red `--text-danger` (#d92d20). | Move to More menu, below a divider, red `--dg`. Delete at once, toast with Undo for 6 s (system rule "one place for undo"). |
| Keyboard | Esc closes the panel unless a field has an unsaved value, then Esc reverts it. Good. `ViewSwitch` handles arrows. | There is no key to open the composer, no key hint, no Ctrl+Enter to submit. | Walbox shows key hints in `kbd` chips. | Key `C` opens the composer. Ctrl+Enter adds. Both shown with `Kbd` 20 px. |
| Focus | Default outline on inputs. | Fields look the same focused and not. | `.task-properties .field:focus-visible { outline: 2px solid var(--border-strong) }`, hover `--bg-muted`. | Focus ring `--shadow-focus` style: 2 px surface gap and 2 px `--acc`. No animation on the ring. |
| Motion | None on enter. `SidePanel` has no `animate-panel-enter`. Button label changes to "Saving", back to "Add check-in". Segmented control swaps instantly. New History row appears with no motion. | It feels static next to Projects and Work, which already animate in. | Controls 170 ms, press .965 at 75 ms, rows appear in 220 ms with a 5 px rise, check mark 180 ms. | See the motion spec below. |
| Save feedback | Autosave about 600 ms after the last key. Nothing says it happened. | People re-type to be sure. | Walbox has a Save changes link in the header. We autosave, so the header should show "Saved". | Header chip `Saved` with a check, `--ok`, 12/16. Shows 2 s. |
| 390 phone sheet | The same column, `phone` prop gives Back button. Inputs and toolbar stay 32 px. | Touch targets under 44 px. Composer is in the scroll. Delete is at the very bottom. | Walbox sheet is full width on small screens with the same sticky header and footer. | Rows 44 px, link rows 48 px, segmented 48 px, composer pinned above the keyboard, More opens an action sheet. |

## 2. New component list

All sizes use tokens that exist today. Only new things are a ring and a sparkline, drawn as inline SVG with existing colours.

| # | Component | Replaces | Built from | Size and tokens |
|---|---|---|---|---|
| 1 | Panel header with breadcrumb and More menu | `SidePanel` header | `SidePanel`, `Breadcrumb`, `DropdownMenu` | 56 px, sticky, 1 px `--bd` bottom. Icon buttons 32 px (44 touch). Saved chip 12/16. |
| 2 | Inline title | h2 `text-2xl` | `PropertyRow` family | 20/28 semibold. Hover `--hover`. Focus 2 px `--acc` ring. 2 lines, then clamp. |
| 3 | Progress header | `PaceBar` plus grey line | `Stat tile` (C11) and `Progress ring` (C12) | `--sunken`, radius 10, padding 16. Ring 64, stroke 6, track `--hover`, arc `--acc`, pace tick `--text`. Value 28/36. Delta chip 20 px high. Sparkline 96 by 32, last point dot 6 px. |
| 4 | Inline property row | `Row` plus bordered `Input` and `Choose` | `Property row` (C1) | 32 px (44 touch), label 96 px, value radius 6, padding 0 8, no border at rest. Hover `--hover` and chevron. Focus ring. Error `--dg` border and `--dgt` fill. |
| 5 | Choose popover | native-looking `Choose` | `Command list` (C2), `Popover` | 200 px wide, option 32 px, radius 10, `--shadow-float`. Selected option gets a check in `--acc`. |
| 6 | Segmented confidence control | `ViewSwitch` for confidence | `ViewSwitch` plus a thumb | Height 36 (48 touch), track `--sunken`, padding 2, thumb white radius 6, 1 px `--bd`. Dot 8 px per cell. |
| 7 | Composer card with sticky action bar | The form in the scroll | `Floating bar` (C6) | Pill 40 px. Open card radius 10, padding 12, gap 12, 2 px accent ring. Action bar: key hint left, Cancel ghost, Add check-in primary 32 px. |
| 8 | Check-in timeline | History list | `Feed row` (C4) | 24 px node, 1 px `--bd` rail, line 13/20, delta chip 20 px, quote with 2 px `--bd` left rule. Newest first, 3 shown, "Show all" for more. |
| 9 | Linked work row | `Link` row | `List row` | 40 px (48 touch). Kind 12 px `--off`, name, 48 by 4 px bar, count 12 px. Header has a Link button. |
| 10 | More menu with destructive item | Delete link | `Command list` | Copy link, Open in full page, Archive, divider, Delete key result in `--dg`. |
| 11 | Empty blocks | One-line grey text | `EmptyState` sm | Dashed `--bds`, radius 10, padding 16, one bold line, one sentence, one button. |

Section order, top to bottom: header, title and chips, progress header, Details, Work that moves this, Check-ins, pinned composer. Details drops from 8 fields to 7 rows by moving Name into the title. Start, Unit and How it is set stay, because owners change them in setup.

## 3. Motion spec

Everything sits under `prefers-reduced-motion: no-preference`, as Walbox does. Under reduce, states change at once and nothing travels. Only `transform` and `opacity` move. No bounce, no spring.

| Motion | Duration | Curve | What moves | Source |
|---|---|---|---|---|
| Panel enter | 170 ms (`--dur-base`) | `--ease-out` | opacity 0 to 1, translateX 16 px to 0 | Existing `animate-panel-enter`, add to this panel |
| Panel exit | 120 ms (`--dur-fast`) | ease-out | opacity to 0, translateX 0 to 8 px | New. Walbox dismiss is 120 ms |
| Phone sheet | 250 ms (`--dur-slow`) | `--ease-drawer` | translateY 100% to 0, scrim fade 200 ms | Walbox backdrop fade 200 ms |
| Hover and focus colour | 170 ms | `--ease-out` | background, border, shadow | Walbox 170 ms, same curve |
| Press | 75 ms | ease-out | scale to .965 | Walbox, measured |
| Segmented thumb | 170 ms | `--ease-out` | translateX in thirds, label colour | New, same timing as controls |
| Number count | 250 ms (`--dur-slow`) | `--ease-out` | integer from old to new value, ring arc and sparkline end follow | New. Not seen on Walbox |
| Composer expand | 200 ms | `--ease-out` | height pill to card, content fades in after 60 ms | New, same as the floating mail composer (200 ms) |
| Composer collapse | 120 ms | ease-out | height, opacity | New |
| Success tick | 180 ms | ease-out | opacity .55 to 1, scale .8 to 1 (`animate-tick`) | Walbox `walbox-tick` |
| New timeline row | 220 ms | `--ease-out` | opacity 0 to 1, translateY 5 px to 0 (`animate-appear`) | Walbox `walbox-appear` |
| Saved chip | 120 ms in, 2 s hold, 170 ms out | ease-out | opacity | New |
| Focus ring | 0 ms | none | appears at once | Delayed rings feel like lag |

Measured on Walbox: controls 0.17 s with cubic-bezier(.2,.75,.25,1) on color, background-color, border-color, box-shadow, opacity, scale. Press 75 ms, scale .965. List rows and empty states `walbox-appear` 0.22 s. Check marks `walbox-tick` 0.18 s ease-out. Backdrop fade 0.2 s ease-out, dismiss 0.12 s. The sheet itself showed no transition or animation in computed style at rest, so I could not measure its slide; I did not see it open from closed.

## 4. Check-in rules that go with the layout

1. `C` opens the composer from anywhere in the panel. Ctrl+Enter adds. Esc collapses and keeps the text.
2. After Add check-in: tick, new row, number count, header says Saved. Focus goes back to the composer pill.
3. If the value is empty, the button is disabled and shows why in the hint ("Type a number").
4. The hint under the value always says last value and expected today, so people do not need to look up.
5. Read-only viewers see the same panel with no hover, no chevrons and no composer. A line says who owns it.

## 5. Quick critique of the neighbours

Objective panel (`ObjectivePanel`, same file):
- Reads as a form: boxed title, outlined Owner, Visible to and Level selects, a 100 px Comment box, red Delete at the bottom. No progress at the top, so you cannot tell if the objective is at risk.
- Fix: same header, title, progress block from its key results, flat property rows, key result list as linked rows, Delete in More.

Check-in page (`CheckInPage`):
- Loads as grey skeleton rows with no hint of what is coming, then shows a full page for one number.
- Fix: reuse the composer card at page width, keep the "Next key result" flow, show last value and sparkline above the field, skeleton that has the same shape.

Work that moves this (the section, inside the key result panel):
- `text-lg` heading, rows with a 80 px kind column, no progress, no way to link from here except going to the Work page.
- Fix: 12 px section head with count and a Link button, 40 px rows with a mini bar, open the item in the same panel stack.

## 6. The 10 biggest differences from Walbox

1. Our fields are boxed inputs at rest. Walbox has borderless property rows that show their frame only on hover or focus.
2. Our header has only Expand and Close. Walbox shows where you are and has one clear save or close.
3. The check-in form sits in the middle of the scroll. Walbox pins its composer at the bottom.
4. We show progress as a thin bar and a grey sentence. Walbox gives numbers a large size and a trend line.
5. Confidence is a bordered toolbar with no colour or motion. Walbox controls use filled pressed states and 170 ms transitions.
6. We use three heading sizes for sections. Walbox uses one small label size.
7. Delete sits next to the form. Walbox keeps destructive actions out of the editing area and in red.
8. The panel has no enter motion or press feedback. Walbox animates entry, rows and check marks, always inside reduced-motion.
9. Rows have no hover state. Walbox shows `--bg-muted` on every row and a chevron on choice rows.
10. Touch targets and the phone sheet follow the desktop layout. Walbox changes sheet width and footer on small screens.

## 7. Questions for the owner

1. Delete without a confirm dialog and a 6 s Undo toast, as the design system says: yes? An objective with many key results might still deserve a confirm.
2. Should the ring show "percent of target" (83%) or "percent done" (33%)? I used percent of target in the ring and the real number beside it. Pick one so the two do not look like they disagree.
3. May the app load Font Awesome? The app code uses its own icon components today, and your rule is Font Awesome only. I used Font Awesome in the boards. I need to know whether to build with it or map each one to the existing icon set.

## Invented values

Harbor and objective names, Daniel Reyes, Maya Okafor, 33 percent, 40 percent target, 36 percent expected, 3 points behind, three check-ins, three linked items. Sparkline points are drawn by hand. Key `C` for the composer is a proposal.
