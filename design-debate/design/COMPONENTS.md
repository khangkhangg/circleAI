# CircleAI components

Round 2, 2026-12-03, section B. Tokens are in `DESIGN-SYSTEM.md`. Specs name a component by its number, such as "C7 Row". Rulings D6 to D42 are applied. The states of an AI item and the button words follow `specs/_cross-A.md` sections 2 and 3.

The markup uses inline styles so that a board builder can copy it. Sizes come from tokens, so the same markup is 32 px on a mouse and 44 px on touch. Hover, focus and disabled states cannot be written inline, so each component lists them as rules.

All sample text comes from `FACTS.md` and `specs/FACTS-B.md`.

## 0. Rules for every component

1. Focus on any focusable element shows `box-shadow: var(--focus)` on `:focus-visible`.
2. Disabled controls use `color: var(--text-off)`, keep their border and take no pointer events. A disabled button always has a visible line of text near it that says why.
3. Hover changes the ground to `var(--hover)`. Hover never reveals a control (rule 10).
4. A loading control keeps its width, swaps its label for the progress form of the verb in the reader's language ("Saving..." in English) and takes no second click.
7. The word "Undo" has 2 uses only (D36). It reverses a change the AI applied, and it reverses the reader's own accept or decline. The way back from an Undo is always named "Restore". A hand-made record is removed with "Delete".
8. In every list, arrow keys move the marked row, `Enter` opens the side panel and `Shift Enter` opens the full page where one exists.
5. Text that does not fit ends with an ellipsis on 1 line. Titles in rows may wrap to 2 lines when text is 40 percent longer.
6. Where Orbit has the same part, the builder restyles Orbit's part and does not write a new one (rule 14). Section 9 maps each component to its Orbit source.

## 1. Icons

```html
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
     stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <!-- paths -->
</svg>
```

Width and height are `var(--icon)` in CSS. An icon with no visible label needs `aria-label` on its button.

| Name | Paths inside the wrapper |
| --- | --- |
| check | `<path d="M5 12l5 5L20 7"/>` |
| close | `<path d="M6 6l12 12M18 6L6 18"/>` |
| plus | `<path d="M12 5v14M5 12h14"/>` |
| chevron-right | `<path d="M9 6l6 6-6 6"/>` |
| chevron-down | `<path d="M6 9l6 6 6-6"/>` |
| search | `<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>` |
| more | `<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>` |
| home | `<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>` |
| inbox | `<path d="M4 13l3-8h10l3 8v6H4z"/><path d="M4 13h5l1 3h4l1-3h5"/>` |
| tasks | `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12l3 3 5-6"/>` |
| note | `<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>` |
| doc | `<path d="M7 3h7l4 4v14H7z"/><path d="M10 12h5M10 16h5"/>` |
| meeting | `<circle cx="9" cy="9" r="3"/><circle cx="17" cy="10" r="2"/><path d="M3 20a6 6 0 0 1 12 0M15 20a4 4 0 0 1 6-3"/>` |
| one-to-one | `<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20a6 6 0 0 1 10 0M12 20a6 6 0 0 1 10 0"/>` |
| interview | `<path d="M4 5h16v11H10l-4 4v-4H4z"/>` |
| standup | `<circle cx="12" cy="5" r="2"/><path d="M12 7v8M8 10h8M9 21l3-6 3 6"/>` |
| mic | `<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>` |
| upload | `<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>` |
| play | `<path d="M8 5l11 7-11 7z"/>` |
| pause | `<path d="M8 5v14M16 5v14"/>` |
| undo | `<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>` |
| quote | `<path d="M10 7H6v5h4c0 3-1 4-4 5M18 7h-4v5h4c0 3-1 4-4 5"/>` |
| calendar | `<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>` |
| lock | `<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>` |
| server | `<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/><path d="M8 7h.01M8 17h.01"/>` |
| alert | `<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/>` |
| user | `<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>` |
| settings | `<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>` |
| sidebar | `<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>` |
| open-page | `<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>` |
| status-todo | `<circle cx="12" cy="12" r="8"/>` |
| status-progress | `<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>` |
| status-done | `<circle cx="12" cy="12" r="8"/><path d="M8.5 12l2.5 2.5 4.5-5"/>` |
| status-blocked | `<circle cx="12" cy="12" r="8"/><path d="M8 12h8"/>` |

The 4 status icons differ by shape, so status reads without colour (rule 17).

## 2. Actions

### C1 Button

A button is `--control-h` high and has 4 kinds. Each screen has 1 primary button at most (rule 8).

```html
<!-- primary -->
<button style="height:var(--control-h);padding:0 var(--s-3);border:1px solid var(--accent);border-radius:var(--r-control);background:var(--accent);color:var(--on-accent);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);display:inline-flex;align-items:center;gap:var(--s-2);cursor:pointer">Accept change</button>

<!-- secondary -->
<button style="height:var(--control-h);padding:0 var(--s-3);border:1px solid var(--border-strong);border-radius:var(--r-control);background:var(--surface);color:var(--text);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);display:inline-flex;align-items:center;gap:var(--s-2);cursor:pointer">Edit</button>

<!-- quiet: for the third and later actions in a row of buttons -->
<button style="height:var(--control-h);padding:0 var(--s-2);border:1px solid transparent;border-radius:var(--r-control);background:transparent;color:var(--text-2);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);display:inline-flex;align-items:center;gap:var(--s-2);cursor:pointer">Decline</button>

<!-- danger: only inside a confirm dialog -->
<button style="height:var(--control-h);padding:0 var(--s-3);border:1px solid var(--danger);border-radius:var(--r-control);background:var(--danger);color:var(--on-accent);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);cursor:pointer">Delete recording</button>
```

| State | Primary | Secondary | Quiet |
| --- | --- | --- | --- |
| Hover | ground `--accent-hover` | ground `--hover` | ground `--hover`, text `--text` |
| Pressed | same as hover | same as hover | same as hover |
| Disabled | ground `--hover`, border `--border`, text `--text-off` | text `--text-off`, border `--border` | text `--text-off` |
| Loading | label "Accepting..." | label "Saving..." | progress form of the verb |

Minimum width is 64 px. An icon sits left of the label. A button holds 1 to 3 words.

### C2 Icon button

A square of `--control-h` with one icon and an `aria-label`. It is used for 5 actions only, which are Close, More, Play, Pause and Collapse sidebar. Every other action has a word.

```html
<button aria-label="Close panel" style="width:var(--control-h);height:var(--control-h);border:1px solid transparent;border-radius:var(--r-control);background:transparent;color:var(--text-2);display:inline-flex;align-items:center;justify-content:center;cursor:pointer"><!-- close icon --></button>
```

### C3 Link

```html
<a href="#" style="color:var(--accent);text-decoration:underline;text-underline-offset:2px;font:inherit">Open in meeting note</a>
```

