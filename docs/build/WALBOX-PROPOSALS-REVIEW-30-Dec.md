# Walbox proposals review, 30 Dec 2026

For the owner. Source: the 29 proposals at the end of `docs/build/DESIGN-SYSTEM.md` ("Proposed Walbox additions (2026-12-30)"). I did not edit that file. Nothing is changed until you decide.

How to read it. "Part C Cn" is a pattern in Part C. "Check Cnn" is a rubric check in Part E. "P" is a principle in Part A. GAPS lines are in `docs/build/GAPS.md`: neo-w is 8115 to 8191, neo-x is 8199 to 8262 and 8648 to 8755. Notion and Linear: I only used what Part D says and what I know. Anything else is "not verified". The tester notes in GAPS that say "Notion does X" are tester claims, so I mark them "tester claim".

Two things to know first.

1. Many of these were already built in commits 1889b2d and ad7ee7b (the commit titles name the title height, Tab in the last cell, trailing paragraph, slash menu, quiet Delete forever, Duplicate and Move, chat banner, tap sizes, undo with replies, Roadmap, Objectives). I did not test the build. So the rules below say what the product should do, and the evidence shows why.
2. Proposal 21 sets a property order that conflicts with Part C3 item 3. See its entry.

Counts: ADOPT 9, MERGE 14, REWORD 5, DROP 1. Total 29.

---

## Group 1. Layout and responsive (10)

### P1. Wrapping titles grow their box
- (a) A title that wraps grows its box, line height 1.2 or more.
- (b) Fits Part C3 item 2 (title 24 px, no box). C3 gives no height rule. No conflict.
- (c) GAPS 8127, 8156 (docs-02-title-clipped-1440.png, docs-21-vietnamese-long-title-overlap-1440.png), 8227 and 8688 (task panel title, 64 px box, scrollHeight 113). Fixed in 8754 (line height 1.25).
- (d) Notion and Linear titles grow with the text (not verified, matches normal behaviour of both).
- (e) MERGE INTO Part C3 item 2. Same element, one rule is enough.
- (f) "A title field has no fixed height: it grows with its text, line height 1.2 or more, and has no inner scrollbar. Test: a 90 character title at 390 and 1440 shows every line, and scrollHeight equals clientHeight."

### P2. Header actions never leave the screen
- (a) Title and topic truncate, action buttons never shrink or leave the window.
- (b) Extends Part C15 (56 px header) and check C15 wording. No conflict.
- (c) GAPS 8172 (chat-02-channel-header-actions-offscreen-1440.png, buttons at x 1709 in a 1440 window), 8666 (same, 100 character topic).
- (d) Not verified. Both products truncate long page titles in the top bar.
- (e) ADOPT. It is a clear bug class and the test is exact.
- (f) "In a page or channel header the title and topic truncate with an ellipsis, and the action buttons are 32 px or more and never shrink. Test: a 90 character topic at 1440, 1280 and 768 keeps every action inside the window (header scrollWidth equals clientWidth)."

### P11. Touch actions without hover
- (a) On touch, row and block actions need a visible "..." and chips are 44 px tall.
- (b) Duplicates P7 (nothing only on hover), check C37 (44 px) and check C40.
- (c) GAPS 8168, 8179 (toolbar hidden below 900 px), 8180 (reaction chip 44x24, "2 replies" row 304x16), 8146 (checklist box 12x24).
- (d) Not verified. Notion and Linear are both capable on touch (Part D "Phone" row, from memory).
- (e) MERGE INTO check C37. Only the examples are new.
- (f) "On a coarse pointer, every row and message shows a visible '...' action without hover. Chips, name buttons and checklist rows are 44 px tall at least. Test: at 390 with touch, no control under 44 px high in a message list or a document."

