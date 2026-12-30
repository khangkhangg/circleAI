# Neo plan, next run (30 Dec)

Run this on the Pi only, after the lead says the new build is deployed. Read the footer first: `CircleAI v0.6.0 · <sha>` must differ from `6abc02a`. Use the data prefix `UX test 2026-12-30 neo-j`. Never verify from the html board.

Sources: GAPS sections "Neo verify Projects header v2 (30 Dec)" and "Neo verify 6abc02a (30 Dec)", and the board `design-debate/project/projects-header-v2.dc.html`. Board values are in brackets. Pictures go to `docs/build/shots-pi/2026-12-30-neo-j/` as `<width>-<NN>-<name>.png`.

Spec coverage: `e2e/playwright/zz-verify-6abc02a.spec.js` runs 9 cases. Items marked SPEC are checked there in part or in full. Run it first with `ONLY=<id> sh e2e/playwright/run.sh owner zz-verify-6abc02a.spec`, then use Neo only for what the spec cannot see. Neo cannot test real hover, so tooltips are marked SCRIPT-CLICK ONLY.

Spec cases: `projects-order`, `insights-count`, `work-rows`, `chat-search`, `docs-table-tab`, `docs-at-pages`, `board-redirect`, `header-objective`, `empty-filter`.

Widths for every item that says "all widths": 1440, 1280, 1024, 768, 390. Neo clamps 1200 to 1280, so skip 1200.

## Projects header

1. Empty filtered state. URL `/projects`. Widths 1440, 390.
   Steps: click the lead avatar Daniel Reyes, then pick an objective he does not serve, or search `zzzz-nomatch`.
   Expect: text "No projects match these filters" and one blue "Clear filters" button. Count line says "Showing 0 of N". The header keeps its height [117 at 1280].
   Measure: `document.querySelector('[class*=sticky],.sticky')?.getBoundingClientRect().height` before and after.
   SPEC `empty-filter` checks the text and the button only, not height, and not the lead-plus-objective path. Click Clear filters: both lead and objective must clear and the row count returns.

2. Objective menu counts. URL `/projects`, 1440.
   Steps: open the Objectives dropdown.
   Expect: every objective shows a count, none shows "0 projects" while it serves a project. Order is by count, high to low, then name [Grow activation 17, Reduce churn 12, Grow client income 9, Launch checklist 4]. Footer "Clear" and "N more, type to find".
   Measure: `[...document.querySelectorAll('[role=option],[role=menuitemcheckbox]')].map(e=>e.innerText.replace(/\n/g,' '))`.
   Compare "PW sim Ship release 1 on time" (GAPS says menu showed 0, project list showed 2).

3. "All objectives" label. 1440, 390 sheet.
   Expect: with nothing chosen the dropdown reads "All objectives", not "Objectives". After a choice it reads "Objectives" with a count badge. The picker order is All projects, All objectives, All teams, Q4 2026, Archived.

4. "No objective" choice. SPEC `header-objective` (click lead, Clear, open objective control, pick No objective, rows more than 0 and "for" in count line).
   Neo adds: URL has `objective=none` or the shipped equivalent, the chip row stays closed, and Back restores the earlier list.

5. Lead avatar stack. 1440 and 1280.
   Expect: stack right-aligned above List/Timeline, viewer first. Count of visible avatars is 5 at 1440, 3 at 1280, then a "+N" chip [board: 3 plus +6 at 1280, 5 at 1440].
   Steps: click an avatar. Expect blue ring, lifted 2 px, others dimmed to 55 percent opacity, round badge "1", an x "Clear lead filter", URL `?lead=<id>`.
   Measure: avatar `getComputedStyle(e).opacity` and the transform; the selected avatar must not clip the next avatar (GAPS rule: keep a 6 px visible gap).
   Tooltip "Maya Okafor, 11 projects, 2 objectives" after 300 ms: SCRIPT-CLICK ONLY. Mark it NOT TESTED if only a script click works. Check `aria-label` and `aria-pressed` instead, and that the label reads "1 project", not "1 projects".

6. "+N" chip and Escape. 1440.
   This workspace has few leads, so the chip may not appear. If it does not, create nothing and mark NOT TESTED with the reason. If it does: click opens a search list "Search N leads" with focus in the field, rows show name, "N projects, M objectives", Escape closes and focus returns to the chip.

7. Count line while loading. 1440.
   Steps: click an avatar, poll the count line every 300 ms for 10 s.
   Expect: while data is on its way the line says "Updating" (or a spinner) and never claims "Showing 50 of 417 projects for Maya" over the old rows. Record the time to the final count. Board says the skeleton appears after 150 ms.

8. Sticky block. Widths 1440, 1280, 1024, 768.
   Steps: scroll the inner scroller 2000 px (the scroller is the div inside `main`, not the window). Then list the `position:sticky` elements.
   Expect: block height at most 120 px at 1280, 1024, 768 [117 with chips, 83 without], tabs bar (Projects, Objectives, Alignment, ... New project) scrolled away, no 16 px strip above the block, nothing half-visible through it, background opaque.
   Measure: `[...document.querySelectorAll('*')].filter(e=>getComputedStyle(e).position==='sticky').map(e=>({c:e.className.toString().slice(0,40),t:Math.round(e.getBoundingClientRect().top),h:Math.round(e.getBoundingClientRect().height)}))`.
   Do it with no chip and with 2 chips: with chips the block must still be 120 px or less, and the column header is not part of the budget.

9. Stuck shadow. 1440, 1024.
   Expect: `getComputedStyle(block).boxShadow` is `none` at the top of the page and not `none` once scrolled [board: 0 8px 12px -10px rgba(27,27,24,.25)].