Links are always underlined, so colour is not the only signal.

### C4 Menu

A menu is a floating list opened by a button. It is used for "More", for status and for owner choice.

```html
<div role="menu" style="min-width:200px;padding:var(--s-1);border:1px solid var(--border);border-radius:var(--r-panel);background:var(--surface);box-shadow:var(--shadow-float)">
  <button role="menuitem" style="width:100%;height:var(--control-h);padding:0 var(--s-2);border:0;border-radius:var(--r-control);background:transparent;color:var(--text);font:var(--t-body)/var(--lh-body) var(--font);display:flex;align-items:center;gap:var(--s-2);text-align:left;cursor:pointer"><!-- status-progress icon --> In progress</button>
  <button role="menuitem" style="width:100%;height:var(--control-h);padding:0 var(--s-2);border:0;border-radius:var(--r-control);background:var(--selected);color:var(--text);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);display:flex;align-items:center;gap:var(--s-2);text-align:left;cursor:pointer"><!-- status-done icon --> Done <span style="margin-left:auto"><!-- check icon --></span></button>
</div>
```

The chosen item has the `--selected` ground and a check icon. A menu opens under its button, and it opens above when less than 240 px is free below. Arrow keys move, `Enter` chooses, `Esc` closes.

## 3. Inputs

### C5 Field

A field is a label, a control and a help or error line. The label is always visible. Placeholder text is never the label.

```html
<label style="display:grid;gap:var(--s-1);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <span style="font-weight:var(--w-medium)">Due date</span>
  <input type="text" value="4 Dec" style="height:var(--control-h);padding:0 var(--s-3);border:1px solid var(--border-strong);border-radius:var(--r-control);background:var(--surface);color:var(--text);font:inherit">
  <span style="font-size:var(--t-small);color:var(--text-2)">Said as "by Friday" on Tuesday 1 Dec.</span>
</label>
```

An error swaps the help line for `color:var(--danger)` text that starts with the alert icon and says how to fix the value. The border becomes `--danger`. A text area uses the same style with `min-height:96px` and `padding:var(--s-2) var(--s-3)`.

### C6 Checkbox and switch

```html
<label style="display:inline-flex;align-items:center;gap:var(--s-2);min-height:var(--control-h);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text);cursor:pointer">
  <input type="checkbox" style="width:16px;height:16px;accent-color:var(--accent)"> Everyone in this meeting agreed to be recorded
</label>
```

A switch is used only for a setting that takes effect at once. It is 36 by 20 px with a 16 px knob, grey `--border-strong` when off and `--accent` when on, and its label states the "on" meaning. The whole label is the hit area.

## 4. Lists

### C7 Row

The row is the base of every list (rule 13). It is `--row-h` high and split from the next row by a `--border` line. A click anywhere on the row opens the side panel.

```html
<div role="grid" aria-label="Tasks">
  <div role="row" aria-selected="false" style="min-height:var(--row-h);padding:0 var(--s-3);display:grid;grid-template-columns:44px 1fr 160px 150px;align-items:center;gap:var(--s-3);border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text);cursor:pointer">
    <span role="gridcell"><!-- C43 status button --></span>
    <span role="gridcell" style="display:flex;align-items:center;gap:var(--s-2);min-width:0">
      <a href="#" tabindex="0" style="flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:var(--w-medium);color:var(--text);text-decoration:none">Fix the timezone bug in slot picker</a>
      <!-- C13 AI badge, flex:none -->
      <!-- C12 badge "New" or "Blocked", flex:none -->
    </span>
    <span role="gridcell" style="display:inline-flex;align-items:center;gap:var(--s-2)"><!-- C11 Avatar --> Priya Nair</span>
    <span role="gridcell" style="font-variant-numeric:var(--num)">4 Dec</span>
  </div>
</div>
```

The list is a `role="grid"` with 1 tab stop. `Tab` enters the list on the marked row, arrow up and down move between rows, arrow left and right move between the controls of a row, and `Tab` leaves the list. So 76 tasks cost 1 press of `Tab`. The title is the row's link, and the click on the rest of the row is a mouse and touch shortcut to the same place. Buttons inside a row, such as C43 and a quote chip, are grid cells and are not nested in another button.

Badges sit in their own `flex:none` cells after the title, so a long title is cut and its badges stay (rule 4).

| State | Look |
| --- | --- |
| Default | ground transparent |
| Hover | ground `--hover` |
| Open in the side panel | ground `--selected`, `box-shadow:inset 2px 0 0 var(--accent)`, title weight 600, `aria-selected="true"` |
| Not opened by this reader yet | C12 badge "New" after the title |
| Blocked | C12 badge "Blocked" after the title, so the state has a word (rule 17) |
| Overdue | C12 badge "Overdue 3 days" in the due cell |
| Done | title in `--text-2`. No strike-through, because it hurts reading |
| Loading | C22 Skeleton row |

The column template changes per list and per width. Each spec gives 4 templates and the order in which columns hide (D40).

### C43 Status button

The status button changes a task's status from the row (D32). It is a 44 px square hit area with the status icon at `--icon`, and it opens the C4 menu with the 4 status words.

```html
<button aria-label="Status: In progress. Change status" aria-haspopup="menu" style="width:44px;height:var(--row-h);margin-left:calc(-1 * var(--s-3));border:0;border-radius:var(--r-control);background:transparent;color:var(--text);display:inline-flex;align-items:center;justify-content:center;cursor:pointer"><!-- status-progress icon --></button>
```

The menu lists "To do", "In progress", "Blocked" and "Done", each with its icon. "Blocked" asks for a reason in 1 line. A reader who cannot change the task sees the icon without a button. Marking a task done is 2 clicks from the list, level with Orbit.

### C8 Table header

```html
<div role="row" style="height:32px;padding:0 var(--s-3);display:grid;grid-template-columns:44px 1fr 160px 150px;align-items:center;gap:var(--s-3);background:var(--sunken);border-bottom:1px solid var(--border);font:var(--w-medium) var(--t-caption)/var(--lh-caption) var(--font);color:var(--text-2);position:sticky;top:0">
  <span></span><span>Task</span><span>Owner</span><span>Due</span>
</div>
```