### P14. Second pane collapses, with a way back
- (a) Below 1100 px the list pane collapses, and at 768 a header button opens it.
- (b) Extends check C38 (iPad). C38 says the list is 520 px or wider, or the panel lies over it. It does not say how to get back to sibling pages.
- (c) GAPS 8144 (1024, 260 + 260 + 504 px), 8145 (768, no way to see sibling docs), 8179 (chat at 768).
- (d) Not verified.
- (e) MERGE INTO check C38.
- (f) "Below 1100 px the second pane (doc list, channel list) collapses. At 768 and 390 a visible 44 px button in the header opens it. Test: at 768 you reach a sibling doc or channel in 2 taps."

### P16. One row height per density
- (a) A row stays 40 px (48 touch) and does not grow a second line.
- (b) Duplicates Part C1 item 1 (40, 48 touch) and check C28.
- (c) GAPS 8254 (type icon on a second line, rows 45 and 40 px), 8689 (rows 45, 73, 93 px at 1440, 1024, 390).
- (d) Linear rows are one line (Part D, from memory). Not verified for Notion tables.
- (e) MERGE INTO Part C1. The rule exists, the build broke it.
- (f) "Every list row is 40 px (48 px on touch) and holds one line of text. Type, labels and progress sit in that line or in a detail on tap. Test: measure 20 rows with and without a type: one height."

### P17. Page chrome budget
- (a) Header 56 px plus one toolbar row, extra controls fold into one menu below 1100 px.
- (b) Extends Part C15 and check C26 (56 px header). C15 says "56 px at every width", GAPS shows it broken.
- (c) GAPS 8233 (8 controls, 140 px chrome), 8678 (New project drops to its own row at 1024), 8690 (toolbar 3 rows, 175 px), 8691 (5 rows, 230 px at 390), 8722.
- (d) Linear keeps one header and one filter row (from memory, not verified).
- (e) MERGE INTO Part C15. Same topic, add the numbers.
- (f) "The page header is 56 px at every width, with one toolbar row under it. Below 1100 px the primary button stays in the header as an icon, and Save view, Who and Select fold into one menu. Test: at 1024 and 390 the first data row starts within 56 + 48 px of the top bar."

### P18. Board columns do not scroll inside themselves
- (a) Only the board strip scrolls sideways, cards wrap, titles clamp to 2 lines, empty columns shrink.
- (b) Extends Part C2 (board card). No conflict.
- (c) GAPS 8701 (up to four scrollbars, column scrollWidth 537 in 375), 8702 (title cut mid line), 8705 (Done column off screen).
- (d) Not verified. Both boards scroll only the strip.
- (e) MERGE INTO Part C2. Keep the scrollbar and clamp rules. The "Done in a footer strip" idea is a feature, so leave it out of the rule.
- (f) "A board column never scrolls sideways. Card meta wraps, and titles clamp to 2 lines with an ellipsis. Test: at 1024, 768 and 390 each column has scrollWidth equal to clientWidth, and the screen shows at most 2 sideways scrollbars (the strip only)."

### P20. A side panel does not block the list
- (a) At 1440 and 1280 a panel overlay must let you click another row, and a dim layer shows only below 1100 px.
- (b) Touches check C38 ("dim layer or back button") and Part B (panel 440 px, 400 below 1200). The code dims until 1536 px (`2xl:hidden`). C38 does not give a width, so this is new but not a conflict.
- (c) GAPS 8252 (the dim layer covers the list at 1440, clicking another row is blocked).
- (d) Linear opens an issue as a peek you can swap by clicking another row (from memory, not verified). Notion peek: not verified.
- (e) ADOPT. It is a real flow break with a number.
- (f) "At 1100 px and wider a side panel has no dim layer: clicking another row swaps the panel, and Esc closes it. Below 1100 px the panel may dim the list. Test: at 1440 open a task, click the next row: the panel shows the new task in one click."

### P23. Phone rows keep the one fact they are for
- (a) A phone row keeps its key fact (owner, percent, date), and a chart that cannot fit becomes a list.
- (b) Extends check C39 ("Names have a full line") and Part C1. No conflict.
- (c) GAPS 8691 (no owner on a phone Work row), 8711 (Roadmap at 390 shows only arrows), 8721 (percent gone at 1024), 8723 (key result 5 line stack).
- (d) Not verified.
- (e) MERGE INTO check C39.
- (f) "At 390 each row keeps the one fact it exists for: owner avatar on a Work row, percent on a key result, date on a roadmap row. A chart with under 200 px of plot area becomes a list. Test: at 390 the Work, Objectives and Roadmap rows each show their key fact without sideways scroll."

