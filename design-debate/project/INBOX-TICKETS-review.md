# Inbox and Tickets review

Date 26 Dec 2026. Build 36bf452 on the Pi, driven with Playwright at 1440, 1024 and 390 (spec `e2e/playwright/zz-uxM-inbox-tickets.spec.js`). Pictures are in `docs/build/shots-pi/2026-12-26-inbox/` (names below drop that folder). Raw numbers are in `results-run1.json` and `results-run2.json` in the same folder.

Rules used: `docs/build/DESIGN-SYSTEM.md`, `design-debate/project/PANELS-SYSTEM.md`, `Intake-triage-1440.dc.html`, and rubric checks C01 to C93 (named as Cnn).

## Root cause

The ticket panel is on the shared `PanelShell`, but everything inside it is hand-built, and the list tab sits outside the shared Inbox parts. Four causes explain almost every row.

1. The panel body is a plain `<dl>`, a native `<select>` and a bare `<textarea>` (`intake/TicketsTab.tsx:61-95`). `PropertyRow`, `ChoiceRow`, the command-list picker and the comment composer are not used, and `PanelShell` gets no `menu`, `primary` or `onExpand` (line 58). T06 to T10.
2. Keys are a private `document` keydown listener plus a typed-out footer line (`TicketsTab.tsx:129-143, 164`). The Inbox uses the shared command registry (`shortcuts/commands.ts:71-76`, `InboxPage.tsx:160-163`), so the ticket keys never reach Esc, the `?` list or the command palette. T02, T03.
3. `InboxPage` hands each tab a `bar` prop and every tab decides where to put it. To decide and Mentions put it inside a `px-6` box (`InboxPage.tsx:213, 410`). Tickets puts it outside (`TicketsTab.tsx:156`), and the early returns at lines 108-109 drop it. T04, T05.
4. Ticket groups copy the old unnamed-project heading (`<h2 class="px-3 pt-3 font-semibold">`, `TicketsTab.tsx:148`) instead of `GroupHeader`, which To decide uses (`InboxPage.tsx:63`). T12.

The board `Intake-triage-1440.dc.html` was drawn before the panel system. It shows the same keys footer, a plain peek and a "Spam" tab that the code does not have, so the board is also out of date.

## Findings

Sev: H high, M medium, L low. "Fix" is one line.