10. Phone footer total. 390.
    Steps: tap Filters, pick one objective, read the footer button.
    Expect: footer says "Show N projects" where N equals the count line after Done [board: 38 of 417]. The Filters button shows a badge "1". The sticky block is 106 px or less [board 106; GAPS saw 112 plus tabs row 119]. Tap targets 44 px: Filters, Leads, List, Timeline.
    Also: the sheet has a drag handle bar (36 x 4 px grey pill) at the top; measure it, and measure the empty space above the title (GAPS saw 120 px).

11. Move to top toast. 1440.
    Steps: create nothing. Open the Rank menu on the 3rd row, choose Move to top. Start a stopwatch with `performance.now()` before the click.
    Expect: the "Moved to top" toast appears only after the server answers, and the row is rank 1 within 5 s (GAPS saw 24 s and no toast). The list shows rank 1 then rank 2, not 1 then 372. On rank 1 the menu has Move to top and Move up greyed with `aria-disabled`.
    Clean up: move the row back or leave the list unchanged; say which in the report.

12. Show more never repeats after a rank move. 1440.
    Steps: click Show more once (100 rows), Move to top on a row from the first 50, click Show more again.
    Expect: ranks strictly ascending, no duplicate id, rows 101 to 150 are the next ranks. SPEC `projects-order` covers plain paging only (3 clicks, ascending, no dup), not after a rank move.
    Measure: collect the id and rank of every row; `new Set(ids).size === ids.length`.
    Also record: the button label is "Show 50 more" and a spinner shows within 100 ms [board]; time of each load (GAPS saw 3.9 s, then 2.4 s).

13. Still working hint. 1440, cold load.
    Steps: reload `/projects` after 10 minutes idle, or hard reload with cache off. Poll the page text every 2 s for "Still working".
    Expect: the hint appears after about 3 s, with a Cancel link. GAPS saw 17 s of skeleton with no hint on build 357b691.

## Other screens

14. Insights summary once. 1440, URL `/insights`. SPEC `insights-count` reads the sentence "N of M projects serve an objective" and checks M is at least 51.
    Neo adds: the sentence appears exactly once under the title and not on each problem card. Count `document.body.innerText.split('serve an objective').length - 1`, expect 1. First load must not show "This is taking longer than usual" (GAPS saw it after 20 s); if it does, record the time.

15. Work list rows. SPEC `work-rows` (row heights at 1440, 1024, 768, 390 on the project with the most tasks).
    Neo adds, at 390: secondary chips and the Overdue chip are hidden from the title cell, the toolbar fits on one line (measure its height; GAPS saw 4 lines), due date shown as "31 Dec" in the cell.
    Feature rows with no tasks at 1024 and 768: "No tasks yet" on one line, row height 40 px at 1440 and 1280, 48 px at 1024, 768, 390. Measure `getBoundingClientRect().height` of an empty feature row and its text node line count.
    Project Home at 390: milestone buttons and Add task are 44 px high.

16. Chat message "..." button at 390. URL `/chat`, a channel with messages.
    Expect: the button has a hit area of 44 px (the pseudo-element counts; test with `document.elementFromPoint` on a point 20 px above and below the visible 28 px box), sits in the top-right gutter, and is not covered by the message text.
    Also: search "Safari" at 390: result rows show a snippet of 2 lines at most with the match in bold. SPEC `chat-search` checks 5 snippet heights are above 12 px, not the line clamp, not the time label ("just now" only under 1 minute, then the message's own time).

17. Click below the last block of a doc. URL `/docs/<id>`, 1440.
    Steps: create the doc `UX test 2026-12-30 neo-j below-block`, click in the empty area under the last block, type `Dependencies`.
    Expect: the caret lands in the last block (or a new last paragraph) and the letters appear in the doc; the "New task" dialog does not open; `document.querySelector('[role=dialog]')` is null.
    Clean up: Move to trash, then Delete forever in `/docs/trash`.

18. "@" picker rows. URL `/docs/<id>`, 1440. SPEC `docs-at-pages` checks the popup has a "Pages" group, at most 10 options and that picking inserts a link.
    Neo adds: every row has a second line with the parent path (or "Edited ..."), so the two rows both called "Untitled" can be told apart. Popup width is 28 rem at most (448 px), the 100-character title truncates, and the second line is one line. Measure `getBoundingClientRect().width` of the popup.
    Use the doc from item 17 or a new one with this prefix.

19. Trash lands on the Docs index. 1440.
    Steps: open a doc you made, use the "..." menu, Move to trash.
    Expect: URL becomes `/docs` (the index), toast "Moved to trash" with Undo, no sibling page opens, `document.querySelectorAll('[contenteditable=true]').length` is 0 on the landing page. Type one letter and confirm nothing is written anywhere. GAPS saw the app open "Clinic staff roles" and absorb a keystroke.
    Then check Undo restores the doc, and Delete forever clears it.

20. Tab and focus under the sticky header. 1440, 1024.
    Steps: on `/projects` scroll the list down 600 px, press Tab 15 times with the keyboard.
    Expect: the focused element is never behind the sticky block: after each Tab, `document.activeElement.getBoundingClientRect().top` is at least the block's bottom (about 124 px at 1440). The board says `scroll-margin-top` 124 px.
    Do the same on the Docs table and a Work list for one extra line each if time remains.

## Order and limits

- Run items 1 to 13 as one session on the Projects page (a cold load costs 12 to 17 s on the Pi, so reuse the page). Do the phone steps in a second pass at 390.
- Do not create more than 2 projects. Name them with the prefix and archive them at the end.
- Report as the earlier rounds do: item, PASS, FAIL or NOT TESTED, number, picture name, one-line fix. Add one line for the Pi load average at the start and the end.