### P28. Channel and page header icons stay on screen
- (a) Header icons never leave the screen, 32 px each.
- (b) Duplicate of P2. The text says so itself.
- (c) Same lines as P2 (GAPS 8172, 8666).
- (d) Not verified.
- (e) DROP. Fold the "32 px each" detail into P2, which is already there.
- (f) None.

---

## Group 2. Forms and validation (7)

These include the document editor rules (3 to 6), because they are about input behaviour.

### P3. A document always ends in a paragraph
- (a) Table, callout, code and page link leave a trailing empty paragraph, and a click below focuses it.
- (b) No existing rule. Part C7 (description editor) says nothing on this.
- (c) GAPS 8130 (Ctrl+End and ArrowDown stay in the table, typed text goes nowhere).
- (d) Notion keeps a place to type after a table or block (tester claim, not verified by me).
- (e) ADOPT. A user cannot continue typing, so it is a data loss risk.
- (f) "After any block that can end a document, a trailing empty paragraph exists. Test: make a table the last block, click below it, type: the text lands in a new paragraph."

### P4. Tables
- (a) Tab in the last cell adds a row, the first row is a header, width 100 percent, one menu wording.
- (b) Extends Part C7. No conflict.
- (c) GAPS 8129 (Tab keeps cell count at 12), 8131 (menu 130 px, wraps, red Delete first), 8132 (no header look, table hugs content).
- (d) Notion simple tables add a row on Tab in the last cell (tester claim, not verified). Linear has no tables (not verified).
- (e) REWORD. It holds 4 rules in one line. Split into one rule with 3 testable parts.
- (f) "Tables: Tab in the last cell adds a row. The first row is a header (weight 600, `--sunken`). The table is the width of the page column. The row menu reads Add above, Add below, Delete, and is 180 px wide or more. Test: a 3 x 2 table, Tab from the last cell gives 3 rows and the menu items stay on one line."

### P5. Floating menus stay in the window
- (a) Slash, mention and emoji menus shift into the window, and long menus are grouped and searchable.
- (b) Extends Part C13 (pickers). Check C06 is about the palette. No conflict.
- (c) GAPS 8134 (slash menu cut at the right edge, 39 rows, templates mixed with blocks).
- (d) Notion groups the slash menu by block type and searches as you type (tester note, not verified).
- (e) REWORD. Drop "templates never sit in the same list" as a rule, keep it as a menu content note.
- (f) "A floating menu stays inside the window: it flips or shifts so no edge is cut. A menu of more than 12 rows has group headings and a type-to-filter field. Test: open the slash menu at the right edge at 1440: all of it is visible."

### P6. Page link pickers
- (a) The picker shows a second line and opens at the caret, and a link in a sentence is inline.
- (b) Extends Part C13 (one popover for pickers, with search and a "Recent" group).
- (c) GAPS 8135 (modal, 9 rows, 5 "Untitled"), 8136 (link block splits the sentence), 8137 (`@` offers people only). The caret issue passed in build 1889b2d (8755).
- (d) Notion `@` mentions people, pages and dates (Part D comments row, Notion help). Linear: not verified.
- (e) MERGE INTO Part C13.
- (f) "A page picker is a popover at the caret, not a modal. Each row has a second line (space and last edited). A page link inside a sentence is inline and keeps the caret in the paragraph. Test: type 'See ' then pick a page, then type ' for details': it stays on one line."

### P13. One setting, one control
- (a) One thing gets one control, and the same setting looks the same in every dialog.
- (b) No existing rule. Related to check C29 (same thing, same look).
- (c) GAPS 8139 (Full width and Wide text column), 8188 (Private is cards in New channel, a switch in Edit).
- (d) Not verified.
- (e) ADOPT. Cheap to check and keep.
- (f) "A single setting has one control. The same setting uses the same control type in every dialog. Test: list the Private control in New channel and Edit channel: same control. Full width and Wide text column are one toggle."

