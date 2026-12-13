# CircleAI design system

Round 2, 2026-12-03, section B. Light theme only in version 1 (lead's direction). Every screen and every part in `COMPONENTS.md` uses these tokens and no other value. Rulings D6 to D42 in `RULINGS.md` are applied.

The system has 1 font family, 6 text sizes plus 1 micro size for 2 parts, 7 spacing steps, 3 radii, 1 shadow, 1 accent colour and 3 state colours. Each limit exists because rule 8 asks for fewer colours and fewer blocks.

## 1. Where the values come from

Orbit is the first base (ruling 3), so the tokens keep Orbit's token names and its 4 px grid where that costs nothing. That makes the reskin a token swap in `apps/web/src/index.css` plus Orbit's own "Flat" style (`research/04-orbit-ui.md` section 3).

The values differ from Orbit in 4 places, and each has a reason.

| Orbit | CircleAI | Reason |
| --- | --- | --- |
| Hot pink primary on a pink-black sidebar | One blue accent on a near-white sidebar | Rule 7 asks for a quiet palette. Study 04 section 7 says Orbit "reads as a developer tool". |
| 3D icon tiles with a 2 px ledge | Flat 16 px stroke icons, no tile | Rule 16. Orbit's "Flat" style already removes the tiles. |
| Buttons 32 px, rows 36 to 40 px on iPad | 44 px on any coarse pointer | Rule 10. Study 04 section 5 found 32 to 40 px at 900 px and wider. |
| 5 radii (6, 8, 10, 14, 18) | 2 radii plus full | Rule 8. |

## 2. CSS variables

```css
:root {
  /* font */
  --font: "Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
  --num: tabular-nums;            /* font-variant-numeric for dates, times, counts */

  /* type scale: size / line height / weight */
  --t-micro:   11px;  --lh-micro:   16px;   /* only avatar initials and the "AI" badge */
  --t-caption: 12px;  --lh-caption: 16px;   /* table headers, meta, badges */
  --t-small:   13px;  --lh-small:   20px;   /* sidebar rows, secondary text */
  --t-body:    14px;  --lh-body:    20px;   /* default */
  --t-read:    16px;  --lh-read:    26px;   /* note body, quotes, inputs on touch */
  --t-h2:      20px;  --lh-h2:      28px;   /* section and panel titles */
  --t-h1:      28px;  --lh-h1:      36px;   /* one page title per screen */
  --w-regular: 400;  --w-medium: 500;  --w-semibold: 600;

  /* colour: ground */
  --bg:        #FCFCFA;   /* page */
  --surface:   #FFFFFF;   /* inputs, popovers, side panel */
  --sunken:    #F5F5F2;   /* sidebar, table header, quote block */
  --hover:     #EEEEEA;   /* hovered or pressed row */
  --selected:  #EAF0FD;   /* the open row, the active nav row */

  /* colour: ink */
  --text:      #1B1B18;
  --text-2:    #5C5C56;   /* secondary text. There is no third grey. */
  --text-off:  #8E8E88;   /* disabled controls only */

  /* colour: lines */
  --border:        #E4E4DF;  /* dividers between rows and regions */
  --border-strong: #85857F;  /* edges of inputs, checkboxes, outline buttons */

  /* colour: accent (the only brand colour) */
  --accent:       #2F56C8;
  --accent-hover: #2748A8;
  --on-accent:    #FFFFFF;

  /* colour: state. Always shown with an icon and a word (rule 17). */
  --ok:      #1E7445;  --ok-tint:     #E6F3EB;   /* done */
  --warn:    #8A5300;  --warn-tint:   #FBF0DC;   /* at risk, proposed, remote model */
  --danger:  #B42318;  --danger-tint: #FCEBE9;   /* overdue, blocked, recording, delete */

  /* spacing, 4 px grid */
  --s-1: 4px;  --s-2: 8px;  --s-3: 12px;  --s-4: 16px;
  --s-5: 24px; --s-6: 32px; --s-7: 48px;

  /* radius */
  --r-control: 6px;    /* buttons, inputs, badges, rows on hover */
  --r-panel:   10px;   /* popovers, dialogs, command palette */
  --r-full:    999px;  /* avatars, progress bars, the recording dot */

  /* shadow: floating layers only */
  --shadow-float: 0 8px 24px rgba(27, 27, 24, 0.12);

  /* sizes */
  --control-h: 32px;   /* buttons, inputs, tabs */
  --row-h:     40px;   /* list and table rows */
  --badge-h:   20px;   /* status badges and the "AI" badge */
  --chip-h:    24px;   /* quote chips and avatars in rows */
  --dot:       10px;   /* the recording dot */
  --icon:      16px;
  --focus:     0 0 0 2px var(--bg), 0 0 0 4px var(--accent);

  /* layout */
  --sidebar-w:      260px;
  --sidebar-rail-w: 64px;
  --header-h:       56px;
  --panel-w:        440px;
  --read-w:         720px;   /* longest line of running text */

  /* motion */
  --ease: cubic-bezier(0.23, 1, 0.32, 1);
  --fast: 120ms;
  --slow: 200ms;
}

/* iPad and any device with a touch screen, also a touch laptop (rule 10) */
@media (any-pointer: coarse) {
  :root { --control-h: 44px; --row-h: 48px; --icon: 20px; }
  input, textarea, select { font-size: var(--t-read); }  /* stops iOS zoom */
}

/* iPad landscape */
@media (max-width: 1199px) {
  :root { --panel-w: 400px; }
}

@media (prefers-reduced-motion: reduce) {
  :root { --fast: 0ms; --slow: 0ms; }
}
```

## 3. Font

Inter is the one family. Orbit already ships Inter as a user choice (`index.css:177-197` in study 04), so it adds no dependency. Inter covers Vietnamese tone marks, which matters because Paca had to swap fonts for Vietnamese (study 05 section 3). I did not test Inter with real Vietnamese meeting text.

Headings use the same family at weight 600. Dates, times and counts use `font-variant-numeric: var(--num)` so that columns of numbers line up. There is no mono font and no capital-letter heading (rule 15 asks for sentence case).

| Token | Size / line | Weight | Use |
| --- | --- | --- | --- |
| `--t-h1` | 28 / 36 | 600 | Page title, once per screen |
| `--t-h2` | 20 / 28 | 600 | Section title, side panel title |
| `--t-read` | 16 / 26 | 400 | Note text, quotes, summaries |
| `--t-body` | 14 / 20 | 400, 500 for row titles | Rows, buttons, inputs |
| `--t-small` | 13 / 20 | 400 | Sidebar rows, secondary lines |
| `--t-caption` | 12 / 16 | 500 | Table headers, badges, meta |

Reading text never goes below 12 px. `--t-micro` is 11 px and is allowed in 2 parts only, the initials in an avatar and the letters "AI" in the AI badge. Both have a full name or full words beside them or in their label.

## 4. Colour and contrast

Ratios are WCAG 2 contrast, computed on 2026-12-03 with the standard luminance formula. Rule 17 needs 4.5 to 1 for text.

| Foreground | On `--bg` | On `--sunken` | On `--hover` | On `--selected` | On its tint |
| --- | --- | --- | --- | --- | --- |
| `--text` #1B1B18 | 16.80 | 15.80 | 14.84 | 15.11 | |
| `--text-2` #5C5C56 | 6.55 | 6.16 | 5.79 | 5.89 | |
| `--accent` #2F56C8 | 6.22 | 5.85 | 5.49 | 5.59 | |
| `--ok` #1E7445 | 5.62 | 5.28 | | | 5.05 |
| `--warn` #8A5300 | 6.16 | 5.79 | | | 5.61 |
| `--danger` #B42318 | 6.40 | 6.02 | | | 5.70 |

| Pair | Ratio | Need |
| --- | --- | --- |
| `--on-accent` on `--accent` (primary button) | 6.39 | 4.5 |
| `--on-accent` on `--accent-hover` | 8.14 | 4.5 |
| `--on-accent` on `--danger` (danger button) | 6.57 | 4.5 |
| `--border-strong` #85857F on `--bg` (input edge) | 3.61 | 3.0 |
| `--border-strong` on `--surface` | 3.71 | 3.0 |
| `--border-strong` on `--sunken` | 3.40 | 3.0 |
| `--border-strong` on `--hover` (a pressed outline button) | 3.19 | 3.0 |
| `--border-strong` on `--selected` | 3.25 | 3.0 |
| `--border` on `--bg` (divider) | 1.24 | none, decoration only |

`--text-off` is for disabled controls only, which WCAG exempts. No state depends on `--border` alone.

`--selected` on `--bg` is 1.11 to 1 and `--hover` on `--bg` is 1.13 to 1, so a tint alone does not mark a row. The open row also has a 2 px `--accent` bar, written as `box-shadow: inset 2px 0 0 var(--accent)`, and its title is weight 600.

Rules for colour:

1. `--accent` marks 4 things only: the primary button, links, the focus ring and the selected row.
2. State colours never appear without their icon and their word. A red date always reads "Overdue".
3. No gradient, no coloured page ground, no colour per project and no colour per person. Avatars are grey with initials.
4. AI items do not get their own colour. The AI badge is neutral, because AI touches most rows and a coloured mark on most rows is noise.

## 5. Spacing

| Token | px | Use |
| --- | --- | --- |
| `--s-1` | 4 | Icon to its label inside a badge |
| `--s-2` | 8 | Icon to text, gap between badges |
| `--s-3` | 12 | Row side padding, gap between columns |
| `--s-4` | 16 | Panel padding, gap between fields |
| `--s-5` | 24 | Page side padding, gap between a title and its section |
| `--s-6` | 32 | Gap between sections |
| `--s-7` | 48 | Empty state top margin |

## 6. Regions, not cards

Rule 13 says records are rows. So the screens are built from 3 kinds of region, and none of them is a card.

- Sections are a title in `--t-h2` plus rows, split from the next section by `--s-6` of space.
- Rows are split by a 1 px `--border` line.
- The side panel is split from the list by one 1 px `--border` line on its left edge. It has no shadow, because it sits in the layout beside the list (rule 13).

`--shadow-float` belongs to layers that float over content, which are menus, popovers, dialogs, toasts and the command palette.

## 7. Layout

| Width | Sidebar | Content | With side panel open |
| --- | --- | --- | --- |
| 1440 (desktop) | 260 px, open | 1180 px | Sidebar stays. List 740 px, panel 440 px |
| 1280 (small laptop) | 260 px, open | 1020 px | Sidebar becomes the 64 px rail. List 776 px, panel 440 px |
| 1024 (iPad landscape) | 260 px, open (D31) | 764 px | Sidebar becomes the 64 px rail. List 560 px, panel 400 px |
| 768 (iPad portrait) | 64 px rail (D42) | 704 px | The 400 px panel lies over the list |
| 390 (phone) | None. A bottom bar with Inbox, Record, My tasks (D22) | 390 px | The panel takes the whole screen |

One rule covers every width from 768 to 1439 px. The sidebar is open while no side panel is open, and it becomes the rail while a panel is open (D31). It opens again when the panel closes. At 1440 and wider the sidebar never changes. From 768 to 1023 px the rail is the resting state, and a tap on its top button lays the full sidebar over the content.

The panel is 440 px at 1200 px and wider, and 400 px below. The phone layout starts below 768 px.

The rail shows the Inbox count as a number (`COMPONENTS.md` C25), so no count is lost while a panel is open. Each spec gives its column widths for 4 cases, which are 1440 and 1024 with the panel closed and open (D40). Page padding is 24 px on each side, so the usable widths are 1132, 692, 716 and 512 px.

The page header is 56 px high at every width, so a 44 px control fits in it on touch.

## 8. Touch and keyboard

- On any device with a touch screen every control is at least 44 px high and 44 px wide, and rows are 48 px. The test is `any-pointer: coarse`, because `pointer` tests the main pointer only, and a touch laptop with a trackpad reports "fine" (https://developer.mozilla.org/en-US/docs/Web/CSS/@media/any-pointer).
- No control appears on hover only. Row actions sit in the side panel or behind a visible "More" button.
- Thumb reach on phones (rule 34): the one primary action is full width at the bottom, or bottom right when it shares a row, with secondary actions to its left. Delete and discard stay away from the resting thumb and ask first. Nothing needs a right-side-only gesture.
- Nothing needs a right-click or a drag. Each drag has a menu path, for example "Move to" on a board row.
- The focus ring is `box-shadow: var(--focus)` on every focusable element, shown on `:focus-visible`.
- Tab order follows reading order. `Esc` closes the top layer and returns focus to the row that opened it.

## 9. Icons

Icons are inline stroke SVG (rule 16) on a 24 unit grid, drawn at `--icon`, with `stroke="currentColor"`, `stroke-width="1.75"`, round caps and joins, and no fill. `COMPONENTS.md` section 1 has the wrapper and the path of each icon. No emoji appears anywhere, which includes page icons in the tree. Orbit's docs use emoji page icons (`web-docs-page.webp`), and CircleAI replaces them with one icon per note type.

## 10. Words, dates and numbers

- Sentence case everywhere. Buttons are a verb plus a noun, such as "Accept change".
- Rule 15 bans jargon. The screens say "who spoke", not "diarization", and "AI" for anything a model wrote.
- Dates follow the reader's locale. The sample uses "18 Dec" and adds the year only when it is not the current year ("12 Feb 2027").
- Times use the 24 hour clock in the sample ("10:27"). A time inside a recording uses the same form.
- Relative days are 3 words only, which are "Today", "Tomorrow" and "Yesterday". A count of days may follow a state word or a date, as in "Overdue 3 days" and "12 Feb 2027, in 71 days". A count of days never stands in place of a date.
- Counts read "14 of 22", never "14/22", and a percent has no decimals ("54%").
- Prices and plan names stay as [PRICE] and [PLAN] (`FACTS.md`).

## 11. Motion

Layers fade and move 4 px in `--fast`. The side panel slides in `--slow`. Nothing else moves, and rows do not animate when data loads. Reduced motion sets both times to 0.

## 12. What is left out

- Dark theme. The lead set light first. The tokens are named so that a dark set can replace the values later.
- User-chosen fonts, text size steps and accent colours, which Orbit offers. They add settings and no persona asked for them.
- Colour per project, label colours and priority colours.
- Page covers and emoji page icons.

## 13. Not verified

- No screen was built, so the ratios are computed and not measured in a browser.
- Inter with Vietnamese text and with text 40 percent longer was not rendered. Vietnamese capitals carry 2 stacked marks and may clip in the 16 px line of a 20 px badge. Before the boards are built, the builder renders 1 badge, 1 table header and 1 chip with "Quá hạn 3 ngày" and "Đã chặn". If a mark clips, `--badge-h` goes to 22 px and `--lh-caption` to 18 px.
- An iPad with a trackpad and a touch laptop were not tested with the `any-pointer` rule.
- The 1280 and 768 layouts have 1 board each, in `specs/Shell.md`. Other screens are drawn at 1440 and 1024 only.
- Orbit's light theme was read from tokens only, because all 31 Orbit screenshots are dark (study 04 section 3).
- I did no web research beyond the 2 study files. Notion, Linear, Granola and Asana were not opened for this file.