| ID | Screen | Picture | Walbox rule | Sev | Finding and one-line fix | file:line |
| --- | --- | --- | --- | --- | --- | --- |
| T01 | Tickets, accept and reject | pw-after-accept-1440.png | C43, C54, C08, C01 | H | Accept and Reject end in a toast that says only "Done", with no Undo. The panel stays on the decided ticket, shows no link to the new task, and focus falls to the page body. The toast does appear in 134 ms. Fix: Undo toast like To decide has, select the next ticket, focus its row, link the task. | `TicketsTab.tsx:54, 129` |
| T02 | Tickets, keys | results-run2.json key-Escape, key-x, key-e, key-Enter | C08, C87, C92 | H | Esc leaves the peek open, and X, E and Enter do nothing. Of the 8 keys in C87 only J, K, `/`, `C` and `?` work. `?` lists global actions only, with no J K 1 2 3. Fix: register ticket keys in `commands.ts`, use `useCommand('inbox.close')`, delete the private listener. | `TicketsTab.tsx:129-143`, `commands.ts:71` |
| T03 | Tickets and proposal panels, key hints | pw2-ticket-pending-1440.png | C07, C10 | M | Keys 1, 2, 3 show only as a sentence at the foot of the list ("Keys: J and K move, 1 accept..."). It also shows on 1024 and 390 where there is no keyboard. Buttons carry no `Kbd`. Accept, Edit and Decline in the proposal panel have none either. Fix: `Kbd` on each button, fine pointer only, remove the sentence. | `TicketsTab.tsx:164`, `InboxPage.tsx:261` |
| T04 | Tickets, loading and error | pw-slow-1s-1440.png, pw-error-1440.png | C02, C25 | H | While loading and on error the tab bar is gone (0 tabs measured), so a person cannot leave Tickets. The error text is plain and Try again works. Same early returns exist for To decide and Applied. Fix: render `bar` in the Skeleton and LoadFailure returns, or let `InboxPage` own the bar. | `TicketsTab.tsx:108-109`, `InboxPage.tsx:166, 311` |
| T05 | Inbox tab strip | pw-inbox-1440.png against pw-tickets-peek-1440.png | C66 | M | The tab strip moves 24 px when you switch tabs. "To decide" starts at x 292 on To decide and at 268 on Tickets. At 390 it is 32 and 8. Fix: wrap the Tickets `bar` in the same `px-6`. | `TicketsTab.tsx:156` |
| T06 | Ticket peek, body | pw-tickets-peek-1440.png | C13, C85, C07 | H | Title is 20 px (rule: 24 px). Property rows are 20 px tall with an 80 px label (rule: 32 px and 96 px). Values are plain text: Milestone and Status cannot be changed, so you cannot set the milestone before you accept. Fix: `PropertyRow` for Milestone, Status and a new Owner row. | `TicketsTab.tsx:61-64` |
| T07 | Ticket peek, severity | pw2-ticket-pending-1024.png | C46 | H | Severity shows twice: a chip row and a "Severity: High" line from the answers list. Fix: skip the answer whose label is Severity. | `TicketsTab.tsx:68-69` |
| T08 | Ticket peek, header | pw-tickets-peek-1440.png | C12, C86 | M | Header is a grey "REQ-84" and a close X. No breadcrumb with the project (the board has one), no copy link, no N of M, no expand, no "..." menu. Esc is covered by T02. Fix: pass `crumb`, `menu` and, if a ticket page is wanted, `onExpand`. | `TicketsTab.tsx:58` |
| T09 | Ticket peek, duplicate | pw2-ticket-pending-390.png | C15 | M | "Duplicate of..." is a native select. It lists every waiting ticket of the project (40 or more here) with no search, and it looks unlike the styled Project picker in the proposal panel. Fix: the command-list picker with search. | `TicketsTab.tsx:90` |
| T10 | Ticket peek, reply | pw2-ticket-pending-390.png | C14, C42 | M | Reply is a bare textarea with the resize grip. Its label is body colour, not the property-label style. No Mod+Enter send (read from code, not typed live). Reject stays disabled with no reason beside it other than the placeholder. Fix: shared comment composer, show "Reply required to reject" while disabled. | `TicketsTab.tsx:83-89` |
| T11 | Ticket rows | pw-tickets-peek-1440.png | C84, C93 | M | Severity uses 2 tint fills (red, amber) plus grey chips for kind and status: 3 fills. Rule allows a tint only for at risk and off track. The severity chip left edge varies from x 636 to 662 across rows, while kind is fixed at 706. Fix: severity as icon plus word, tint for blocker only, fixed column. | `TicketsTab.tsx:19-25, 35-45` |
| T12 | Ticket groups | pw-tickets-list-1440.png | C61, C88 | M | Group heading is 13 px, not collapsible, no chevron. To decide groups use `GroupHeader` at 16 px with a chevron. Two group styles on one page. Fix: use `GroupHeader`. | `TicketsTab.tsx:148` |
| T13 | 1024 sheet | pw-tickets-peek-1024.png | C38 | M | Below 1100 px the ticket sheet is 399 px wide and floats over the list with no dim layer. Severity, kind and date columns under it are cut ("blocke"). Fix: hide those columns when the sheet is open, or add the scrim. | `TicketsTab.tsx:22` |
| T14 | 390 sheet and tab strip | pw2-ticket-pending-390.png, pw-inbox-390.png | C91, C12 | M | Ticket sheet has a "Back" text button and no title bar, while the proposal sheet has a labelled Close X. The tab strip cuts "Tickets" at the edge with no fade, and "Applied by AI" is off screen. Fix: pass `phone` to `ProposalPanel`, same top bar on both, add an edge fade. | `InboxPage.tsx:85`, `TicketsTab.tsx:58` |
| T15 | Proposal panel, timecodes | pw2-proposal-390.png | C37, C63 | H | Each "Play from 00:09" button is 48 by 20 px at 1440, 1024 and 390 (rule: 44 by 44 on touch). Four blue underlined timecodes make a column of links, and the meeting link appears twice. Fix: timecode as one 44 px row button, grey, underline on hover. | `components/proof` (`TranscriptLine`) |
| T16 | Proposal panel, Due | pw-inbox-1440.png | C46 | M | Due shows twice: "Wed 30 Dec" and under it "December 30: Wed 30 Dec". Fix: show the quote once, as the proof. | `InboxPage.tsx:94-100` |
| T17 | To decide list | pw-inbox-1440.png, pw-inbox-390.png | C70, C81 | M | The first screen is 170 look-alike "Time to check in on ..." rows, each a bordered box with 6 px radius (Tickets uses hairline rows). Folding look-alike check-ins is item 4 in `PANELS-SYSTEM.md` and is not built. At 390 each wraps to 2 lines. Fix: one group "Check-ins due" with a count, hairline rows. | `InboxPage.tsx:225-231` |
| T18 | To decide selected row | read in code | C82 | L | The selected proposal row turns `font-semibold`, so its text reflows. Tickets and Mentions do not. Fix: drop the weight change. | `InboxPage.tsx:250` |
| T19 | Ticket row hover | pw-after-accept-1440.png (REQ-61) | C71 | L | On hover the row fill equals the chip fill, so the "low" and kind chips lose their shape. Fix: chip on `--sunken`. | `TicketsTab.tsx:19, 35` |
| T20 | Empty Tickets | read in code | C23 | L | The empty state says "Share the form link" with no button to copy it. Not seen live because the Pi has 65 tickets. Fix: "Copy form link" primary button. | `TicketsTab.tsx:166` |
| T21 | Gaps against Linear Triage | none | C59 | M | The peek has no owner, no internal notes, no history, no snooze, and Status is read-only. The code does show attachments (a plain underlined download link), but no seeded ticket has one, so I did not see it. From memory, not re-checked today: Linear Triage lets you set owner, priority and project before you accept. Fix: Owner and Milestone rows before Accept, History feed row, internal-note composer. | `TicketsTab.tsx:47-100` |