### P25. Show server limits before they fail
- (a) Title inputs show a maximum and counter, and the error names the limit.
- (b) Extends Part C19 and check C25 (plain words). C19 does not cover limits.
- (c) GAPS 8739 (400 character title, "An unexpected error occurred" with a Request ID, repeated twice).
- (d) Not verified. Linear and Notion do not show a title limit (from memory).
- (e) ADOPT.
- (f) "An input with a server limit shows the limit when 80 percent is used, and an over-limit error reads 'Title is too long (max 255)'. A request ID is never the main message. Test: paste 400 characters in New task: the counter shows, one error shows, and it names the maximum."

### P26. Required numbers say why Add is off
- (a) A required Target is marked, and a disabled Add shows a reason under the field.
- (b) No existing rule. Closest is check C25 (plain words).
- (c) GAPS 8214 (Add disabled, nothing says why), 8740 (empty title silent), 8672 (service answers 400 "Enter a target.").
- (d) Not verified.
- (e) ADOPT. Make it general to any required field.
- (f) "A required field is marked required. When the primary button is disabled because of a field, a one-line reason sits under that field ('Add a target number'). Test: type a key result name with no target: the reason shows within 100 ms."

---

## Group 3. Feedback and loading (6)

### P7. Destructive actions are quiet
- (a) Delete forever and Archive live in a "..." menu or ask first, and delete goes to the list.
- (b) Part C11 says delete asks or offers Undo. No rule on a column of red buttons or the redirect. P4 (calm density) covers the look.
- (c) GAPS 8152 (20 red Delete forever buttons), 8157 (after trash the app opens another real doc), 8158, 8229 (solid red Delete in the task header), 8656.
- (d) Linear puts Delete in a "..." menu with a key hint (from memory). Notion has Delete in the page menu (from memory).
- (e) MERGE INTO Part C11.
- (f) "A destructive action (Delete forever, Archive) sits in a '...' menu or asks first. No screen shows more than one red control at rest. After a delete, go to the list, never to another record. Test: open Trash with 20 rows: 0 red buttons at rest."

### P8. Undo toasts
- (a) 10 seconds, names the thing in 40 characters, says what goes with it.
- (b) Part C19 covers error toasts. No rule for Undo. C11 only says Undo is offered.
- (c) GAPS 8176 (undo gone in about 30 s of Neo time, no "2 replies" warning), 8159 (toast with a 90 character title), 8208 (toast 15 s), 8742 (10.3 s measured, 60 character title).
- (d) Not verified for time. Linear shows an Undo toast after delete (from memory).
- (e) ADOPT.
- (f) "An Undo toast stays 10 seconds, names the thing in 40 characters or fewer with an ellipsis, and mentions what goes with it ('and 2 replies'). Test: delete a message with 2 replies: the toast reads the name, '2 replies', and Undo works until 10 s."

### P9. Offline banner has reserved space
- (a) Offline and reconnect banners dock above the composer and never cover a title.
- (b) No existing rule. Part C19 is for failed writes.
- (c) GAPS 8175 (pill over the channel title, list shifts 32 px), 8165 (Reconnecting twice).
- (d) Not verified.
- (e) ADOPT.
- (f) "An offline or reconnect banner sits in reserved space above the composer. It never covers a title or an action. Test: go offline at 1440: no text under the banner, and the list moves less than 4 px."

### P10. Search shows the match, covers every type
- (a) Results show text with the match in bold, and search covers chat as well as docs.
- (b) Extends Part C12 (palette groups) and Part C16 (search with no result). Part C12 already says "the match is bold".
- (c) GAPS 8173 (result with no text), 8174 (Ctrl+K has no Messages group).
- (d) Notion search shows a snippet with the match (from memory, not verified). Linear: not verified.
- (e) MERGE INTO Part C12.
- (f) "Every search result shows the matched text with the match in bold. Search covers every content type the app stores, chat messages included. Test: search a word used once in a chat message: the result shows the sentence with the word in bold."

