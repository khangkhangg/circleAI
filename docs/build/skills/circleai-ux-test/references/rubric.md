## Part E. Rubric, 72 checks

How to use it. For each check, walk the screen, take a screenshot of the proof, and mark Pass, Fail or Not tested. A pass rule is a number or a yes/no that a tester can read from a screenshot or the page. Severity: high means a user cannot finish a job, loses data or trust, or a role sees what it must not. Medium means it works but slows, misleads or hides something. Low is polish. Widths are 1440, 1024 and 390 unless the check says otherwise.

### Speed and motion

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C01 | Writes show first | Change status, owner, due, add a comment, create a task, with the network slowed to 2 s | New value shows within 100 ms. On failure it reverts and a toast says "Try again" in plain words. Typed text stays | high |
| C02 | Pending and loading | Open Work, Notes and Projects with a slow network. Screenshot at 150 ms and at 3 s | Shell (sidebar and top bar) visible at 150 ms. A skeleton or 2 px bar at 3 s. No blank page with only a spinner | high |
| C03 | Durations are tokens | List every `transition-duration` and `animation-duration` on the screen | Only 120, 200 or 320 ms (and 1.5 s for a pulse). Nothing above 400 ms except a loading bar. Under reduced motion every one is 0.01 ms | medium |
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
| C13 | Order and layout | Read the panel top to bottom | Title is the first item under the top bar (24 px, no box). Then one column of property rows (label 96 px, value right, 32 px rows). Then Sub-tasks, Description, Linked, Comments. No section heading above 13 px | high |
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

### Edit, add, delete, menus and links (C41 and up)

Try every control on the screen with the mouse and the keyboard. Use only your own "UX test" items.

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C41 | Inline edit in place | Click each text value (title, scope line, key result, milestone name, date, lead) | It edits where it sits. `Enter` saves, `Esc` cancels, blur saves. No hidden Save and no separate form. A date accepts "fri" or "next week" | high |
| C42 | Add flow | Add 3 items with the row or popover on the screen | 3 items with 3 `Enter` presses, no extra click. Focus stays in the box, it clears, each row shows within 100 ms. Pasted lines make one item each | high |
| C43 | Delete with Undo | Delete your own item by the "..." menu and by key | Every user-made item can be deleted. It goes at once and a toast shows Undo for 5 s. A confirm dialog only for deleting many items. Ctrl+Z also works | high |
| C44 | Row menu and keys | Open the "..." menu of a row, and press the context key or right click | Every row and every header has a "..." menu with the same actions as its panel, each with its key. The menu opens with the keyboard, `Esc` returns focus to the opener | medium |
| C45 | Numbers and names go somewhere | Click every count, state badge, date and title that looks like data | Each is a link or a picker. A count opens a filtered list that shows that same number. "n more" keeps the filter | high |
| C46 | One fact, one place | Compare the page with its Details panel. Count rows with the same title | The same item shows once. The same fact uses the same word and value on every screen. No row says "Missed" next to "No value yet" | high |
| C47 | Repeated links name their target | Read the links of three repeated rows | Links in repeated rows have an aria-label with the item name. The link lands on that item, not on a list of all items. No row repeats 3 text links, use 1 button and a menu | high |
| C48 | Long lists are capped | Count rows in each section at 1528 wide | A section shows 5 rows at most, then "n more" to the filtered view. The page is not taller than 2 screens before the second section | medium |
| C49 | No empty columns | Look at each table | No column is empty. The name column is 240 px or wider and wraps to 2 lines at most | medium |
| C50 | The page names itself | Look at the first 200 px | The project or page name shows in a title or crumb, and the h1 is 20 px. The main action is visible in 5 seconds | medium |
| C51 | Skeleton has the page shape | Load the screen with the network slowed, screenshot at 1 s | The skeleton has the same blocks as the page (header, bar, sections). No list skeleton for a dashboard | low |

### View state, counts and bulk actions (C52 and up)

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C52 | View state is in the link | Set a filter, a group, a view mode and a milestone chip on a list, then reload and open the link in a new tab | Every one of them comes back. Nothing a user set is lost on reload | medium |
| C53 | Same count, same words | Read the done and total counts of one project on Home, Work and Ask | The numbers match, or the screen says what it leaves out (for example "6 done before last week are hidden") | medium |
| C54 | Bulk change has Undo | Select 2 rows, change Status, then Owner, then Delete | Each action gives one toast with Undo for 10 s and the selection stays or clears the same way every time | medium |
| C55 | Keyboard cursor is visible | In a list press `J`, `K`, arrows and `X` | A row shows a ring or background of 2 px or more after each key, and `X` ticks that row | medium |
| C56 | Views can be saved | Set a filter and a group, then look for a way to keep them | A "Save view" action names the view and it shows in the view menu. The Display button is marked when settings differ from the default | medium |

