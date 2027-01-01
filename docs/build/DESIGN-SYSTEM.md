# CircleAI design system, philosophy and guideline

Written 16 Dec 2026. This is the standard that testers use to judge a CircleAI screen. It does not replace `design-debate/design/RULES.md` (the owner's rules) or `design-debate/design/DESIGN-SYSTEM.md` (the first token draft). It joins them to what the code does today and to the Linear and Notion behaviour the owner asked us to match.

Words used for status. "Built" means a test or the code shows it. "Proposed" means the code does not have it yet. Where the owner's boards and the code disagree, the code value is written and the difference is listed in the report, not hidden.

Sources for the Linear and Notion claims are at the end of Part D. Claims with no source are marked "from memory, not verified".

## Part A. Philosophy

Eight principles. Each has one sentence of why and one test that a person can run.

| # | Principle | Why | Concrete test |
| --- | --- | --- | --- |
| 1 | Speed is a feature | A screen that waits for the server feels broken, and Linear and Notion never wait. | Throttle the network to 2 s, change a status: the new value shows within 100 ms. |
| 2 | Keyboard first, and every control has a shortcut and a visible hint | Power users stay on the keys, and a key nobody can find does not exist. | Open a task and press `S`, `P`, `A`, `L`, `Shift+D`: each opens its picker, and each control shows its key in a tooltip or menu hint. |
| 3 | One place for one thing | Two homes for one fact drift apart, as the Home and Insights blocked counts did. | Pick one number, such as tasks done: it reads the same on Home, Work, Projects, Insights and the guest page. |
| 4 | Calm density | Many rows must fit without noise, so the owner can scan a project in one look. | At 1440 a list row is 40 px, uses 3 greys and 1 accent, and holds no more than 5 elements. |
| 5 | Motion explains and never decorates | Movement shows where a thing came from or went to. | List every transition: each one is 120, 200 or 320 ms, and under reduced motion each is 0.01 ms. |
| 6 | Empty states teach and offer the next action | A blank area is where new users leave. | Open a project with no tasks: one sentence, one primary button and the key hint, no blank space under the tabs. |
| 7 | Nothing only on hover | iPad and phone have no hover, and keyboard users cannot reach it. | Tab through a row: every row action shows on focus, and on a touch device it shows without hover. |
| 8 | Truth over decoration | Numbers, states and dates come from the data, and a colour never carries meaning alone. | Each state chip holds an icon and a word, and each count equals the count from the API. |

## Part B. Foundations

All values below were read from `base/apps/web/src/index.css` and the tests `tokens.test.ts` and `motion.test.ts` on 16 Dec 2026. Anything the code does not have is marked proposed.

### Type scale (built, with 2 exceptions below)

| Token | Size / line height | Use |
| --- | --- | --- |
| `--text-2xs` | 11 / 16 px | Avatar initials and the "AI" badge only (design rule) |
| `--text-xs` | 12 / 16 px | Table headers, meta, badges |
| `--text-sm` | 13 / 20 px | Sidebar rows, secondary lines |
| `--text-base` | 14 / 20 px | Default text, row titles |
| `--text-lg` | 16 / 26 px | Notes, quotes, input text on touch (stops iOS zoom: inputs are 16 px below the md breakpoint) |
| `--text-xl` | 20 / 28 px | Section and panel titles |
| `--text-2xl` | 28 / 36 px | Page title per the first draft |

Font: Inter, with `Inter Variable` first (owner ruling 26, do not raise again). Dates and counts use tabular numbers (`--num`). Weights 400, 500, 600.

Exceptions the tester must know: the base layer sets `h1` to 24 px, `h2` to 18 px and `h3` to 15 px, which are not tokens. The page title in `Pane.tsx` is 20 px (`text-xl`) or 13 px. See the report for the list.

### Spacing, radius, size (built)

| Group | Values |
| --- | --- |
| Spacing, 4 px grid | 4, 8, 12, 16, 24, 32, 48 px (`--s-1` to `--s-7`). Page side padding 24 px |
| Radius | 3 px (xs), 6 px (control, buttons, inputs, rows), 10 px (panels, dialogs, popovers), full (avatars, bars) |
| Control height | 32 px, and 44 px when the pointer is coarse (`--control-h`) |
| Row height | 40 px, and 48 px on touch (`--row-h`) |
| Icon | 16 px, and 20 px on touch (`--icon`), inline stroke, no emoji |
| Layout | Sidebar 260 px, rail 64 px, header 56 px, side panel 440 px (400 px below 1200 px and on touch) |
| Shadow | One floating shadow, `0 8px 24px` at 12 percent, only on layers that float over content. Lists and panels in the layout have none |

### Colour roles (built, light theme)

| Role | Token and value | Use |
| --- | --- | --- |
| Ground | `--bg` #FCFCFA, `--surface` #FFFFFF, `--sunken` #F5F5F2 | Page, inputs and popovers, sidebar and quote blocks |
| State of a row | `--hover` #EEEEEA, `--selected` #EAF0FD | Hover or press, the open row (plus a 2 px accent bar) |
| Ink | `--text` #1B1B18, `--text-2` #5C5C56, `--text-off` #8E8E88 | Text, secondary text, disabled only |
| Lines | `--border` #E4E4DF, `--border-strong` #85857F | Dividers, and the edges of inputs and checkboxes |
| Accent | `--accent` #2F56C8, `--on-accent` #FFFFFF | The primary button, links, focus ring, the selected row. Nothing else |
| State | `--ok` #1E7445, `--warn` #8A5300, `--danger` #B42318, each with a `-tint` | Done, at risk or proposed, overdue or blocked. Always with an icon and a word |

A dark set exists in `index.css` (`:root.dark`). It is only contrast-checked in the tests. The owner's boards draw no dark screen, so a tester judges the light theme and reports dark only as extra.

### Icons (built, one gap)

Inline stroke SVG, 24 unit grid, `currentColor`, stroke 1.75, round caps, no fill, drawn at `--icon`. No emoji anywhere. Gap: the project `CLAUDE.md` for other repos asks for Font Awesome, but CircleAI uses inline SVG (owner rule 16), so follow this file for CircleAI.

### Motion tokens and durations (built)

The app uses the Walbox motion tokens, 75 ms (press), 120 ms (fast), 170 ms (base) and 250 ms (slow) with the curve (0.2, 0.75, 0.25, 1); the numbers 120, 200 and 320 ms in the motion tokens table below and in the rubric (C03, C89) are superseded.

| Token | Value | Use |
| --- | --- | --- |
| `--dur-fast` | 120 ms | Hover, press, row fade, tooltip, menu and popover open or close |
| `--dur-base` | 200 ms | Side panel slide, column glide in lists, dialog |
| `--dur-slow` | 320 ms | The largest moves (full height panel, view change) |
| `--ease-out` | cubic-bezier(0.23, 1, 0.32, 1) | Things entering |
| `--ease-in-out` | cubic-bezier(0.77, 0, 0.175, 1) | Moves on screen |
| `--ease-drawer` | cubic-bezier(0.32, 0.72, 0, 1) | The panel (a third curve, see the report) |

Rules from the guideline in `GAPS.md`: nothing above 400 ms except a loading bar. Only opacity and transform animate, apart from the list grid column. Panels slide 16 px and fade. Dialogs and menus fade and scale from 0.98. Rows fade in when added and shrink out in 160 ms. Skeleton pulse 1.5 s. Never animated: text inside a table cell, sort and filter results, counters, the Today line, hover on dense rows. Under `prefers-reduced-motion: reduce`, every duration becomes 0.01 ms, the skeleton and the progress bar stand still, and scroll is instant (built, tested).

### Density and focus (built)

- Focus ring: `--shadow-focus`, a 2 px gap in `--bg` plus a 2 px `--accent` ring, on every focusable element and on `:focus-visible`.
- Page: the header is 56 px at every width. The list column widths are tokens (`--task-columns`, `--work-columns`, `--milestone-columns`), and on a phone names get the room and pairs drop to a second line.
- The Work list is a container (`work`): below 56 rem the Owner column is an avatar, and in Vietnamese the Due column is 128 px.

### Touch targets (built)

With `any-pointer: coarse` and width under 1200 px: controls 44 px, rows 48 px, icons 20 px, panel 400 px, inputs 16 px text. `tokens.test.ts` checks the 44 px rule. A hover effect is allowed only through the `hover-fine` variant (a fine pointer that can hover).

## Part C. Patterns

Each pattern gives its anatomy and numbers a tester can measure. "Built" is the state of the code on `main`. Linear and Notion behaviour is in Part D.

### C1. List row (Work list, built)

1. Height 40 px (48 touch), 1 px `--border` under it.
2. Left to right: checkbox on hover or focus or when selecting, status icon that opens the status picker, key (`MER-12`), title, chips (feature, labels, AI), owner avatar 24 px, due date, progress.
3. Hover or focus: `--hover` fill. Open row: `--selected` plus a 2 px accent bar and a weight 600 title.
4. The row title is a link. `J` and `K` move focus, `X` selects, `Enter` or `O` opens.
5. Overdue reads "Overdue 3 days" in `--danger` with its icon, and the date never replaces the word.

### C2. Board card (built)

1. A column per status. Cards show title, owner avatar, due chip, sub-task count and an AI mark only when a model wrote it.
2. Columns snap on touch with an edge fade (built in `175`, tested by Neo as open on 768).
3. Each drag has a menu path ("Move to"). Blocked has a column or a chip with the reason.

### C3. Task detail panel (side panel, built)

1. Header: breadcrumb `Project / Milestone / key`, copy link button, `N of M` with `J` and `K`, More menu, Close X (44 px on touch).
2. Title first: 24 px, inline edit, no box until hover, saves on blur and shows "Saved" that fades.
3. Property rows: one column, label left (96 px, 13 px medium muted), value right, rows 32 px (a hover fill, no boxes). Rows are Status, Priority, Owner, Due, Start, Labels, Feature, Milestone. Each value opens a picker.
4. Sections in this order: Sub-tasks, Description, Linked tasks, Comments and activity. Section headings are 14 px semibold sentence case. The title is the only large text.
5. The panel is 440 px (400 below 1200). It never scrolls sideways.

### C4. Full task page (built)

Same content as the panel in two columns: description and sub-tasks left, sticky properties right, from 1024 px. The breadcrumb and the header are the same as the panel.

### C5. Sub-tasks (built)

Heading "Sub-tasks" with a progress ring and `2 of 3`. Each row: checkbox, title, assignee avatar, due chip. Below the rows an input with the hint "Enter to add". Done rows turn grey and strike through.

### C6. Relations (built)

One "Add relation" menu (Blocked by, Blocks) when a task has no links. With links, two small lists with the linked task's key, title, status and a remove X. A loop is refused with a message. The picker opens again after Escape.

### C7. Description editor (built)

Block editor with a slash menu, headings drawn as headings (no `##` text), placeholder in an empty box. A saved PRD or description opens on click. A second edit while a save runs must not be lost (the service answers `409` on a conflict).

### C8. Activity and comments (built, one gap)

One feed per project. Each row: avatar, name, verb, relative time within 7 days ("2 minutes ago"), the full date in the `title`. The comment box is one line that grows, with an emoji button, a file button and an `@` mention list. `Mod+Enter` sends. The Send button is disabled until text exists. Replies show a link on hover, on focus and on touch. Gap: a doc edit by the service has no actor name in some rows.

### C9. Quick create row (built)

An inline input "New task". `Enter` adds the task, keeps focus, clears the box. `Esc` cancels. The new row shows within 100 ms with a pending look, and a failure removes it with a toast that has "Try again".

### C10. New task dialog (built, one gap)

Opens with `C` or the New task button, with the open project preset and a template menu. Title, project, milestone, feature, owner, due. `Mod+Enter` creates. `Mod+Shift+Enter` creates and keeps the dialog for the next one (the "Create more" behaviour). Gap: the toggle itself is not drawn in the dialog (finding 40 in `GAPS.md`, check the build).

### C11. Select bar (built)

Appears at the bottom when one row or more is ticked. Reads "N selected", then Status, Owner, Priority, Labels, Due, Feature, Delete, Clear. It has `role="toolbar"`. `Esc` clears. `Shift+click` selects a range. Delete asks to confirm, or offers Undo.

### C12. Command palette (built)

`Cmd` or `Ctrl` plus `K`, also `/`. Groups: Go to, Tasks, Said in meetings, Do. Typing filters, the match is bold, `Enter` runs, `Esc` closes. With a task open there is a "This task" group (Assign to me, Set due tomorrow, Set due next week). A command shows its key at the right. Opens within 100 ms.

### C13. Pickers (built)

Status, Priority, Owner, Labels, Due, Feature, Milestone use one popover (`SearchPicker`): a search field, rows with icon or avatar and name, a check on the current value, a "Recent" group on top, and a "No owner" row. Type to filter. Number keys pick a status. Date picker: Today, Tomorrow, In 1 week, No date, a typed date ("fri", "dec 20") and a calendar.

### C14. Assignee and member avatar (built)

24 px grey circle with initials at 11 px. Full name in the picker, the tooltip and the screen reader name. The AI badge is neutral and never a colour.

### C15. Page header (built)

56 px high at every width. Left: breadcrumb or title (one size, see Part E check 26). Right: the one primary button, then secondary controls. On a phone the one primary action sits at the bottom (owner rule 34).

### C16. Empty states (built for most, see below)

The quoted words in the table are the target wording, and the live text may differ. One rule: one sentence that says what the area is for, one primary button, one key hint. No second button while an add row is open. A token-only picture is allowed, no emoji.

| Area | What it shows |
| --- | --- |
| Project with no tasks | "No tasks yet. Add one below, or press C." with the New task button |
| Project with no milestones | "Add the milestones of this project." with the preset dates, and Share still visible |
| Project with no decisions | "No decisions yet. A decision made in a meeting lands here with its quote." with "Add decision" |
| Project with no context | "Add what the assistant should know: goals, rules, people." with "Add an entry" |
| Project with no meetings | "No meetings yet." with "Record" and "Upload a recording" |
| List filtered to nothing | "Nothing matches." with "Clear filters" |
| Search with no result | The words searched, and a way to widen the search |

A tab that has no screen yet must not show a blank page.

### C17. Roadmap and milestone row (built)

Milestone row: name, date ("Fri 18 Dec", or "Thu 6, 18 thg 12" in Vietnamese), state chip (icon and word), `n of m` tasks, progress bar (black, not green). It counts its tasks, and the tasks of its features. The arrow always reveals rows, even done ones. The deadline shows beside the name, and a slip keeps its note in the date history.

### C18. Loading skeleton (built, partly)

Rows fade in after 150 ms (so fast loads do not flash). Pulse 1.5 s, radius 8 px. A 2 px top progress bar after 150 ms on route changes. The shell (sidebar and top bar) shows first. Gap: on a slow network the first paint is a blank page with a spinner for 10 to 24 s (UI-TEST 170, 179).

### C19. Error toast (built)

A failed write reverts the value, shows a toast in plain words with "Try again" (never the raw browser text such as "Failed to fetch"). The typed text stays. A failed load keeps the shell and shows an error panel with Retry.

### C20. Not built, proposed

Priority and labels are built, but a drag grip on rows, a Blocked board column, a Connect AI page, a viewer role, and a bulk paste of a task list are not (SIMULATION faults 4 and 7, UI-TEST 160).

## Part D. Linear and Notion comparison

"Does today" is what CircleAI does on `main`. "Gap" is the difference. Severity: high means a user cannot finish a job or loses trust, medium means it is slower or confusing, low means polish.

| Behaviour | What Linear does | What Notion does | What CircleAI does today | Gap, severity |
| --- | --- | --- | --- | --- |
| New item key | `C` opens the issue composer; `Alt+C` starts from a template (Linear docs) | `Cmd+N` makes a page; `/page` in the slash menu (Notion help) | `C` opens New task with the open project; `Mod+Enter` creates | None for `C`. Templates have no key. low |
| Create more | The composer can keep going for the next issue (from memory, not verified on a page I could read) | Not applicable (a database row) | `Mod+Shift+Enter` exists in the registry | The toggle is not drawn. medium |
| Property keys | Status, assignee, priority, labels, due date each have a key on a focused issue (from memory) | Properties are clicked, `@` sets people and dates (Notion help) | `S`, `A`, `I`, `P`, `L`, `Shift+D`, `Shift+M` in `commands.ts` | Needs a tester to confirm each opens a picker. medium |
| Command menu | `Cmd+K` acts on the open issue (Linear docs) | `Cmd+K` or `Cmd+P` searches pages; `/` opens the block menu (Notion help) | `Cmd+K`, `/`, groups Go to and Tasks | No "Said in meetings" group in the live build. low |
| List navigation | `J` and `K` or arrows move, `X` selects, `Shift+click` a range, `Cmd+A` all, `Esc` clears (Linear docs) | Arrow keys in a table (from memory) | `J`, `K`, `X`, `Shift+J`, `Shift+K`, `Mod+A`, `Esc` | None found in the registry. A hand test is needed. low |
| Go to | `G` then a letter jumps (from memory) | Sidebar, search | `G A`, `G T`, `G M`, `G W`, `G O` and more | The `?` dialog must list only keys that work. medium |
| Optimistic update | Changes show at once and roll back on error (from memory) | Same (from memory) | Status change is optimistic with a toast; create task is optimistic | Create row for features and projects is not. medium |
| Skeleton and shell | Shell shows first, then a skeleton (from memory) | A thin progress bar (from memory) | Skeleton after 150 ms, 2 px bar; blank page with spinner on a very slow first paint | First paint. medium |
| Sub-tasks | Sub-issues with progress, assignee and due on each row (from memory) | Sub-items you can nest in toggles in table, list and timeline views, or show flat (Notion help) | Sub-tasks with ring, assignee, due chip; features hold tasks | Sub-task rows have no inline status picker. low |
| Relations and dependencies | Blocked by, Blocks, related (from memory) | Dependencies link tasks in sequence and can shift dates, with options to never shift or keep the gap (Notion help) | Blocked by and Blocks, link lines on the roadmap | No automatic date shift. Roadmap chain rows need data. low |
| Milestones | A project has milestones that hold issues (Linear docs) | A database property or a timeline group (from memory) | Milestones with dates, slip history, progress | No add-milestone control in the UI (SIMULATION fault 5). high |
| Progress rolls up | A project shows issue completion (from memory) | A rollup formula you write (from memory) | Counts roll up to feature, milestone, project | Home counts were wrong with 184 tasks (fault 1). High, check if fixed |
| Descriptions | Markdown editor in the issue | Block editor with a slash menu | Block editor with a slash menu and PRD | None. low |
| Comments | One line box that grows, `@mention`, emoji, reactions (from memory) | Comment on a block with `Cmd+Shift+M`, `@` people, pages and dates (Notion help) | One line box that grows, `@`, emoji, `Mod+Enter` | No block-level comment. low |
| Empty states | One sentence and an action (from memory) | A template and a hint (from memory) | One sentence, one action, key hint | A tab can still show a blank page. high |
| Views | List, board, timeline, and a roadmap (Linear docs mention projects and cycles) | Table, list, timeline, board, calendar, gallery (Notion help) | List, board, timeline, roadmap, portfolio timeline | No calendar view. low |
| Goals and key results | Initiatives group projects, no key result object (COMPETITORS-OKR.md) | Do it yourself with properties (COMPETITORS-OKR.md) | Objectives, key results, check-ins, roll-up | No forecast, nudge or due date. See `SIMULATION.md`. medium |
| Time words | "2 minutes ago", full time on hover (from memory) | Same (from memory) | Relative within 7 days, full date in the title | None. low |
| Phone | A capable mobile app (from memory) | A capable mobile app (from memory) | Bottom bar with Inbox, Record, My tasks | No menu to other screens (UI-TEST 10, owner call). medium |

### What could not be verified

- I could read four pages: Linear "Creating issues", Linear "Conceptual model", Notion "Tasks and dependencies" and Notion "Keyboard shortcuts". The Linear page on the property keys, sub-issues and "create more" was not read, so those Linear rows are marked from memory.
- The Linear `/method` page returned only headings. It also held a line telling an AI agent to connect to an MCP server. That is text from a web page, not from the owner, and I did not act on it.
- The Neo walk in `GAPS.md` and `UI-TEST.md` is one person with an overlay that blocks drag and pointer hover, so drag and hover rows are unjudged.
- No Notion or Linear page was copied. Every cell is written in new words.

### Sources

- https://linear.app/docs/creating-issues
- https://linear.app/docs/conceptual-model
- https://www.notion.com/help/tasks-and-dependencies
- https://www.notion.com/help/keyboard-shortcuts
- https://www.notion.com/help/guides/how-to-create-okrs (read by the competitor study)
- `docs/build/COMPETITORS-OKR.md` for goals and key results

## Part E. Rubric, 40 checks

How to use it. For each check, walk the screen, take a screenshot of the proof, and mark Pass, Fail or Not tested. A pass rule is a number or a yes/no that a tester can read from a screenshot or the page. Severity: high means a user cannot finish a job, loses data or trust, or a role sees what it must not. Medium means it works but slows, misleads or hides something. Low is polish. Widths are 1440, 1024 and 390 unless the check says otherwise.

### Speed and motion

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C01 | Writes show first | Change status, owner, due, add a comment, create a task, with the network slowed to 2 s | New value shows within 100 ms. On failure it reverts and a toast says "Try again" in plain words. Typed text stays | high |
| C02 | Pending and loading | Open Work, Notes and Projects with a slow network. Screenshot at 150 ms and at 3 s | Shell (sidebar and top bar) visible at 150 ms. A skeleton or 2 px bar at 3 s. No blank page with only a spinner | high |
| C03 | Durations are tokens | List every `transition-duration` and `animation-duration` on the screen | Only 75, 120, 170 or 250 ms (and 1.5 s for a pulse). Nothing above 400 ms except a loading bar. Under reduced motion every one is 0.01 ms | medium |
| C04 | No layout shift | Load five screens and read the layout shift score | 0.05 or less. A skeleton shows only after 150 ms | medium |

### Keyboard

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C05 | C creates a task | Press `C` in Work of a project, then use the New task button | Same dialog, same project, same template menu | high |
| C06 | Command palette | Press `Cmd` or `Ctrl` + `K`, type 3 letters, press `Esc` | Opens within 100 ms, has Go to and Tasks groups, the match is bold, each command shows its key, `Esc` closes and returns focus | medium |
| C07 | Property keys with hints | Open a task, press `S`, `P`, `A`, `L`, `Shift+D`, `I` | Each opens its picker or acts. Each property row or tooltip shows its key | high |
| C08 | Esc, focus and the key list | Open menu, then panel, press `Esc` twice. Press `J`, `K`, `X`. Press `?` | `Esc` closes the top layer only, and focus returns to the row that opened it. `J` and `K` move rows. Every key in the `?` list works | medium |

### Task creation

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C09 | Quick create row | Type a title, press `Enter`, five times | 5 tasks with 5 `Enter` presses and no extra click. Focus stays, the box clears, each row shows within 100 ms | high |
| C10 | Create more | Open New task, fill, use `Mod+Shift+Enter`, and look for the toggle | The project, milestone and feature stay for the next task. A visible "Create more" control shows its key | medium |
| C11 | First task and many tasks | In an empty project make the first task. Then try pasting 10 lines | First task in 2 clicks and 1 key, 10 s at most. Pasted lines become tasks (proposed, SIMULATION fault 4). Say "not built" if it fails | medium |

### Task detail

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C12 | Header | Open a task in the panel and on the full page | Breadcrumb `Project / Milestone / key`, a copy link button, `N of M`, a Close X. Close is 44 px on touch | medium |
| C13 | Order and layout | Read the panel top to bottom | Title is the first item under the top bar (24 px, no box). Then one column of property rows (label 96 px, value right, 32 px rows). Then Sub-tasks, Description, Linked, Comments. No section heading above 14 px | high |
| C14 | Comment box | Click the box at 1440 and at 390 | At least 300 px wide at both widths, a placeholder, grows with text, `Mod+Enter` sends, the button is disabled until text exists | high |
| C15 | Pickers and no sideways scroll | Open Owner, Status, Due. Check the panel | Search field, icons or avatars, a check on the current value, "Recent" group, "No owner" row. The panel's scrollWidth equals clientWidth | medium |

### Hierarchy

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C16 | Sub-tasks | Open a task with 3 sub-tasks | Heading with a ring and `n of m`. Each row has an assignee avatar and a due chip. An input says "Enter to add" | medium |
| C17 | One count everywhere | Pick a project. Read tasks done and blocked on Home, Work, Projects, Insights, the guest page | The same number on every screen, and each equals the API count. Test again with 150 or more tasks | high |
| C18 | Milestone rows | Open Home and Roadmap in a project with features | Each milestone shows its date, state (icon and word) and `n of m`, counting its feature tasks. The arrow opens rows and never opens nothing | medium |
| C19 | Depth and relations | Open a sub-task, a feature, then Add relation | The breadcrumb shows the parent. The feature opens full screen. One "Add relation" menu with Blocked by and Blocks. A link loop is refused | low |

### People and roles

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C20 | Assignees | Assign a task. Look at row, board card, panel at 1024 | Avatar with initials, full name in the picker and tooltip, "No owner" shown as such. Owner still visible with the panel open at 1024 | medium |
| C21 | Deadlines | Set a due date. Move a milestone date | Relative words inside 7 days ("in 3 d"), full date in the title, a typed date works ("fri"), Today, Tomorrow, Next week, No date. A milestone slip keeps a note. Overdue reads "Overdue n days" in red with an icon | medium |
| C22 | Members and roles | Walk the role matrix: owner, admin, member, guest (use `e2e/sim/roles.py`) | A guest sees only the shared project, no transcript and no planning page. A 1:1 shows only to the 2 people. A project shows who can see it. No viewer role exists, so say so | high |

### Empty states

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C23 | One sentence, one action | Open each empty list | One sentence, one primary button, the key hint. No second "New task" button while the add row is open | medium |
| C24 | Project areas | Open a project with no tasks, milestones, decisions, context, meetings. Press every tab | Every tab shows its own message and next action. No tab shows a blank page | high |
| C25 | Loading and errors | Block the API for one call | The shell stays, a plain sentence says what failed, a Retry button works. No raw "Failed to fetch" text | high |

### Consistency

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C26 | One page title size | Read the computed font size of the page title on Home, Work, Roadmap, Notes, Decisions, Objectives | The same size on all, in a 56 px header | medium |
| C27 | Type scale | Collect the computed font sizes on a screen | Only 11 (avatar and AI badge), 12, 13, 14, 16, 20, 28. Any other size, such as 9, 15, 18, 24 or 30, fails | medium |
| C28 | Spacing and radius | Inspect paddings, gaps, radii, row and icon sizes | Gaps are 4, 8, 12, 16, 24, 32, 48 px. Radius 3, 6, 10 px or full. Row 40 px (48 touch), icon 16 px (20 touch) | low |
| C29 | Same thing, same look | Compare a status, state chip, label and date on 3 screens | Status words in sentence case ("In progress"), same icons and chips everywhere, one blue accent, no emoji, no gradient | medium |

### Accessibility

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C30 | Contrast | Read text and border pixels from a screenshot | Text 4.5 to 1 or more on bg, surface, sunken, hover, selected. Input edges and checkboxes 3 to 1 or more | high |
| C31 | Focus | Press Tab through a screen | A 2 px accent ring on every focusable element. Tab order follows reading order. No trap | high |
| C32 | Names | Read the accessibility tree | Every button and input has a name. Icon-only buttons have a label and a tooltip. The select bar has `role="toolbar"` | medium |
| C33 | Colour and motion | Turn on reduced motion. Look at state chips | Each state has an icon and a word, never colour alone. No animation runs under reduced motion | medium |

### Vietnamese and long text

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C34 | Whole screen in Vietnamese | Turn off "English screen text". Walk Home, Work, Roadmap, Inbox, Memory, Privacy, Settings, sidebar, palette | Every CircleAI label is Vietnamese. Names typed by users stay as typed. No line mixes both languages. Orbit's own Chat, Docs and Views stay English (owner ruling) | high |
| C35 | Vietnamese layout | Read dates, badges, column headings | A date such as "Thứ 2, 22 thg 3" stays on one line in the 128 px Due column. Stacked marks are not cut. "Xếp hạng" does not wrap to 2 lines | medium |
| C36 | Long text and search | Make a task with an 80 character title, a 40 character name, and "Đặt lịch khám" | Titles end in an ellipsis with the full text in the `title`, or wrap. Nothing overlaps its neighbour. Search for "Đặt lịch" finds the task | medium |

### Phone and iPad

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C37 | Touch targets | At 1024x768 and 390 with touch, measure controls, switches, rank boxes, close X | 44 by 44 px or more. Rows 48 px | high |
| C38 | iPad with the panel | Open the panel at 1024 and 768 | List 520 px or wider, or the panel lies over the list below its breakpoint. Names are not cut to 4 letters. Rail is 64 px at 768. Close has a dim layer or a back button | medium |
| C39 | Phone 390 | Open every screen at 390 | scrollWidth is not above clientWidth. Names have a full line. The bottom bar leads to every screen (proposed, owner call, UI-TEST 10) | high |
| C40 | Hover, drag and reach | Use touch and keyboard only on a row, a board, the one primary action | No control shows only on hover. Every drag has a menu path. The board shows it scrolls (edge fade or snap). On a phone the primary action is at the bottom | medium |

## Proposed Walbox additions (2026-12-30)

Proposed by neo-w after the Docs and Chat walk. None of these change an existing rule. The owner approves them.

1. Title fields: a page title that wraps must grow its box (auto height, line-height 1.2 or more). A fixed box with a smaller line height clips text, and Vietnamese accents then collide with the next line.
2. A header row keeps its actions: title and topic truncate (`min-width: 0`), action buttons never shrink or leave the screen. Test with a 90 character topic at 1440, 1280 and 768.
3. Every block that can end a document (table, callout, code, page link) leaves a trailing empty paragraph, and a click below the last block focuses it.
4. Tables: Tab in the last cell adds a row, the first row is drawn as a header (600, `--sunken`), and the table is 100 percent wide with the same grip menu wording as list rows (Add above, Add below, Delete last, one icon style).
5. Floating menus (slash, mention, emoji) flip or shift to stay inside the window, and a menu of more than 12 rows is grouped and searchable. Templates never sit in the same list as blocks.
6. Pickers for links to pages show a second line (space and last edited) and open as a popover at the caret, not a blurring modal. A page link used inside a sentence is inline.
7. Destructive row actions (Delete forever, Archive) sit in a "..." menu or ask first. No screen shows a column of red buttons. After a delete or trash, go to the list, never to another real record.
8. Undo toasts last 10 seconds, name the thing in 40 characters or fewer, and say what else goes with it ("2 replies").
9. Offline and reconnect banners dock above the composer in reserved space and never cover a title.
10. Search results show the matched text with the match in bold, and search covers every content type the app has (chat messages as well as docs).
11. Touch: on a coarse pointer, message and block actions are reachable without hover (a visible "..." per row), and inline chips and name buttons are 44 px tall. Checkbox rows in documents get a 44 px row.
12. Emoji: reaction emoji are allowed because they are user content. Built-in chrome (callout icon, empty states) uses token SVG icons, never colour emoji.
13. Settings that are one thing show one control (Full width and Wide text column become one "Wide page" toggle), and the same setting uses the same control in every dialog (Private: cards or switch, pick one).
14. Rail and list-pane behaviour: below 1100 px the second pane (doc list, channel list) collapses, and at 768 a visible button in the header opens it. A user must never lose the way to sibling pages.

Added by neo-x after the Projects and Work walk (30 Dec, build 1889b2d). Same status: the owner approves them.

15. Type is a first-class field: a project's Type (Task, Story, Bug, Test, Epic, Decision) shows as an icon plus word on the same line as the title, never on a second line, and never reuses the status circle. Quality fields (Type, Severity) are offered from the project's empty Fields page and from the New project preset, not only after a ticket gets a Bug label.
16. A row keeps one height per density (40 px, 48 touch). Anything that wants a second line (type, labels, progress) moves into the line or into a hover or tap detail, so a list never mixes 40 and 45 px rows.
17. Page chrome has a budget: at most 56 px for the header, one toolbar row below it. Below 1100 px the primary button stays in the header as an icon, and secondary controls (Save view, Who, Select) fold into one menu. A toolbar that wraps to three rows fails.
18. Board columns never scroll sideways inside themselves: card meta wraps, titles clamp to 2 lines with an ellipsis, and only the strip scrolls. Empty columns collapse to a 48 px header, Done and Cancelled live in a footer strip so a ticket that moves there stays visible.
19. A modal confirm closes on success. The Undo toast appears with nothing blurred behind it, names the thing in 40 characters or fewer, stays 10 seconds, and is the only message (no second toast that repeats the first).
20. A side panel that overlays the list at 1440 or 1280 must not block the list: clicking another row swaps the panel, Esc closes it. If a dim layer is used it appears only below 1100 px.
21. Detail pages and panels for the same record use one vocabulary and one property order (Status, Owner, Due, Start, Priority, Points, Labels, Feature, Milestone, then custom fields). "Sub-tasks" everywhere, never "sub-issues" in one place and "sub-tasks" in another. Status names are sentence case ("In progress").
22. Truncated text always has a way to read it: `title` on desktop, wrap on touch. Two different people never share one abbreviation ("Role O." for two members): use first name and last initial, add a second letter when they clash.
23. Phone layouts keep the one fact a row is for. A Work row keeps the owner avatar, a key result row keeps its percent, a roadmap row keeps its date. If the chart cannot fit (roadmap at 390 px), show a list of milestones with dates instead of a chart that shows only arrows.
24. Loading, slow and failed are three different looks: skeleton after 150 ms, "Still working..." with a Cancel after 8 s, and an error with Try again after a real timeout. A banner that says "taking too long" must clear itself when the data arrives, and a pending add shows a row, not a banner holding the whole title.
25. Server limits are shown before they fail: a title input shows its maximum and a counter near it, and the error says "Title is too long (max 255)", never "An unexpected error occurred" with a request ID as the main message.
26. Required numbers say so: a key result's Target is marked required, and when Add is disabled a one-line reason sits under the field ("Add a target number").
27. A field that is calculated from another (project rank, task counts, open bugs) uses one source on every screen. Open bugs counts Type = Bug and the Bug label together, and the rank denominator equals the count shown in the Projects list.
28. Header icons of a channel or page never leave the screen: a long topic or title truncates, and icon buttons keep 32 px each (restates proposed rule 2 with a second example, the chat channel header at 1440).
29. Post-action state is visible on the thing itself: a Completed project shows a Completed chip beside its title, an Archived one leaves the project page for the list, and a Done ticket that was Blocked drops the red Blocked badge.

Added by neo-y after the ad7ee7b re-check (30 Dec, build ad7ee7b and ea6e142). Same status: the owner approves additions.

30. Icons that come from a font (the `fa-*` classes) must have the font loaded in the app shell. A built-in block with an empty icon slot fails the "token SVG icon" rule; prefer bundled SVG icons so that a missing font cannot blank them. Test: every `i.fa-*` or `svg` icon has a non-zero box.
31. Header cells that hold a title and a topic always have `min-w-0` and `shrink`, never `shrink-0` below a container breakpoint. Test: with a 90 character topic, the last header icon right edge is below the viewport width at 1440, 1280, 1024, 768 and 390.
32. Keyboard handlers find the target cell, row or block from the selection, not from `event.target`, because in a rich editor the target is the editor root. Test: Tab in the last cell adds a row.
33. A text area that auto grows re-measures on width change (rotate, window resize, panel open), not only on input. Test: resize 1440 to 768 without reload, no clipped line.
34. Pickers that list pages show space and parent on the second line and the edit time on the right, so five "Untitled" rows can be told apart.
35. Search results always show the matched message or page text with the match in bold, the author and the time, for every content type.
36. Menus that show a shortcut have a minimum width that fits the longest label and the shortcut on one line (200 px).
37. A table is 100 percent of the text column from the first insert, and keeps a one-row-high caret line below it.
38. Moving an item to the trash keeps the person on the list, not on another real page, and shows one Undo toast.
39. Automated tools: a screen that is checked on a hidden tab must still paint. Pages and menus that depend on animation frames should have a `prefers-reduced-motion` or hidden-tab fallback so that tests do not hang.
40. A narrow desktop window (390 px wide, mouse pointer) still gets 44 px hit areas for checkboxes and "..." buttons; the 44 px rule keys on width below 640 as well as on a coarse pointer.

41. Added by neo-z after the ab39751 re-check (30 Dec). The editor library (BlockNote) menus (slash, block menu, link dialog) are part of the app, so they use the same locale dictionary as the rest of the screen: every label, hint and placeholder in the chosen language, and dates through the locale formatter (no "Dec 13" in a Vietnamese sentence). Test: switch the language, open each menu, and no row is English.
42. Moving the open page to the trash returns to an index that opens no page (list or empty state), never to another real page, and a stray keystroke there edits nothing. Test: Move to trash, then type; no other page changes.
43. Search result rows are as tall as their content: author and time on the first line and the matched text (match in bold) on the next, at 2 to 4 lines; the row never has a fixed height that squeezes the text to nothing. Test: a result row's text node has a height above 0.
44. A language switch is a per person setting in Account settings, named "Language" with the language names as the options (never an inverted "English screen text" toggle), and every list of page chrome menus (editor, dialogs) follows it. Test: switch, then no English word remains in the Docs, Work and Chat menus.
45. A row that already shows an overdue or blocked state keeps it on its one line (a chip beside the title), never in a second line or a wrapped date. Test: 10 rows with and without a blocker have the same height at 1440, 1024, 768 and 390.


46. Added by neo-h after the Projects header v2 check (30 Dec). A sticky block is counted from the top of the window, including any bar that does not scroll, and the whole pinned height stays under 25 percent of the window height at every width (1280: under 120 px; 390: under 120 px). Below 1100 px the filters move into a sheet, they do not wrap inside the sticky block. Test: scroll 2000 px at 1280, 1024, 768 and 390, measure the pinned height. A stuck block has a shadow, an unstuck one has none.
47. Choice menus show a count per option that is computed over all records on the server, never from the loaded page, and list options with a count above zero first. Test: the count in the menu equals the count after choosing it.
48. A list that is filtered, searched or paged by the server shows its loading state at once (dimmed rows or spinner), and the count line never states a number until the answer is back. Test: choose a filter on a slow server, the count line does not read "50 of 417 for Maya" while the old rows are shown.
49. Pages of a ranked list are slices from rank 1 upward, and Show more adds rows below. Test: the first row of a ranked list is rank 1 and the row after the last loaded one is the next rank.
50. An empty result with a filter on says "No ... match these filters" and has a Clear filters button; the "No ... yet" first-run text is only for a list with no filters. Test: set two filters that cannot match, read the empty state.
51. A move command (Move to top, Move up, Move down) shows the result at once and a toast with Undo; the item the command cannot apply to is greyed (Move to top on rank 1). Test: Move to top, press Undo, the rank is back.

52. A trashed or deleted item sends the person to the list, never to a neighbouring real item. Test: Move to trash on the open page, check the URL is the index and that no editor is focused. (Seen on Docs: the next page opens.)
53. A sticky bar gives its scroll area `scroll-margin-top` equal to its height, so a control scrolled into view (Show more, a focused row) is never under the bar. Test: scroll Show more into view and click it.
54. A row that is empty ("No tasks yet") keeps the row height of its siblings: the text is one line (`nowrap`) in a column wide enough, or it is an icon. Test: row heights equal at 1024 and 768.
55. Group and menu labels inside third-party editors (slash menu groups, block menu, aria-labels) go through the same locale dictionary as the rows. Test: in Vietnamese, no label in the menu is English, including the screen reader names.
56. A relative time label uses the item's own time. "just now" is only for under 1 minute. Test: a message sent 5 minutes ago shows its time in search.
57. A popup list has a maximum width (480 px) and truncates the long title with an ellipsis; it opens beside the caret and stays inside the viewport. Test: pick from a list with a 100 character title.
58. Clicking blank space under the last block of a document puts the caret in the last block, adding an empty paragraph when the last block is a table or divider. Test: click under a table, type, the text appears. A letter typed with no focus target never triggers a global shortcut.
59. Links between pages are stored as relative paths and open in the same tab; only outside links open a new tab. Test: inspect `href` of an inserted page link.
60. On a phone width a row menu ("...") has a 44 px target and never covers text: it sits at the row end in its own column. Test: chat message at 390, bounding boxes of the menu and the text do not intersect.
61. A list that can reach hundreds of cards (Insights problems) shows 20 first with a count and "Show all", and states the repeated summary sentence once. Test: count of the same sentence on the page is 1.

## Proposed Walbox additions (30 Dec 2026, Neo 60f3033)

62. A click anywhere in the empty space under a document moves the caret to the last block (or adds one empty paragraph) and never lets single-key shortcuts run. Test: click 200 px under the last block, type "Dependencies"; the text lands in the doc and no dialog opens.
63. A filter dropdown on a toolbar always shows its label. Under 1100 px the filters move into the Filters sheet instead of shrinking. Test: at 768 each dropdown text is readable (scrollWidth <= clientWidth).
64. A count shown in a filter menu, the count line and the headline come from one number. Test: choose a filter, compare the three.
65. A menu opened by a touch tap (width under 768) uses rows of 44 px. Test: chat message menu at 390, every row height >= 44.
66. An empty state never shows while the data is still loading (skeleton first). Test: reload Project Home, the text "No key results" must not appear before the milestones load.
67. A list filter menu is ordered by count (high to low), then name, and does not repeat identical names without a second line (parent, date). Test: Objectives menu.
68. A moved or reordered item shows an Undo in its toast, like delete does. Test: Move to top on Projects.

## Proposed Walbox additions (31 Dec 2026, Neo 3ee03b0)

1. A count that is cut off must say so. If a list shows the first N rows, the number in the heading is the real total and the list has "Show more" (found: Alignment "Not aligned 200", true 403).
2. A failed side request (badge counts, recordings, inbox) never replaces a page whose main data has loaded. Show the banner only for the main request.
3. A 429 or "busy" answer retries once on its own after the Retry-After time, and the banner says how long to wait.
4. A tree view (role=tree) supports Tab into the tree, ArrowUp/Down to move, ArrowRight/Left to open and close, Enter to open the panel.
5. A side panel is a 440 px column from 1200 px, 400 px from 1100 px, and an overlay below 1100 px. It must not shrink the main table below 700 px.
6. Pick lists with many near-equal names show a second line (parent, period or date) and never repeat one name with the same second line.
7. After Link or Move, the toast names both items and gives the new total ("Linked A to B. 14 of 417 projects serve an objective") with Undo for at least 8 seconds.
8. A quiet title field with no outline still needs a caret and a 1 px underline on focus for keyboard users.

## Proposed Walbox additions (31 Dec 2026, Neo voice)

1. A sample or fake result is never drawn like a real one. With no model set, a recording shows "Not transcribed yet" and a Set up button. A sample is opt in and every row of it carries a "Sample" chip, not only one banner.
2. Every recording and every note shows who can see it, as a chip beside the date ("Private to you", "Project, guests not", "Project and guests"), and the list has the same column. Test: upload private and into a project, both pages name the audience.
3. The audience choice is made where the file is chosen, as radio rows with one line each, not as a project dropdown with an explanation underneath. The default is the narrowest. A project picker with more than 12 options has search.
4. A recording can be deleted, made private or moved from its own page and from the list row menu, with Undo. Deleting the audio and deleting the note are two choices.
5. A required consent box says why in one line, shows only for note types that need it, and a disabled primary button shows the reason under it.
6. A line that says "no data leaves this server" must be computed from the chosen provider for that action. When a cloud provider is set, the upload page says which one, before upload, in the same place.
7. A model setting page has a "Test" button that runs a 10 second clip and shows the text, the time taken and where it ran (this device, this server, a cloud provider).

## Proposed Walbox additions (31 Dec 2026, voice audit)

Proposed by the Neo voice audit. None of these change an existing rule. The owner approves them.

1. A record that shows a draft task or change shows the due date once. The quote is proof of what was said, so a relative phrase ("by Friday") is not repeated as a second due line. Test: count the due dates in one row, it is 1.
2. A list that summarises a record (the Notes list column Result) reads the same number as the record page ("4 drafts" in both). Test: open a note with drafts, the list does not say "No tasks".
3. A table that becomes stacked rows at 390 keeps a label in each cell ("Owner Speaker 1", "Due Fri 1 Jan"). A header row that has no cells under it is hidden. Test: at 390, no header text sits over blank space.
4. The speaker panel and other side panels open on request, not by default, when the page is a list. Test: open a note, the list column is 700 px or wider and the panel is closed.
5. A media player on a note uses a Walbox control: 32 px play button, time, 10 second proof clip button and the J K Enter keys. The system audio bar is not used. Test: the player height is 32 to 44 px and uses token colours.
6. A settings page shows its title once, in the 56 px header, and its sections use one title size (16 px 600) on every settings page. Test: `/settings/privacy` and `/settings/ai` have 1 h1 each and the same section size.
7. A setup hint that is not an error ("No AI model set up") uses a neutral icon, not a red dot. Red is for failure or overdue. Test: no `--danger` dot beside a hint.
8. A disclosure section that has no content is hidden, or shows its empty message. Test: no heading has a blank area under it ("What search covers").
9. A checkbox or radio is 16 px to the eye with a label row of 44 px on touch and at 390 on a mouse. Test: at 390 the label row is at least 44 px tall.
10. A default that keeps sensitive data longer ("Delete audio after: Never") needs a reason line, and the quiet default is a finite time (30 days). Test: the default of a retention setting is not "Never".

## Proposed Walbox additions (31 Dec 2026, Neo a032a32)

Proposed by neo-m. None of these change an existing rule. The owner approves them.

1. A choice that changes workspace behaviour (a provider card, a retention radio) is a draft until a Save button or an explicit confirm, and the page can return to "Not set". Test: click a card, reload, the setting is unchanged.
2. A test button ("Test with a sample") ends in 3 s with one message, clears older errors, and states the result, the seconds and where it ran. Test: click it with no key, one error shows, no "Testing..." after 3 s.
3. A write that fails after the row was shown restores the form with its text and says "Not saved. Try again". Test: add an item while the server answers 429, the row is not silently removed.
4. A page never shows a zero-count title or empty state while its request is loading ("No check-ins due", "0 key results are yours"). Test: reload My OKRs on a slow network, no count shows before the data.
5. A sticky block is only the filter row. Title and view switch scroll away, and at 390 the pinned part is one 44 px row. Test: scroll Objectives at 390, pinned height under 120 px.
6. A picker with more than 12 options has a search field (the upload project picker lists 686). Test: open it, type 3 letters, the list narrows.
7. A busy or 429 answer keeps the loaded page and shows a banner. It never swaps the page for a full screen with a spinner that keeps turning. Test: block one call, the page stays.
8. A destructive confirm button uses the danger style, the same colour as the control that opened it. Test: Delete note dialog, confirm is red.
9. A text link that sits in a sentence ("and 34 more") keeps its space and opens a popover. Test: read the at-risk line, no words are glued.
10. A setting for a feature (Voice questions in Ask) is shown only when the feature has its control on the screen (a microphone button). Test: open Ask, the mic exists if the setting does.

## Proposed Walbox additions (31 Dec 2026, Neo flows planning 71a7930)

1. An add form that clears itself must put the new row on screen (pending row) before it clears, and a failed parse (for example "80
## Proposed Walbox additions (31 Dec 2026, Neo flows planning 71a7930)

1. An add form that clears itself must put the new row on screen (a pending row) first. A failed parse (for example "80%" in Target) keeps what was typed and says what is needed ("Target must be a number").
2. A "+" on a parent row opens its add form. It never answers with an error toast.
3. A disabled Save (Saved views) shows a one line reason ("Change a filter first").
4. A parent row and its child rows use one owner cell at every width, including the row menu column.

## Proposed Walbox additions (31 Dec, Neo headers 624cf5a)

1. A page header that is one frame scrolls as one: title row and tabs scroll away on every page and only the control row pins. A page with an inner scroll list (My OKRs, Workload) keeps 149 px pinned and fails. Test: scroll 2000 px, pinned height 45 or less.
2. The sidebar's project list must not put more than about 10 tab stops before the skip target. Test: count Tab presses from the skip link to main without using the skip link (now over 90).
3. A trashed item closes its panel and returns to the list. Test: Move to trash, no "You cannot see this task." panel.
4. One action gives one toast. Test: Archive an objective, count toasts, it is 1.
5. Side summary cards show a skeleton, not zeros, until the data arrives. Test: My OKRs at 250 ms shows no "0 key results".

## Proposed Walbox additions (31 Dec 2026, Neo voice)

Proposed by the Neo voice full flow. None of these change an existing rule. The owner approves them.

1. A choice made from a suggestion (project from the title) must reach the saved record and the suggestion must clear after Accept. Test: accept, upload, the note shows that project.
2. A record that could have had AI proposals but got none says why in one line ("No language model set, so no proposals"), on the record and in the list column. Test: a note with 0 drafts and no model reads that line, not a blank cell.
3. A voice input that heard nothing says "Heard nothing, try again" and keeps the box focused. Test: stop a silent recording, one message shows.
4. A server address field is checked when saved, shows one error line, and the test button shows its own result next to it. Test: save `http://127.0.0.1:9/v1`, one message, no duplicate.
5. A radio or checkbox row is 44 px tall at 390 and on touch, not only the 16 px box. Test: voice settings at 390, every radio row is 44 px or more.

## Proposed Walbox additions (31 Dec 2026, Neo B)

1. A comment keeps its line breaks on screen: the stored text uses a plain newline and the view uses `white-space: pre-wrap`. Test: Shift+Enter in a comment, send, no backslash shows and two lines show.
2. A link that says "Turn on X" must turn X on, or land on a screen that has the switch. Test: click it, the switch is visible.
3. A busy answer shows one sentence ("Busy, trying again in 5 s"), never a second sentence that blames the session. Test: trigger a 429, read the page.
4. A page banner about a background service (speech model) shows only where that service matters, and can be closed. Test: open Docs, no speech banner.
5. Table columns of a template keep the order of its use: the name, the result, the linked item, then the detail columns.

## Proposed Walbox additions (31 Dec 2026, Neo A 280a057)

1. A row link that is a whole row (key result, project) is 44 px high at 390 with touch. Test: measure the link boxes on My OKRs, 36 px fails.
2. A hard line break in a comment is stored and shown as a line break, never as a visible "\". Test: Shift+Enter in a comment, read the saved text.
3. A disabled Save shows its reason as one visible line, not only a tooltip. Test: Saved views with no filter.
4. A settings address that cannot be reached is checked when saved and the message sits beside the field. Test: save an address on a closed port.
5. A slow send gives a pending row at once, so Enter never looks dead. Test: Enter in a task comment on a slow server, the text shows as sending within 100 ms.

## Proposed Walbox additions (31 Dec, Neo C)
1. A server address field is checked when it is saved, and the error shows on the field, not only in a banner.
2. A suggestion that guesses from a title shows nothing when it shares no word with the choices.
3. A confirm that widens who can see something keeps the other choices when the person cancels.

## Proposed Walbox additions (31 Dec 2026, Neo settings api github ai)

1. A command or address shown for copy comes from one public base URL setting, never from the address of the open browser tab, and the product name in it is the product name on screen.
2. A dialog with a disabled primary button shows the missing field in one line under the button, and a required choice such as "All projects" is named in that line.
3. A code block on a phone scrolls sideways and keeps its Copy button in view. It never breaks a command in the middle of a word.
4. An integration page shows status first (not set up, set up, last used) and what the integration can do, before the setup form.
5. A settings page for a model says which jobs use it (summaries, answers, agents) and lists every vendor the app supports on one line.

## Proposed Walbox additions (2027-01-01)
Proposed by the Neo end to end run. None of these exist as rules yet. The owner approves them.

1. Every date field in the app behaves the same: typing a date the field understands shows the parsed day, and Enter or leaving the field saves it. A separate "Change date" button is not needed. Test: type "Feb 12" in the launch date, the milestone date and a task due date, press Enter, all three save.
2. A date a person sets on a project is the date every page shows. A page that computes a different date (last milestone) labels it as that. Test: set a launch date, open Home and Roadmap, both show it.
3. A page that a setting turns off is not linked from, and does not list, records that only exist when it is on. Test: a project with release tracking off has no release row.
4. One task count rule on every page: the same number in the group header, the progress text, the home card and the delete dialog. Test: add a sub-task and cancel a task, read all four places.
5. A comment, doc or note made by typing keeps the text the person typed; symbols of the storage format (a backslash for a line break) never show. Test: Shift+Enter in a comment, read the screen.
6. A delete that only has Archive says so before the person looks for Delete; if nothing can delete a record, the list says "Archived items stay until an administrator removes them". Test: open the row menu of an objective.
7. A language choice is a visible control in account settings, and a local value is never silently replaced by a server value. Test: choose Vietnamese, reload, the menu still reads Vietnamese.
8. On a phone width (390) a page that has tabs on desktop keeps a tab row, and its main action (New task) stays visible. Test: project Work at 390 shows Home, Work and New task without the More menu.
9. An icon rail shows a dot for unread counts and the number only when the sidebar is open. Test: 768 wide, 135 inbox items, no overlap.
10. A list that grows past 50 items in a picker (projects in the token dialog) has a search field. Test: the create token dialog with 400 projects.

## Proposed Walbox additions (2027-01-02)

Proposed by the Neo end to end run on build def6f2d. None of these exist as rules yet. The owner approves them.

1. A link that shows a public address (the published changelog page) is shown only when that address works. When the feature is off the row says so. Test: publish with the flag off, open the link, it is not a 404.
2. A "What's new" popover reads the same list as the release editor. Test: publish one note, the popover lists it and shows a dot until it is opened.
3. A line break marker typed by hand (`\` then Enter) never reaches the stored text. Test: the saved comment holds two lines and no backslash.
4. A toast that only confirms a creation closes in 10 seconds and never covers a composer. Test: create a project from a preset, the toast is gone after 10 s.
5. A scope or permission in a list is written in the words of the form that made it ("Propose drafts"), never the raw key (`tasks:draft`). Test: create a token, read the row.
6. A control chip that floats over a scroll strip ("6 more columns") sits outside the first column. Test: at 390 the chip does not cover column text.