### P19. A confirm closes on success, one toast
- (a) A confirm dialog closes when the action works, and one Undo toast shows.
- (b) Extends P8 and Part C11. No conflict.
- (c) GAPS 8653 (dialog stays open over the Undo toast, second toast repeats the words).
- (d) Not verified.
- (e) MERGE INTO P8 (put it in the same rule).
- (f) "A confirm dialog closes in the same moment the action succeeds. Only one toast shows, and nothing is blurred behind it. Test: Complete a project anyway: the dialog is gone within 300 ms and one Undo toast shows."

### P24. Loading, slow and failed look different
- (a) Skeleton at 150 ms, "Still working" at 8 s, an error only after a real timeout, and a banner clears itself.
- (b) Extends Part C18 (skeleton), C19 (error), check C02 and check C25. No conflict.
- (c) GAPS 8731 (banner "taking too long" shown while the request still ran), 8739 (pending banner holding the whole title), 8204 and 8205 (blank Loading main for over 3 s, "Creating..." for 6 s).
- (d) Linear and Notion show the shell and then content (Part D "Skeleton and shell", from memory).
- (e) MERGE INTO check C25. Keep the stages, leave out the Cancel button until the owner asks.
- (f) "Loading has 3 looks: a skeleton after 150 ms, 'Still working...' after 8 s, and an error with Try again only after a real timeout. A slow banner clears when the data arrives. Test: throttle the API to 12 s: the three states show in that order and the banner is gone when rows appear."

---

## Group 4. Vocabulary and copy (4)

### P12. Emoji only as user content
- (a) Reaction emoji are allowed. Built-in chrome uses token SVG icons.
- (b) Conflicts in wording with Part B Icons ("No emoji anywhere") and Part A. Not in conflict in spirit.
- (c) GAPS 8133 (callout icon is a colour emoji), 8131 (trash glyph reads as emoji).
- (d) Notion uses emoji as page and callout icons by choice (from memory, not verified). Linear uses none in its chrome (not verified).
- (e) REWORD. Edit the Part B Icons line so it says what is allowed.
- (f) "Built-in screens (callout default icon, empty states, menus) use token SVG icons, never colour emoji. Emoji are allowed only as user content (reactions, a typed emoji, an icon the user picks). Test: scan a new doc and an empty project: 0 colour emoji that the user did not choose."

### P15. Type is a first-class field
- (a) Type shows as icon and word on the title line, and quality fields are offered from empty project settings.
- (b) Part of it duplicates P16 and Part C1. The "offered on New project" part is a product feature, not a design rule.
- (c) GAPS 8231 (Type invisible until a Bug label), 8254 (Type on a second line, 45 px rows, Task circle like the status circle).
- (d) Linear has Type through labels and no type field in a task (from memory, not verified). Notion uses a Select property.
- (e) REWORD. Keep only the display rule. Move the quality setup to the backlog.
- (f) "A task's Type shows as an icon plus word on the title line, never on a second line, and never uses the status circle. Test: set Type = Task and Bug on 2 tickets: both rows stay 40 px, and the Task icon differs from the status icon."