### Search truth, suggestions and records (C57 and up)

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C57 | Search finds what it says it covers | Pick 3 words you can read on the project's own screens (a decision, a task, a context line) and search each. Read the "covers" list | Each word returns its item. Every kind on the "covers" list returns hits for its own words, and every searchable kind is on the list | high |
| C58 | Suggestion chips lead somewhere | Click each chip with and without an AI model | Each chip returns a result, or it is hidden or disabled with a reason. No chip ends in "Nothing matches" for its own text | medium |
| C59 | Every kind can be edited and deleted | For each thing a user can create (task, decision, scope line, milestone, context entry, doc) look for an edit and a delete path in the UI | Each kind has both, or the page says why not. No tester item is left that only a database edit can remove | high |
| C60 | Opens ready to type | Press a button that opens a dialog or field, type 10 characters at once | Focus is in the first field before the first key is read and no character is lost | medium |

### Visual pass, hierarchy and rhythm (C61 and up)

Measure these from the pictures at 1440, 1024 and 390 and with `evaluate_in_page`. They exist because four rounds passed C01 to C60 while the page still looked flat.

| ID | Check | What to look at | Pass rule | Sev |
| --- | --- | --- | --- | --- |
| C61 | Heading ladder | Computed size and weight of the page title, each section title and a row title | Title > section title > row text in size or weight. A section title is never smaller or lighter than the rows under it: at least 16 px weight 600 in `--text`, or 14 px weight 600 | high |
| C62 | First-viewport hierarchy | Screenshot the first viewport, squint, name the one thing the eye hits first | One element is clearly first (the title or one summary). No bar, chip or button wider than 240 px that is not the content. Write the answer in words | high |
| C63 | One accent | Count elements with the accent colour or an underline at rest in the first two screens | 6 or fewer. Counts in rows are text colour with an underline on hover. No column of 3 or more links | high |
| C64 | Vertical rhythm | Measure the gap before each section title, and between title and first row | Section gap is one step (32 px) everywhere, title to first row is one step (8 px or 12 px) everywhere, and every row has the same height within a table | medium |
| C65 | Section spacing against inner spacing | Compare the gap between sections with the gap between rows | Section gap is at least 2 times the row gap. A section is never closer to the next section than to its own rows | medium |
| C66 | Left-edge alignment | Read `x` of every title, heading and link in one column | At most 2 distinct left edges for text in the content column (heading edge and row text edge), plus one leading icon slot of the same width on every table | high |
| C67 | Column grid shared by nested rows | Read `x` of the bar, count, chip and menu on a parent row and on a child row | The same `x` (within 1 px) for each kind of cell. No child row has a different bar width | high |
| C68 | Number alignment | Read the right edges of a column of counts, dates and percentages | Right edges are equal (within 1 px) and digits are tabular. A date column starts at one `x` | medium |
| C69 | Quiet at rest | List every control that shows without hover: `...` buttons, drag grips, "Add" links, chips | On a fine pointer secondary actions (`...`, grip, edit) are hidden until hover or focus. On touch they show. No more than 3 identical controls in view at rest | high |
| C70 | Document feel | Look at the page as one sheet: how many bordered boxes, chips, bars and links per screen | 5 chips or fewer, 1 bar style, no table with an empty column, and no tint used on more than 3 rows in a row. It reads as a document with lists, not a form | medium |
| C71 | Hover reveal and focus | Hover a row, then Tab to it | Hover gives a `--hover` fill and the row actions. Focus gives the same actions and a 2 px accent ring. Cursor is a pointer only on a clickable row | medium |
| C72 | Skeleton shape and phone rows | Screenshot at 1 s on a slow network, and each list row at 390 | The skeleton has the blocks of the page (title, summary, N sections). At 390 no text is clipped to fewer than 12 characters and no link is covered by a chip (`getBoundingClientRect` overlap is 0). Rows are 48 px or taller | high |
| C73 | Role accounts and login | Log in as owner, admin, member1 (lead), member2 and guest with `run.sh role <name>`, passwords never printed | Each role signs in and lands where its role allows. The guest lands on its private channel | high |
| C74 | Assigned reaches the assignee | Assign a task and a sub-task to another role | The assignee gets `task_assigned` with the task title, My tasks lists it, the Inbox Assigned tab lists it with the title | high |
| C75 | Mention delivery | Mention a role in a task comment, a doc, a channel message, a DM and a thread reply | Only the person named gets a notice. It carries the task title and the quote. The author gets nothing. A comment that notifies people saves with no `500` | high |
| C76 | Task owner hears a comment | Comment on a task owned by someone else without typing the owner | The owner gets `task_commented` | medium |
| C77 | Inbox tabs by role | Open Inbox as each role | Tabs To decide, Assigned, Mentions, Applied by AI. Assigned and Mentions rows show the task title and the quote | medium |
| C78 | Value and Why by role | Change Value and Why, and name the lead, as each role | Owner, admin and lead may change Value and Why, a plain member and the guest get `403`. Only the owner or an admin may name the lead | high |
| C79 | Denied actions by API | From the page, call rename workspace, invite, audit log and change role as member and guest | Each returns `403` or `404`, and the UI hides the control | high |
| C80 | Guest reach | As the guest open every address, and call projects, tasks, docs, members, inbox | The guest reaches only its channel. Every other call returns `403` or `404`, and the member list is not readable | high |