The header sticks under the page header and uses the same template as its rows. Columns do not sort in version 1, because each list has 1 fixed order that its spec states. A header may be a C4 menu button that filters, such as "People" in the notes list, and then it shows a chevron-down icon. Sorting by any column is the first thing to test with users, because Notion tables sort by any property (https://www.notion.com/help/views-filters-and-sorts).

### C9 Group header

```html
<button aria-expanded="true" style="width:100%;height:var(--row-h);padding:0 var(--s-3);border:0;border-bottom:1px solid var(--border);background:transparent;display:flex;align-items:center;gap:var(--s-2);font:var(--w-semibold) var(--t-body)/var(--lh-body) var(--font);color:var(--text);cursor:pointer">
  <!-- chevron-down icon --> M3 Booking flow
  <span style="font-weight:var(--w-regular);color:var(--text-2);font-variant-numeric:var(--num)">8 open, due 18 Dec</span>
</button>
```

A closed group shows chevron-right and `aria-expanded="false"`.

### C10 Tabs

Tabs switch the panel under them on the same page. They are used in 2 places, which are the 2 tabs of the Inbox (D16) and tabs inside a side panel. The W3C pattern ties each tab to a panel on the same page (https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), so pages with their own address use C10a and the task views use C44.

```html
<div role="tablist" style="display:flex;gap:var(--s-4);border-bottom:1px solid var(--border)">
  <button role="tab" aria-selected="true" style="height:var(--control-h);padding:0 var(--s-1);border:0;border-bottom:2px solid var(--text);margin-bottom:-1px;background:transparent;color:var(--text);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);cursor:pointer">To decide</button>
  <button role="tab" aria-selected="false" style="height:var(--control-h);padding:0 var(--s-1);border:0;border-bottom:2px solid transparent;margin-bottom:-1px;background:transparent;color:var(--text-2);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);cursor:pointer">Mentions</button>
</div>
```

The selected tab has black text, weight 500 and a 2 px black underline. The underline is black so that the accent stays rare. On touch each tab is at least 44 px wide.

### C10a Project links

The project links are the pages of one project, which are "Home", "Tasks", "Notes" and "Activity". They look like C10, but they are a `nav` of links, because each is a page with its own address.

```html
<nav aria-label="Meridian patient portal" style="display:flex;gap:var(--s-4);height:var(--header-h);align-items:stretch">
  <a href="#" aria-current="page" style="padding:0 var(--s-1);display:inline-flex;align-items:center;border-bottom:2px solid var(--text);color:var(--text);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);text-decoration:none">Tasks</a>
  <a href="#" style="padding:0 var(--s-1);display:inline-flex;align-items:center;border-bottom:2px solid transparent;color:var(--text-2);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);text-decoration:none">Notes</a>
</nav>
```

A guest gets 2 links, "Home" and "Tasks" (D11). A doc opened from the sidebar tree marks "Notes".

### C10b Filter chips

Filter chips narrow one list, and each chip shows its count. One chip is on at a time.

```html
<div role="radiogroup" aria-label="Show" style="display:flex;gap:var(--s-2);flex-wrap:wrap">
  <button role="radio" aria-checked="true" style="height:var(--control-h);padding:0 var(--s-3);border:1px solid var(--text);border-radius:var(--r-control);background:var(--surface);color:var(--text);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);font-variant-numeric:var(--num);display:inline-flex;align-items:center;gap:var(--s-1);cursor:pointer"><!-- check icon --> Open 35</button>
  <button role="radio" aria-checked="false" style="height:var(--control-h);padding:0 var(--s-3);border:1px solid var(--border-strong);border-radius:var(--r-control);background:transparent;color:var(--text-2);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);font-variant-numeric:var(--num);cursor:pointer">Overdue 2</button>
</div>
```

The chip that is on has a check icon, so "on" does not rest on a border colour (rule 17). Chips that are off have a `--border-strong` edge, so they read as buttons. A state chip with a count of 0 stays visible and reads "Overdue 0", so the row of chips does not jump. A type chip shows only for a type that has notes. The chips of the Activity feed are the 1 set with no counts, because that feed has no end.

A second question is asked with a C6 switch beside the chips, such as "Mine", so that "mine and overdue" needs no filter builder.

### C44 View switch

The view switch picks "Table", "Board" or "Timeline" for one task set. It is 3 joined C1 secondary buttons with words, `aria-pressed` on the chosen one, which has the `--hover` ground and weight 600. It sits at the right end of the chip line, so the table starts 1 row higher than with a second row of tabs.

## 5. People and status

### C11 Avatar

```html
<span role="img" aria-label="Priya Nair" style="width:var(--chip-h);height:var(--chip-h);border-radius:var(--r-full);background:var(--hover);color:var(--text);font:var(--w-medium) var(--t-micro)/var(--chip-h) var(--font);text-align:center;display:inline-block;flex:none">PN</span>
```

The initials use `--t-micro`. The full name stands beside the avatar wherever the column is 140 px or wider. In a narrower column the avatar stands alone, the name is in the row's label, and the side panel shows it in full. Sizes are `--chip-h` in rows and `--control-h` in the side panel and the user menu. A guest's avatar has a 1 px `--border-strong` ring, and the word "Guest" follows the name.

There is no avatar stack, because 2 people with the same initials cannot be told apart on touch. A cell with several people reads "5 people", or gives up to 2 first names.

### C12 Status badge

A status badge is an icon plus a word. The colour is extra.

```html
<span style="display:inline-flex;align-items:center;gap:var(--s-1);height:var(--badge-h);padding:0 var(--s-2);border-radius:var(--r-control);background:var(--danger-tint);color:var(--danger);font:var(--w-medium) var(--t-caption)/var(--lh-caption) var(--font);white-space:nowrap"><!-- alert icon at 12px --> Overdue 3 days</span>
```

| Badge | Icon | Text colour | Ground |
| --- | --- | --- | --- |
| To do | status-todo | `--text-2` | `--hover` |
| In progress | status-progress | `--text` | `--hover` |
| Done | status-done | `--ok` | `--ok-tint` |
| Blocked | status-blocked | `--danger` | `--danger-tint` |
| Overdue | alert | `--danger` | `--danger-tint` |
| At risk | alert | `--warn` | `--warn-tint` |
| On track | status-done | `--ok` | `--ok-tint` |
| Started | status-progress | `--text` | `--hover` |
| Not started | status-todo | `--text-2` | `--hover` |
| Proposed | quote | `--warn` | `--warn-tint` |
| Draft, waiting for names | status-todo | `--text-2` | `--hover` |
| Applied by AI | none, see C13 | `--text-2` | none |
| Accepted, Declined, Undone | check, close, undo | `--text-2` | `--hover` |
| New | none | `--accent` | `--selected` |
| Private | lock | `--text-2` | `--hover` |
| Processing | none, a 12 px spinner | `--text-2` | `--hover` |

A milestone uses "Done", "In progress", "Started", "Not started" and "At risk". A project uses "On track" and "At risk", by the rule in `specs/ProjectHome.md` (D33), and the reason always stands beside the word.

In a task row the status shows as the C43 button, and its menu carries the 4 words. "To do", "In progress" and "Done" show as the icon in the row. A blocked row and an overdue row also show their word badge, because a circle with a dash is not a known sign and only 3 of 76 sample tasks are blocked.

### C13 AI badge

The AI badge marks a record that the AI created or changed alone (rule 4).

```html
<span style="display:inline-flex;align-items:center;height:var(--badge-h);padding:0 var(--s-1);border:1px solid var(--border-strong);border-radius:var(--r-control);color:var(--text-2);font:var(--w-semibold) var(--t-micro)/var(--lh-micro) var(--font);flex:none"><abbr title="Applied by AI" style="text-decoration:none">AI</abbr></span>
```

It is neutral grey with a border and the 2 letters "AI". It has no sparkle icon and no colour. It always travels with C15 Proof, which carries the Undo button. In a row the badge is the 2 letters. Where there is room, such as the side panel and the inbox, the same badge holds the full words "Applied by AI" or "AI proposes" (`specs/_cross-C.md` pattern 2).

### C14 Progress bar

```html
<div style="display:flex;align-items:center;gap:var(--s-3);font:var(--t-body)/var(--lh-body) var(--font);font-variant-numeric:var(--num);color:var(--text)">
  <div role="progressbar" aria-valuemin="0" aria-valuemax="22" aria-valuenow="14" aria-label="M3 Booking flow" style="width:120px;height:var(--s-2);box-sizing:border-box;border:1px solid var(--border-strong);border-radius:var(--r-full);background:var(--hover);overflow:hidden;flex:none">
    <div style="width:64%;height:100%;background:var(--text)"></div>
  </div>
  14 of 22
</div>
```

The track has a 1 px `--border-strong` edge, so a bar at "0 of 18" still reads as an empty bar. The fill is black, and it is `--ok` only at 100 percent. The count always stands beside the bar, so the bar is never the only signal. The bar is 120 px wide in rows and full width in the project status line.

## 6. Proof and AI

### C15 Proof

Proof is the block that rule 5 requires on every AI task, decision and deadline change. It shows the quote, the speaker and the time, in that order, and it plays 10 seconds of audio. Above the block stands 1 line with the C13 badge in full words and the reason, such as "Applied by AI. You said this about your own work." A task made by hand shows "Added by Maya Okafor" in the same place and has no block.

```html
<figure style="margin:0;padding:var(--s-3);border-left:2px solid var(--border-strong);background:var(--sunken);border-radius:0 var(--r-control) var(--r-control) 0;display:grid;gap:var(--s-2)">
  <blockquote style="margin:0;font:var(--t-read)/var(--lh-read) var(--font);color:var(--text)">"I'll fix the timezone bug in the slot picker by Friday."</blockquote>
  <figcaption style="display:flex;align-items:center;gap:var(--s-2);flex-wrap:wrap;font:var(--t-small)/var(--lh-small) var(--font);color:var(--text-2)">
    <!-- C11 Avatar PN --> <span style="color:var(--text)">Priya Nair</span>
    <span style="font-variant-numeric:var(--num)">Tue 1 Dec, 10:14</span>
    <a href="#" style="color:var(--accent);text-decoration:underline;text-underline-offset:2px">Meridian weekly sync</a>
  </figcaption>
  <div style="display:flex;align-items:center;gap:var(--s-2)">
    <button style="height:var(--control-h);padding:0 var(--s-3);border:1px solid var(--border-strong);border-radius:var(--r-control);background:var(--surface);color:var(--text);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);display:inline-flex;align-items:center;gap:var(--s-2);cursor:pointer"><!-- play icon --> Play 10 seconds</button>
    <button style="height:var(--control-h);padding:0 var(--s-2);border:1px solid transparent;border-radius:var(--r-control);background:transparent;color:var(--text-2);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);display:inline-flex;align-items:center;gap:var(--s-2);cursor:pointer"><!-- undo icon --> Undo</button>
  </div>
</figure>
```

| State | Look |
| --- | --- |
| Playing | The button reads "Pause" and a 2 px black line grows along the bottom edge over 10 seconds |
| Full recording deleted by the timer | The clip still plays (D18). A line reads "Full recording deleted on 31 Dec. This clip stays." |
| Clips deleted too, by the admin's choice | The play button is replaced by "Audio deleted on 31 Dec. The quote stays." |
| From a private 1:1, reader is not one of its 2 people | The whole block is 1 line with the lock icon: "From a private 1:1". No quote, no speaker, no time, no clip, no link (D12) |
| Guest, item from a meeting the guest spoke in or an item shared with the guest | Quote, speaker, time and "Play 10 seconds". The note name is plain text with no link, because a guest never gets a transcript (D11, D37) |
| Guest, any other item | The guest does not get the item at all |
| Draft, waiting for names | The speaker reads "Speaker 2" with "Play sample" and "This is me". No Undo, because nothing is applied yet (D15) |
| Proposal, not applied | No Undo button. The parent C16 row has the actions |
| Accepted by a person | A line reads "Accepted by Maya Okafor, 3 Dec" with "Undo" for that person and for the task's owner (D3, D36) |
| Undo no longer offered | After a person edits or finishes the task, the Undo button is gone (D18). "Delete" in the panel's "More" menu remains |
| Undone | The block gets the line "Undone by Maya Okafor, 3 Dec" and a "Restore" quiet button |

A line under the buttons says what Undo will do, in `--text-2`: "Undo removes this task." on a task the AI created, and "Undo sets the date back to 18 Dec." on a change. Undo shows to the item's owner and to the project lead (`specs/_cross-A.md` section 4).

A click on the quote opens the transcript at that line in the side panel, without sound, for a reader who may read the transcript. "Play 10 seconds" is a separate button, so a person in a meeting can read proof in silence.

When the AI resolved a date, the "Due" field carries the help line with the words and the date, such as "by Friday: Fri 4 Dec".

The short form of proof, used inside rows, is the quote chip.

```html
<button style="max-width:100%;height:var(--chip-h);padding:0 var(--s-2);border:1px solid var(--border);border-radius:var(--r-control);background:var(--sunken);color:var(--text-2);font:var(--t-small)/var(--lh-small) var(--font);display:inline-flex;align-items:center;gap:var(--s-1);overflow:hidden;white-space:nowrap;text-overflow:ellipsis;cursor:pointer"><!-- quote icon at 12px --> Lukas, 10:27: "Our staff can't test before the twenty-first..."</button>
```

The chip opens the full proof in the side panel. On touch the chip's hit area is 44 px high through padding outside the visible border.

### C16 Proposal row

A proposal row shows one change that waits for a person (rule 4). It is a row with 2 lines and its actions always visible.

```html
<div role="row" style="padding:var(--s-3);display:grid;grid-template-columns:1fr auto;gap:var(--s-2) var(--s-4);align-items:center;border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <div style="font-weight:var(--w-medium)">Move M3 Booking flow from 18 Dec to 22 Dec <!-- C12 badge: Proposed --></div>
  <div style="grid-row:span 2;display:flex;gap:var(--s-2)">
    <!-- C1 primary --> <button>Accept change</button>
    <!-- C1 secondary --> <button>Edit</button>
    <!-- C1 quiet --> <button>Decline</button>
  </div>
  <div><!-- C15 quote chip: Lukas, 10:27 --></div>
</div>
```

The first line says what will change in plain words, with the old and the new value. In a list of proposals only the focused or first row shows a primary button, and the other rows show "Accept" as secondary, so the screen keeps 1 primary button. Section C owns the inbox layout.

| State | Look |
| --- | --- |
| Accepted | The row collapses to 1 line: "Accepted. M3 is now due 22 Dec." with an "Undo" quiet button. The line stays until the reader leaves the page (D36). After that, the Undo is in the C15 block of the item |
| Declined | "Declined." with "Undo", until the reader leaves the page. After that the item is in the "Declined" list for 30 days, with "Restore" (D18) |
| Accepted by the lead for another person | That person gets 1 notice with "Undo" (D3) |
| Scope set of a new project | The one place with a button for all lines, "Accept all 8" (D25). Each line stays editable |
| Error | The row stays, and a `--danger` line under it says "Could not save. Try again." |
| Not yours to accept | Buttons are replaced by "Waiting for Daniel Reyes" in `--text-2` |

### C17 Recording bar

The recording bar is the live strip that shows on every page while a recording runs, so that nobody is recorded without a sign.

```html
<div role="status" style="height:var(--header-h);padding:0 var(--s-5);display:flex;align-items:center;gap:var(--s-3);background:var(--danger-tint);border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <span style="width:var(--dot);height:var(--dot);border-radius:var(--r-full);background:var(--danger);flex:none"></span>
  <span style="font-weight:var(--w-medium)">Recording</span>
  <span style="font-variant-numeric:var(--num)">12:04</span>
  <span style="color:var(--text-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Meridian weekly sync, microphone and tab audio</span>
  <span style="margin-left:auto;display:flex;gap:var(--s-2)">
    <!-- C1 secondary --> <button>Pause</button>
    <!-- C1 secondary with a square icon --> <button>Stop and save</button>
  </span>
</div>
```

| State | Look |
| --- | --- |
| Recording | As above. The dot does not blink, and the time counts up |
| Paused | The word is "Paused", the dot is hollow, the ground is `--sunken` |
| Uploading | "Saving 64%" with a C14 bar. "Stop and save" is gone |
| Processing | "Working on your notes. About 6 minutes." The ground is `--sunken`, with a link "Open note" |
| Microphone lost | Ground `--danger-tint`, alert icon, "Microphone stopped at 12:04. The part before is saved." and a "Resume" button |

The bar sits above the page header and pushes the page down by 56 px (D7). It shows on the recorder's screen. The other members of the meeting get the C23 notice "Maya is recording Meridian weekly sync" (D13). Section C owns the bar's behaviour.

### C18 Privacy line

The privacy line says where data goes (rule 2). It sits at the foot of the sidebar and at the top of the record and upload screens.

```html
<a href="#" style="display:flex;align-items:center;gap:var(--s-2);min-height:var(--control-h);padding:0 var(--s-3);color:var(--text-2);font:var(--t-small)/var(--lh-small) var(--font);text-decoration:none"><!-- server icon --> Local models, no data leaves this server</a>
```

The line has 3 texts (D41), and every role sees it, guests included.

| Where CircleAI runs | Text | Look |
| --- | --- | --- |
| Self-hosted, local models | "Local models, no data leaves this server" | server icon, `--text-2` |
| Hosted by CircleAI | "Hosted by CircleAI in [REGION]. Models run on CircleAI servers." | server icon, `--text-2` |
| Self-hosted, an admin set a remote model | "Transcripts leave this server" (critique 03 item 16) | alert icon, `--warn` on `--warn-tint` |

It links to "Where your data goes", which every role may read. Only an owner or admin can change anything there.

## 7. Layers and feedback

### C19 Side panel

The side panel shows one record beside its list (rule 13). It is `--panel-w` wide, full height under the page header, with a `--border` line on its left.

```html
<aside aria-label="Task" style="width:var(--panel-w);height:100%;border-left:1px solid var(--border);background:var(--surface);display:grid;grid-template-rows:var(--header-h) 1fr;font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <header style="padding:0 var(--s-4);display:flex;align-items:center;gap:var(--s-2);border-bottom:1px solid var(--border)">
    <span style="color:var(--text-2)">Task</span>
    <span style="margin-left:auto;display:flex;gap:var(--s-1)"><!-- C2 open-page, C2 more, C2 close --></span>
  </header>
  <div style="padding:var(--s-4);overflow:auto;display:grid;gap:var(--s-5);align-content:start">
    <h2 style="margin:0;font:var(--w-semibold) var(--t-h2)/var(--lh-h2) var(--font)">Fix the timezone bug in slot picker</h2>
    <!-- fields, C15 Proof, comments -->
  </div>
</aside>
```

The list keeps its scroll position and the open row keeps the `--selected` ground, the accent bar and the heavier title. Arrow up and down move to the next row and the panel follows. `Esc` or Close shuts the panel. Below 1440 px the sidebar becomes the rail while the panel is open (D31). At 768 px the panel lies over the list. Below 768 px it covers the screen and Close becomes "Back".

The panel of a task, a milestone, a decision, a scope line and a proposal ends with the same comment box (C29), so people can discuss any of them (rule 11). Showing who else is looking at a record is left to the doc editor, which the base app already has.

### C20 Dialog

A dialog is for 2 cases only, which are a confirm before something that cannot be undone, and a short form of 1 to 4 fields.

```html
<div role="dialog" aria-modal="true" aria-labelledby="t" style="width:min(480px,calc(100vw - 32px));padding:var(--s-5);border:1px solid var(--border);border-radius:var(--r-panel);background:var(--surface);box-shadow:var(--shadow-float);display:grid;gap:var(--s-4);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <h2 id="t" style="margin:0;font:var(--w-semibold) var(--t-h2)/var(--lh-h2) var(--font)">Delete this recording?</h2>
  <p style="margin:0;color:var(--text-2)">The audio is removed from this server now. The note, the tasks and the quotes stay. You cannot undo this.</p>
  <div style="display:flex;justify-content:flex-end;gap:var(--s-2)"><!-- C1 secondary: Keep recording --><!-- C1 danger: Delete recording --></div>
</div>
```

The page behind gets a `rgba(27,27,24,0.32)` layer. Focus starts on the safe button. A change that can be undone never asks first. It acts and shows a C21 toast.

### C21 Toast

```html
<div role="status" style="min-width:280px;max-width:420px;padding:var(--s-2) var(--s-2) var(--s-2) var(--s-4);border-radius:var(--r-panel);background:var(--text);color:var(--bg);box-shadow:var(--shadow-float);display:flex;align-items:center;gap:var(--s-3);font:var(--t-body)/var(--lh-body) var(--font)">
  Task removed.
  <button style="margin-left:auto;height:var(--control-h);padding:0 var(--s-3);border:1px solid var(--bg);border-radius:var(--r-control);background:transparent;color:var(--bg);font:var(--w-medium) var(--t-body)/var(--lh-body) var(--font);cursor:pointer">Restore</button>
</div>
```

A toast sits at the bottom centre, 24 px from the edge, for 10 seconds. One toast shows at a time. `--bg` on `--text` is 16.80 to 1. After an Undo the toast offers "Restore". A toast is never the only place for a way back. The same button stays in C15 Proof and in the activity list.

### C22 Skeleton

```html
<div aria-hidden="true" style="height:var(--row-h);padding:0 var(--s-3);display:flex;align-items:center;gap:var(--s-3);border-bottom:1px solid var(--border)">
  <span style="width:16px;height:16px;border-radius:var(--r-full);background:var(--hover)"></span>
  <span style="width:40%;height:var(--s-2);border-radius:var(--r-full);background:var(--hover)"></span>
</div>
```

A loading list shows 6 skeleton rows under the real header, with `aria-busy="true"` on the list. Skeletons do not shimmer. If loading takes over 10 seconds, the list shows C24 with "This is taking longer than usual." and a "Try again" button.

### C23 Banner

A banner is a full-width line under the page header for a state of the whole page.

```html
<div role="alert" style="padding:var(--s-2) var(--s-5);display:flex;align-items:center;gap:var(--s-2);background:var(--danger-tint);color:var(--danger);border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font)">
  <!-- alert icon --> <span style="color:var(--text)">Tasks could not load. Your changes are safe.</span>
  <button style="margin-left:auto"><!-- C1 secondary -->Try again</button>
</div>
```

The kinds are error (`--danger`), warning (`--warn`) and note (`--text-2` on `--sunken`). The sentence is always in `--text`.

The recording notice is a note banner with the `--dot` in `--danger` in place of an icon. It reads "Maya is recording Meridian weekly sync" and shows to the members of that meeting, on every page, while the recording runs (D13, D27). It has no button.

### C24 Empty state

```html
<div style="margin:var(--s-7) auto 0;max-width:360px;text-align:center;display:grid;gap:var(--s-3);justify-items:center;font:var(--t-body)/var(--lh-body) var(--font);color:var(--text-2)">
  <strong style="font:var(--w-semibold) var(--t-h2)/var(--lh-h2) var(--font);color:var(--text)">No tasks yet</strong>
  <span>Record a meeting and CircleAI adds the tasks people take on, each with the words that were said.</span>
  <!-- the screen's one C1 primary button -->
</div>
```

An empty state has a title, 1 sentence and the screen's primary button. It has no drawing (rule 7). The no-access state uses the same part with a lock icon above the title and no button, or a secondary "Ask for access" button.

## 8. Navigation

### C25 Sidebar row

```html
<a href="#" aria-current="page" style="height:var(--control-h);margin:0 var(--s-2);padding:0 var(--s-2);border-radius:var(--r-control);background:var(--selected);color:var(--text);font:var(--w-medium) var(--t-small)/var(--lh-small) var(--font);display:flex;align-items:center;gap:var(--s-2);text-decoration:none">
  <!-- inbox icon --> Inbox
  <span style="margin-left:auto;font-variant-numeric:var(--num);color:var(--text-2)">3</span>
</a>
```

A row that is not current has a transparent ground and `--text-2` text, which is 6.16 to 1 on `--sunken`. The count is plain text with no pill. The Inbox count is the number of items that wait for this person's decision. A `--s-2` wide `--accent` dot after the word, with "new" in the label, marks applied items and mentions the person has not seen (`specs/_cross-A.md` section 6).

In the 64 px rail the row is a 44 px square with the icon and an `aria-label`. The Inbox icon carries its count as a number, "3" or "9+", in `--t-caption` on a `--surface` pill with a `--border-strong` edge at the top right. Only the Inbox gets a number in the rail, because "My tasks" is above 0 on most days.

### C26 Tree row

A tree row is a sidebar row with a chevron and an indent of 16 px per level. The chevron is its own 24 px button (44 px on touch) so that a tap on the name opens the page and a tap on the chevron opens the branch. Each page shows its type icon. The tree goes 3 levels deep in the sidebar, and deeper pages show in the page itself.

### C27 Breadcrumb

```html
<nav aria-label="Breadcrumb" style="display:flex;align-items:center;gap:var(--s-2);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text-2)">
  <a href="#" style="color:var(--text-2);text-decoration:none">Meridian patient portal</a>
  <!-- chevron-right icon at 12px -->
  <span aria-current="page" style="color:var(--text);font-weight:var(--w-medium)">Tasks</span>
</nav>
```

The breadcrumb has 3 levels at most. A long project name is cut in the middle level first.

### C28 Command palette

The palette is a C20 dialog shell, 640 px wide, 96 px from the top, with no title.

```html
<div role="dialog" aria-label="Search and commands" style="width:min(640px,calc(100vw - 32px));border:1px solid var(--border);border-radius:var(--r-panel);background:var(--surface);box-shadow:var(--shadow-float);overflow:hidden;font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <div style="height:var(--header-h);padding:0 var(--s-4);display:flex;align-items:center;gap:var(--s-2);border-bottom:1px solid var(--border)">
    <!-- search icon --> <input aria-label="Search" placeholder="Search tasks, notes and what was said" style="flex:1;border:0;outline:0;background:transparent;font:var(--t-read)/var(--lh-read) var(--font);color:var(--text)">
  </div>
  <div role="listbox" style="max-height:400px;overflow:auto;padding:var(--s-1)">
    <div style="padding:var(--s-2) var(--s-2) var(--s-1);font:var(--w-medium) var(--t-caption)/var(--lh-caption) var(--font);color:var(--text-2)">Said in meetings</div>
    <div role="option" aria-selected="true" style="min-height:var(--row-h);padding:var(--s-2);border-radius:var(--r-control);background:var(--selected);display:grid;grid-template-columns:16px 1fr auto;gap:var(--s-2);align-items:start">
      <!-- quote icon --> <span>"...so the <strong>eighteenth</strong> won't work for us."<br><span style="font-size:var(--t-small);color:var(--text-2)">Lukas Brandt, Meridian weekly sync, 1 Dec 10:27</span></span>
      <span style="font-size:var(--t-small);color:var(--text-2)">Enter</span>
    </div>
  </div>
</div>
```

Results come in 5 groups in this order: Do, Go to, Tasks, Notes, Said in meetings. "Do" holds 3 commands, which are "Record a meeting", "New task" and "New note". Each group shows 5 rows at most. The key hint shows on the selected row only.

The list's height follows the visible viewport (`visualViewport`), so on an iPad the on-screen keyboard does not cover the results. The list is `max-height:min(400px, calc(100dvh - 96px - var(--header-h) - 24px))`. The keyboard's real height on an iPad was not measured.

A typed date such as "18 Dec" matches lines where the date was said in words, because the index stores the resolved date beside each transcript line (ruling 9).

### C29 Comment and activity line

```html
<div style="display:grid;grid-template-columns:24px 1fr;gap:var(--s-2);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <!-- C11 Avatar --> 
  <div><span style="font-weight:var(--w-medium)">Maya Okafor</span> <span style="font-size:var(--t-small);color:var(--text-2);font-variant-numeric:var(--num)">Yesterday, 16:20</span><br>Can you check the daylight saving case too?</div>
</div>
```

An activity line is the same grid with 1 sentence in `--text-2`, for example "AI added this task from Meridian weekly sync". A change made by the AI shows the C13 badge in place of an avatar. A mention is the person's name in weight 500 with a `--hover` ground.

### C30 Milestone row

A milestone row is a C7 row with the template `1fr 96px 200px 140px`, which holds the name, the due date, a C14 bar with its count, and a C12 badge.

```html
<div role="row" tabindex="0" style="min-height:var(--row-h);padding:0 var(--s-3);display:grid;grid-template-columns:1fr 96px 200px 140px;align-items:center;gap:var(--s-3);border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <span style="font-weight:var(--w-medium)">M3 Booking flow</span>
  <span style="font-variant-numeric:var(--num)">18 Dec</span>
  <!-- C14: 14 of 22 -->
  <!-- C12: At risk -->
</div>
```

### C31 Section header

```html
<div style="display:flex;align-items:baseline;gap:var(--s-3);margin-bottom:var(--s-2)">
  <h2 style="margin:0;font:var(--w-semibold) var(--t-h2)/var(--lh-h2) var(--font);color:var(--text)">Milestones</h2>
  <span style="font:var(--t-small)/var(--lh-small) var(--font);color:var(--text-2);font-variant-numeric:var(--num)">2 of 5 done</span>
  <a href="#" style="margin-left:auto;color:var(--accent);text-decoration:underline;text-underline-offset:2px;font:var(--t-body)/var(--lh-body) var(--font)">Open timeline</a>
</div>
```

A section has 1 link at most, on the right.

## 8b. Capture parts for sections A and C

### C32 Transcript line

A transcript line is one thing a person said, with the time as a button that plays from there.

```html
<div style="display:grid;grid-template-columns:56px 1fr;gap:var(--s-3);padding:var(--s-2) 0;font:var(--t-read)/var(--lh-read) var(--font);color:var(--text)">
  <button aria-label="Play from 10:27" style="height:var(--lh-read);padding:0;border:0;background:transparent;color:var(--accent);font:var(--t-small)/var(--lh-read) var(--font);font-variant-numeric:var(--num);text-decoration:underline;text-align:left;cursor:pointer">10:27</button>
  <div><span style="font:var(--w-medium) var(--t-small)/var(--lh-small) var(--font);color:var(--text-2);display:block">Lukas Brandt</span>Our staff can't test before the twenty-first, so the eighteenth won't work for us.</div>
</div>
```

The speaker name shows only when the speaker changes. A line that backs a task, a decision or a date change has a `--sunken` ground and a 2 px `--border-strong` left edge, the same look as C15. The line now playing has the `--selected` ground. On touch the time button has a 44 px hit area.

### C33 Speaker field

A speaker field names one voice (ruling 8). It is a C5 field whose label is "Speaker 1" with a "Play sample" C1 secondary button beside it, and whose control is a C4 menu of project members plus "Someone else". Chosen names show as C11 avatar plus name.

| State | Look |
| --- | --- |
| Not named | Label "Speaker 2", "Play sample", and the button "This is me" for any member who spoke (D15, D23) |
| Suggested from the series | The name is filled in, with the words "From last week" in `--text-2`. 1 tap confirms it (D2) |
| "This is me" tapped | Avatar, name and "Confirmed by Priya Nair". Her own items are applied at that moment (D23) |
| Confirmed by the recorder or lead | Avatar and name. "Change names" stays as a quiet button |
| Outside speaker | "Someone else", with a name field. The row reads "1 outside speaker" |

A voice memo by 1 person has no speaker field.

### C34 Upload area

```html
<label style="min-height:160px;padding:var(--s-5);border:1px dashed var(--border-strong);border-radius:var(--r-panel);background:var(--surface);display:grid;gap:var(--s-2);place-content:center;justify-items:center;text-align:center;font:var(--t-body)/var(--lh-body) var(--font);color:var(--text-2);cursor:pointer">
  <!-- upload icon -->
  <span style="color:var(--text);font-weight:var(--w-medium)">Choose a recording</span>
  <span>Or drop a file here. Audio or video, from any phone or watch recorder.</span>
  <input type="file" accept="audio/*,video/*" style="position:absolute;opacity:0;width:1px;height:1px">
</label>
```

A file over the area turns the border to `--accent` and the ground to `--selected`. An upload in progress shows the file name, a C14 bar with a percent and a "Cancel" quiet button. A failed upload shows a `--danger` line with the reason and "Try again". The dashed border is the one dashed line in the system.

### C35 Step marker

A step marker shows progress through a short setup, such as "Step 2 of 3", as plain text in `--text-2` above the step title, with a full-width C14 bar under the page header. It has no numbered circles.

### C36 Record button

The record button is a C1 secondary button with a 10 px `--danger` dot in place of an icon and the word "Record". It lives in the sidebar under Search (`specs/Shell.md`). In the 64 px rail it is a 44 px square with the dot and an `aria-label`. On the phone it is the middle entry of C39. Guests do not get it (D6). While a recording runs, the button is replaced by C17.

### C37 Level meter

A level meter is 5 bars, each 4 px wide with a 2 px gap, 4 to 16 px high, in `--text`, that follow the sound level. After 10 seconds of silence the bars turn `--text-off` and the words "No sound" show beside them in `--warn` with the alert icon.

### C38 Processing steps

Processing steps are 3 named steps in a row, which are "Writing the transcript", "Finding tasks and decisions" and "Waits for speaker check". Each step is an icon plus words: status-done for finished, a 12 px spinner for running, status-todo for waiting and alert in `--danger` for failed.

### C39 Bottom bar

The bottom bar is the phone's navigation. It is `--header-h` high plus the safe area, has a `--border` line on top and holds 3 entries in this order: "Inbox", "Record", "My tasks" (D22). Each is an icon over a word in `--t-caption`. The current entry is `--text` with weight 500, and the others are `--text-2`. A count shows as text after the word, as in "Inbox 3".

"Record" is the middle entry. Its icon sits in a 56 px circle with a `--danger` ground and a white mic icon, and the circle rises 16 px above the bar's top line. The word "Record" stays under it. A guest's bar has 2 entries, "Inbox" and "My tasks".

### C40 Sheet

A sheet is C19 on the phone. It covers the full height, its header has "Back" on the left, and its one primary button is fixed at the bottom at full width.

## 8c. Parts added in round 2

### C41 Share dialog

The share dialog gives a guest 1 project, or 1 item (flow 11 in `Flows.md`). It is a C20 with 1 or 2 fields.

```html
<div role="dialog" aria-modal="true" aria-labelledby="s" style="width:min(480px,calc(100vw - 32px));padding:var(--s-5);border:1px solid var(--border);border-radius:var(--r-panel);background:var(--surface);box-shadow:var(--shadow-float);display:grid;gap:var(--s-4);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <h2 id="s" style="margin:0;font:var(--w-semibold) var(--t-h2)/var(--lh-h2) var(--font)">Share this project with a guest</h2>
  <!-- C5 field: "Guest's email", value lukas@meridianclinic.example -->
  <p style="margin:0;color:var(--text-2)">A guest sees the project home, tasks that land on them, and items from meetings they spoke in. A guest never gets a transcript or a full recording.</p>
  <div style="display:flex;justify-content:flex-end;gap:var(--s-2)"><!-- C1 secondary: Cancel --><!-- C1 primary: Share project --></div>
</div>
```

Opened from "Share" in the project home header, it shares the project. Opened from "Share with guest" in an item's "More" menu, its title is "Share this item with Lukas Brandt", it has no email field, it shows the item's quote as the guest will see it, and its button is "Share item". The lead, the owner and an admin may share a project. A member may share an item they can read. An item from a private 1:1 cannot be shared.

### C42 Invite people dialog

The invite dialog adds members (flow 3). It is a C20 with 1 text area, "Email addresses, one per line", a C4 menu "Role" with "Member" as the default, and the buttons "Cancel" and "Send invites". Under the field a line says "8 people will get an email with a link." When the server cannot send mail, the button is "Copy invite link", as Orbit offers (D20). Only an owner or admin sees "Invite people", at the foot of the sidebar.

### C45 Timeline row

A timeline row is a C7 row whose last cell is a strip of days (D34).

```html
<div role="row" style="min-height:var(--row-h);display:grid;grid-template-columns:280px 1fr;align-items:center;border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text);cursor:pointer">
  <span role="gridcell" style="padding:0 var(--s-3);display:flex;align-items:center;gap:var(--s-2);min-width:0"><!-- status icon --><a href="#" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text);text-decoration:none">Fix the timezone bug in slot picker</a></span>
  <span role="gridcell" style="position:relative;height:100%">
    <span aria-label="Due 4 Dec" style="position:absolute;left:276px;top:50%;width:var(--s-3);height:var(--s-3);margin:calc(-1 * var(--s-3) / 2);background:var(--text);transform:rotate(45deg)"></span>
  </span>
</div>
```

A task row has 1 diamond on its due date. An overdue task's diamond is `--danger` and the row has the "Overdue" badge. A milestone row is a C9 header whose strip holds a bar, `--s-2` high, from its start to its due date, filled to its done share, with the count "14 of 22" after the bar. A proposed date is a hollow diamond with a `--border-strong` edge and the words "Proposed 22 Dec" beside it. Today is a 1 px `--accent` line with "Today, 3 Dec" on top. The whole row is the target, so every target is `--row-h` high. The diamond itself is not a control.

The name column is 280 px with the panel closed and 200 px with it open. The strip scrolls sideways under a sticky date line.

### Names used in section C

| Name in `_cross-C.md` | Part here |
| --- | --- |
| Button, Select, Checkbox, Switch, FormField, Dialog, Toast, Skeleton, EmptyState | C1, C4, C6, C6, C5, C20, C21, C22, C24 |
| Radio | C6 with `type="radio"`, same size and label rule |
| Popover | The C4 shell (border, `--r-panel`, `--shadow-float`) with free content, 360 px wide |
| Row, Table, GroupHeader, Tabs, Badge, Avatar, SidePanel | C7, C7 with C8, C9, C10, C12, C11, C19 |
| ChecklistRow | C7 with a status-done or status-todo icon and a C3 link |
| QuoteChip, AudioClip | C15, short and full form |
| AIBadge, ProposalRow, RecordingBar | C13, C16, C17 |
| Notice | C23 used inline, with `--r-control` corners and no button |
| TranscriptLine, SpeakerChip, UploadRow | C32, C33, C34 |
| ProcessingSteps, LevelMeter, RecordButton, BottomBar, Sheet | C38, C37, C36, C39, C40 |
| PageHeader | The 56 px header in `specs/Shell.md` section 3 |

## 9. Where each part comes from in the base app

Rule 14 asks for the base app's real components. Paths are from study 04 and were not opened by me.

| Component | Orbit part to restyle | New work |
| --- | --- | --- |
| C1, C2, C4, C5, C6, C20 | shadcn "base-nova" parts in `apps/web/src/components/ui/` | Tokens, and 44 px on coarse pointers |
| C7, C8, C9 | `TaskRow.tsx` and the list view | Fewer columns |
| C10, C10a, C44 | View tabs in docs databases, and Orbit's Week, Month, Quarter switch | Restyle |
| C43 | The status circle on Orbit's task rows (`web-list.webp`) | 44 px target |
| C45 | Orbit's timeline in `features/tasks/timeline/` | Milestone headers, the proposed mark. Drag is switched off in version 1 |
| C41, C42 | Orbit's Members page and its invite link | Restyle, new guest text |
| C11 | Orbit avatars | Remove colour |
| C19 | None. Orbit's task detail is a full page with a 280 px rail | New. Medium cost |
| C21 | `sonner` | Restyle |
| C25, C26, C27 | `SidebarNav.tsx`, the docs page tree, page breadcrumbs | Remove icon tiles |
| C28 | `CommandPalette.tsx` on `cmdk` | Add the "Said in meetings" group |
| C29 | Task comments and activity | Restyle |
| C13, C15, C16, C17, C18, C32, C33 | None | New. These are the CircleAI parts |
| C34 | Orbit's file upload in the editor | Restyle |
| C12, C14, C30, C31, C22, C23, C24 | Small parts | New, low cost |

## 10. Left out

- Cards, stat tiles, charts and sparklines (rules 8 and 13).
- Tooltips that carry information. A `title` may repeat a visible label and nothing more, because touch has no hover.
- Colour labels, priority flags and task IDs.
- A sparkle icon or a gradient for AI.
- Drag handles. Each drag has a menu path.
- Avatar stacks.
- Column sorting, until a user test asks for it.
- Pagination. Lists scroll, and Orbit already uses TanStack Virtual.

## 11. What sections A and C should check

Parts C15 to C18 and C32 to C35 are used most by section C. If a screen needs a part that is not here, build it from C5, C7 and C11 and tell the lead, so that it gets a number here.


## Phone button order (rule 34)
On phones, "Decline" (or the other secondary action) sits left and the primary button fills the row to the right edge. The same applies in the phone side sheet, with 44 px controls.
