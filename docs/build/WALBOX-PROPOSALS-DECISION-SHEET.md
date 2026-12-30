# Walbox proposals decision sheet, 30 Dec 2026

Approve by writing the numbers, for example "ADOPT all, MERGE all, REWORD 4 5 12 15 21, DROP 28".
Source: `## Proposed Walbox additions (2026-12-30)` in DESIGN-SYSTEM.md (not edited) and WALBOX-PROPOSALS-REVIEW-30-Dec.md.
Proposals 1 to 29 come from that review. Proposals 30 to 45 were not in the review, so their rows are my own read and I did not check them against all of Part C.

Counts: ADOPT 12, MERGE 24, REWORD 8, DROP 1. Total 45.

Decision only you can make: the property order in 21 conflicts with Part C3 item 3. Also say whether the Cancel button in 24 is wanted.

| # | Rule in plain words | Rec | Conflicts with | Reason |
|---|---|---|---|---|
| 1 | A title that wraps grows its box, line height 1.2 or more | MERGE | none (fits C3 item 2) | Same idea as C3 item 2, one rule is enough |
| 2 | Header keeps its actions, title and topic truncate, buttons never shrink | ADOPT | none | Clear bug class, exact test |
| 3 | A document always ends in an empty paragraph, a click focuses it | ADOPT | none | Without it the user cannot keep typing |
| 4 | Tables: Tab in the last cell adds a row, header row, menu wording | REWORD | none | Holds 4 rules, split into testable parts |
| 5 | Floating menus stay in the window, long ones are grouped and searchable | REWORD | none | Drop the "templates never in same list" part, keep it as a note |
| 6 | Page pickers show a second line and open at the caret | MERGE | none | Same topic as C13 |
| 7 | Destructive actions sit in a "..." menu or ask first, delete goes to the list | MERGE | none | Same topic as C11 |
| 8 | Undo toast lasts 10 s, names the thing in 40 characters, says what goes with it | ADOPT | none | Cheap, measured in GAPS |
| 9 | Offline and reconnect banners never cover a title or composer | ADOPT | none | No rule today, measured shifts in GAPS |
| 10 | Search shows the match in bold and covers every content type | MERGE | none | Same topic as C12 |
| 11 | On touch, row and block actions are visible and 44 px | MERGE | C37 overlap | Only the examples are new |
| 12 | Reaction emoji allowed, built-in chrome uses token icons | REWORD | Part B "no emoji anywhere" | Fix the Icons line so it says what is allowed |
| 13 | One setting, one control, the same in every dialog | ADOPT | none | Cheap check, related to C29 |
| 14 | Below 1100 px the second pane collapses, a button brings it back | MERGE | C38 overlap | Same topic as C38 |
| 15 | Type is a first-class field, icon plus word, on the title line | REWORD | none | Keep the display rule, move the project setup part to the backlog |
| 16 | A row keeps one height per density (40 or 48 touch) | MERGE | none | Part C1 already has it, the build broke it |
| 17 | Page chrome is 56 px plus one toolbar row | MERGE | none | Same topic as C15, adds the numbers |
| 18 | Board columns never scroll inside, only the strip scrolls | MERGE | none | Same topic as C2, leave out the "Done in a footer strip" idea |
| 19 | A confirm dialog closes on success, one Undo toast | MERGE | none | Put it in the same rule as 8 |
| 20 | A side panel at 1280 px or wider does not block the list | ADOPT | C38 gives no width | Real flow bug with a number, no clash |
| 21 | Panel and page use the same words and one property order | REWORD | Part C3 item 3 (order) | Keep sentence case and "Sub-tasks", owner picks the order |
| 22 | Cut text has a full text, two people never share a short name | MERGE | none | Same topic as C36 |
| 23 | Phone rows keep the one fact a row is for | MERGE | none | Same topic as C39 |
| 24 | Loading has 3 looks, a stuck banner clears itself | MERGE | none | Same topic as C25, Cancel button only if you want it |
| 25 | Server limits show before they fail, error names the limit | ADOPT | none | Cheap, no rule today |
| 26 | A required number says so, a disabled Add says why | ADOPT | none | Cheap, no rule today |
| 27 | A calculated field has one source on every screen | MERGE | none | Same topic as C17, adds the examples |
| 28 | Header icons of a channel or page never leave the screen | DROP | none | Duplicate of 2, the text says so itself |
| 29 | After an action the record shows its new state | ADOPT | none | Clear, testable |
| 30 | Icons come from bundled SVG, not a font class, and never render empty | ADOPT | none (Part B token icons) | A missing font must not blank a button, test is exact |
| 31 | Header cells with a title and topic use `min-w-0` and `shrink` | MERGE | none | Same fix as 2, put the class names in 2 |
| 32 | Key handlers use the selection target, not `event.target` | ADOPT | none | Code rule, avoids bugs in the rich editor |
| 33 | An auto-growing text area re-measures when the width changes | MERGE | none | Same family as 1 |
| 34 | Page pickers show space and parent on the second line | MERGE | none | Same as 6 |
| 35 | Search rows show the matched text in bold, author and time | MERGE | none | Same as 10 |
| 36 | Menus with a shortcut have a 200 px minimum width | ADOPT | none | Small and exact |
| 37 | A table is 100 percent wide from the first insert | MERGE | none | Same as 4 |
| 38 | Moving an item to trash keeps the person on the list, one Undo toast | MERGE | none | Same as 7 |
| 39 | A screen checked on a hidden tab must still paint | REWORD | none | It is a test tool rule, move it to the test docs |
| 40 | A narrow desktop window (390 px, mouse) still gets 44 px hit areas | MERGE | C37 says "with touch" only | Widen C37 to width below 640 px, one rule |
| 41 | Editor menus use the app language, dates use the locale | REWORD | none | Join with 44 into one language rule |
| 42 | Moving the open page to trash returns to the index, never to another page | MERGE | none | Same as 38 and 7 |
| 43 | Search result rows grow with their content, 2 to 4 lines | MERGE | none | Same as 10 and 35 |
| 44 | A language switch per person in Account settings | REWORD | none | Join with 41, say no English word is left in the menus |
| 45 | A row with an overdue or blocked state keeps one line | MERGE | none | Same as 16 |