What passes: single-line rows are 40 px, 3 font weights (400, 500, 600), no shadow or spinner inside the list, durations 0.17 s on `cubic-bezier(0.4, 0, 0.2, 1)`, no unnamed controls on Tickets, a 2 px accent focus ring, no sideways scroll at any width, buttons 44 px on 1024 and 390, peek 439 px wide at 1440 with the list still usable, and all 30 ticket strings have a Vietnamese entry in `vi.ts`.

## Top 10

1. T01 Undo, task link and focus after accept and reject.
2. T04 Keep the tab bar while loading and on error.
3. T02 Move ticket keys to the shared registry so Esc and `?` work.
4. T06 `PropertyRow` for the peek body, 24 px title, editable Milestone.
5. T07 Show severity once.
6. T15 Proposal timecodes at 44 px and not a link column.
7. T21 Owner, notes and history, or say the queue is deliberately thin.
8. T05 Fix the 24 px tab jump.
9. T12 and T11 One group heading and a quieter severity chip.
10. T03 Real `Kbd` hints, drop the sentence.

## Open questions

1. Does the ticket decide API have an undo? If not, Undo means deleting the new task and resetting the ticket, which needs a backend call.
2. Should a ticket get an owner, notes and history, or stay a thin triage queue?
3. Should a ticket have a full page (an expand button), or is the peek the only view?
4. The board shows a Spam tab and the code does not. Is Spam planned?
5. Should the look-alike check-ins leave To decide?

## What I did not verify

- Vietnamese screen, dark theme, and the live Mentions and Assigned panels (the owner has 0 mentions, so the Mention panel never opened).
- Attachments, public-form tickets with a submitter email, and the Duplicate action (I listed its options but did not run it).
- Accept and Reject ran on 2 member tickets whose mail goes to `example.test`. No mail left the server.
- Mod+Enter in the reply box, and fine-pointer hover actions.
- Pi load stayed above 3 for about 90 minutes, so I ran each test when a sample showed under 3 (1.4 to 2.9). Load rose to 4 to 5 during parts of the 4-minute measure run.
- The compare with Linear and Slack rests on my memory of those products, not on a check today.

## Test data

The form "UX test 2026-12-26 inbox form", its 4 tickets and the task made by accepting REQ-84 are deleted (form 200, task 204). Nothing else was touched.
