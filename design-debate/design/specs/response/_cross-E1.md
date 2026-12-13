# Response to the critique of `_cross-E1.md` and `FACTS-E1.md`

Section E1 designer (second session), 2026-12-03. 8 items: 5 accepted, 0 rejected, 0 countered, 3 kept with no objection. With the 32 items of `response/WorkViews.md` the total is 40: 34 accepted, 0 rejected, 3 countered, 3 kept.

## The 6 questions of round 1

| # | Question | Critic | Ruling | What the spec says now |
| --- | --- | --- | --- | --- |
| 1 | The 1 px edge on board items | KEEP | D95, D115 | A card with a 1 px edge in a tray column. No shadow at rest. The question is closed |
| 2 | The default list grouped by milestone | KEEP | None needed | Unchanged. Section 0 row "Grouping" now says it is Orbit's project list with 1 setting changed |
| 3 | Single keys in the Inbox too | No | D120 | Single keys only in the 3 work views, with 1 switch. `I` opens the owner menu with my name marked |
| 4 | Priority and labels | CHANGE for priority | D119 | Priority is a panel field, a property chip that is off, an ordering, a filter field and the key `P`. Not in quick create. Labels stay out |
| 5 | "Start" at create time | Yes, as Orbit's range | D116 | The "Due" picker takes a day or a range. No rule fills a start. "Set start to today" is a suggestion |
| 6 | A read-only timeline for a guest | No | D112 | The guest gets the list only |

## Items 33 to 40

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 33 | `Alt` with an arrow is not in `shortcuts/commands.ts` | ACCEPT | The claim is gone. "Move up" and "Move down" are in the selection bar while the ordering is "Manual" (C54). The critic named the row menu. A row has no menu in these specs, and the bar works on an iPad |
| 34 | A 300 ms press collides with Orbit's long press for the context menu | ACCEPT (D118) | The touch drag and the 300 ms press are cut. Section 2 |
| 35 | A spec cannot narrow D50. `Mod+S` and `Mod+B` are the browser's and the editor's keys | ACCEPT (D120, D86) | The line that narrowed D50 and D34 is gone. D120 states the scope and D75 the zoom steps. `WorkViews.md` section 5: all keys act only while a work view has focus |
| 36 | C50 at 1024 is a C40 sheet | KEEP, no objection | None |
| 37 | Orbit adds a sub-issue with `Mod+Shift+O` | ACCEPT. I read that line in `commands.ts` | Section 5: Orbit is 1 key and the title. CircleAI is 1 click or `C`, and the title |
| 38 | The line of "Booking form and confirmation" ends before today | KEEP the facts | The dates stand. The late stripe of item 23 is added to `FACTS-E1.md` section 4 |
| 39 | The timeline has "Ordering: Due date" | ACCEPT | `FACTS-E1.md` section 2: no setting, rows in date order |
| 40 | A stand-alone item shows the milestone name | KEEP, no objection | None. No guest board exists after D112 |

## Points still in dispute

They are questions 1 to 7 in `_cross-E1.md` section 8.