### P21. One vocabulary, one property order
- (a) The panel and the full page use the same words and the same property order.
- (b) Overlaps check C29 and Part C3 item 3. CONFLICT: Part C3 item 3 order is Status, Priority, Owner, Due, Start, Labels, Feature, Milestone. P21 says Status, Owner, Due, Start, Priority, Points, Labels, Feature, Milestone, custom. GAPS 8262 also says "Status, Owner, Due". Owner must pick.
- (c) GAPS 8228 ("Backlog" vs "No status", "Sub-tasks" vs "sub-issue"), 8255 ("In Progress" title case).
- (d) Linear uses one issue view for panel and page (from memory, not verified).
- (e) REWORD. Fix the one order and keep the sentence case and "Sub-tasks" noun.
- (f) "The task panel and the task page use one property component, in this order: Status, Priority, Owner, Due, Start, Labels, Feature, Milestone, then custom fields. The noun is 'Sub-tasks' on every screen, and status names are sentence case ('In progress'). Test: compare the two screens for one task: same labels, same order, same words." (Order shown is the current Part C3 order. Change it if you prefer P21's order.)

### P22. Truncated text can be read, and short names do not clash
- (a) Truncated text has a title or wraps, and two people never share one abbreviation.
- (b) Part of it is already check C36 (ellipsis with the full text in `title`, or wrap). The abbreviation part is new.
- (c) GAPS 8216 (key result names cut, no tooltip), 8256 (owner hint cut to "Over"), 8257 and 8706 ("Role O." for two people), 8677 (two "RM" avatars).
- (d) Not verified.
- (e) MERGE INTO check C36. Add the abbreviation sentence to Part C14 too.
- (f) "Cut text has the full text in `title` on desktop and wraps on touch. Two people never share one short name: use first name plus last initial, and add a second letter when they clash. Test: members 'Role Member One' and 'Role Member Two' show 2 different short names in a row, a card and a filter."

---

## Group 5. Data consistency (2)

### P27. A calculated field has one source
- (a) A calculated number uses one source on every screen, and bugs count Type = Bug and the label.
- (b) Duplicates P3 (one place for one thing) and check C17 (one count everywhere).
- (c) GAPS 8658 (Open bugs 1 while 2 tickets are Bug), 8209 and 8659 (Rank 429 of 429 vs 427 projects).
- (d) Not verified. Both tools roll up counts from one source (Part D, from memory).
- (e) MERGE INTO check C17. Add the two examples.
- (f) "One number has one source on every screen. Open bugs counts Type = Bug and the Bug label together, and a rank denominator equals the count in the Projects list. Test: compare Open bugs on Home, Quality and Work, and the rank total with the list total: equal."

### P29. A finished action shows on the thing itself
- (a) A Completed project shows a chip, Archived leaves the page, a Done ticket drops Blocked.
- (b) Related to Part C17 (state chip, icon and word) and P8 in Part A (truth). Archive part is also in P7. No conflict.
- (c) GAPS 8654 (no Completed state after Complete), 8656 (stays on the archived project), 8715 and 8716 (Blocked resolved).
- (d) Not verified.
- (e) ADOPT.
- (f) "After an action, the record shows its new state: a Completed project has a Completed chip beside its title (icon and word), an Archived project leaves its page for the list, a Done ticket shows no red Blocked badge. Test: Complete a project and reload: the chip shows on the page header and in the Projects list."

---

## Summary table

| Proposal | Recommendation |
| --- | --- |
| 1 | MERGE INTO Part C3 item 2 |
| 2 | ADOPT |
| 3 | ADOPT |
| 4 | REWORD |
| 5 | REWORD |
| 6 | MERGE INTO Part C13 |
| 7 | MERGE INTO Part C11 |
| 8 | ADOPT |
| 9 | ADOPT |
| 10 | MERGE INTO Part C12 |
| 11 | MERGE INTO check C37 |
| 12 | REWORD |
| 13 | ADOPT |
| 14 | MERGE INTO check C38 |
| 15 | REWORD |
| 16 | MERGE INTO Part C1 |
| 17 | MERGE INTO Part C15 |
| 18 | MERGE INTO Part C2 |
| 19 | MERGE INTO P8 |
| 20 | ADOPT |
| 21 | REWORD |
| 22 | MERGE INTO check C36 |
| 23 | MERGE INTO check C39 |
| 24 | MERGE INTO check C25 |
| 25 | ADOPT |
| 26 | ADOPT |
| 27 | MERGE INTO check C17 |
| 28 | DROP |
| 29 | ADOPT |

Counts: ADOPT 9 (2, 3, 8, 9, 13, 20, 25, 26, 29). MERGE 14 (1, 6, 7, 10, 11, 14, 16, 17, 18, 19, 22, 23, 24, 27). REWORD 5 (4, 5, 12, 15, 21). DROP 1 (28).

Decisions only you can make: the property order in P21 (it conflicts with Part C3), and whether the Cancel button in P24 is wanted.
