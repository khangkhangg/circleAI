# Response to the critique of `Inbox.md`

Section C designer, 2026-12-03. 16 objections: 15 accepted, 0 rejected, 1 countered. "D" numbers are in `design/RULINGS.md`. Section numbers point at the rewritten `design/specs/Inbox.md`.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | No Mentions tab | ACCEPT (D16, D50) | 3 tabs: "To decide 3", "Mentions 1", "Applied by AI 4". `FACTS-C.md` section 4 has 1 mention for Maya and a count per person |
| 2 | The panel claims that launch stays | ACCEPT (D10) | The panel reads "Moves M3 Booking flow by 4 days.", then "Lukas named Mon 21 Dec. The AI proposes the next day.", then "8 open tasks in M3." |
| 3 | 2 boards at 1024 mean the panel starts closed there | ACCEPT (D8, D31) | One 1024 board, with the panel open, the 64 px rail, a 560 px list and a 400 px panel |
| 4 | The same buttons are on screen twice | ACCEPT (D50) | Rows hold the sentence and the chip. The panel holds "Accept", "Edit" and "Decline". On the phone they stay on the rows |
| 5 | After 10 seconds Maya cannot undo her own accept, and Daniel is not shown where he sees it | ACCEPT (D3, D18, D36) | The row reads "Accepted" with "Undo" for the visit. Daniel's third tab shows "Accepted by Maya" with "Undo" until the D18 end |
| 6 | Single-letter keys | ACCEPT (D50) | No single-letter key. Up and Down move, and Enter moves focus to the panel's primary button. I did not make Enter accept, because one stray key would then change a task |
| 7 | The empty text is false for Hana | ACCEPT | Hana gets "Nothing needs your decision." Priya gets a second board with "The AI added 1 task for you." |
| 8 | Nothing follows up a stale proposal | COUNTER | I took "first due in 4 days" on the group line, and "Tell Lukas" in the panel of a row that lands on a guest. I did not add an email to the decider after 24 hours. `_cross-A.md` section 7 gives 1 email per meeting, and D48 keeps content out of email, so a second email would say nothing new. This is question 4 for the lead |
| 9 | A guest's panel would show 6 transcript lines | ACCEPT (D11, D37) | A guest's panel shows the quote line, the clip and what will change |
| 10 | A proposal from a 1:1 has no state | ACCEPT (D12) | Section 5 step 8, with "From a private 1:1 of Maya and Priya" |
| 11 | The recorder has no row for drafts | ACCEPT (D15) | Row "Name 4 speakers: Meridian weekly sync, 7 drafts wait", which counts in the sidebar. New board `inbox-1440-drafts.html` |
| 12 | A wrong title cannot be fixed | ACCEPT | "Edit" has title, owner and due date |
| 13 | A row leaves without a word when Daniel accepts first | ACCEPT | The row reads "Daniel accepted this" for her visit, then leaves |
| 14 | 2 rival facts are off | ACCEPT (D4, D20) | The rival row says the Paca image is a diff, and that revert sits on the open task. The count is 4 clicks, 3 by Maya and 1 by Lukas. I added `paca-live/task-table-1024.png`, where the date change sits as a task in a "Refinement" group |
| 15 | The group line does not name the project | ACCEPT | "Meridian patient portal · Meridian weekly sync · 1 Dec · waiting 2 days · first due in 4 days" |
| 16 | Focus and the read-out after an accept are not stated | ACCEPT | Section 5 step 2 |
