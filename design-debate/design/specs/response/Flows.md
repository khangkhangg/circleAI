# Response to the critique of `Flows.md`

Section A designer, 2026-12-03. 30 objections: 29 accepted, 0 rejected, 1 countered. "D" numbers are in `design/RULINGS.md`. Flow and step numbers point at the rewritten `design/specs/Flows.md`.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | Orbit invites 8 people with 1 reusable link in 3 clicks | ACCEPT (D20) | The table row reads "3 clicks with 1 reusable link". The claim is now 2 clicks for 8 named emails. A "not better" list under the table says Orbit needs no mail server. |
| 2 | Orbit has a guest role | ACCEPT (D20) | Row 11 reads "A guest role exists. The steps were not walked." |
| 3 | Undo is shown as 2 clicks | ACCEPT (D4) | Row 8 and flow 8 read "1 click on the item, 2 from another screen". |
| 4 | Flow 7 gives 3 counts | ACCEPT | Flow 7 gives 1 count: 4 clicks, 3 by Maya and 1 by Lukas. The "8 decision clicks" sentence is gone. |
| 5 | 28 clicks is the mouse-only count for Orbit | ACCEPT | Now "about 14 to 28 clicks and 7 titles, with no due date and no proof". |
| 6 | Flow 1 has no walked rival | ACCEPT | The Orbit cell reads "No claim. The cloud sign-up was not walked." |
| 7 | The hosted data page costs a click and checks nothing | ACCEPT | Flow 1 has 3 clicks. The 3 data lines sit on the empty `ProjectHome`. The self-host check keeps its page (D4). |
| 8 | An open invite skips the name and password | ACCEPT | Flow 1 step 1: the link opens the join card of flow 3 step 4. |
| 9 | The check has no branch for a slow server | ACCEPT | Flow 2 step 2 runs a 20-second test and always states "A 1-hour meeting takes about 9 minutes on this server." The 9 is derived in `FACTS-A.md`. Nobody has shown that 20 seconds predict 1 hour, and the file says so. |
| 10 | Tasks wait for 1 person and nothing is shown | ACCEPT (D15) | Flow 6 step 2: 7 items show at once as "Draft, waiting for names". Any member who spoke can tap "This is me". The lead gets 1 reminder after 24 hours. |
| 11 | Tab audio works only in Chrome and Edge | ACCEPT (D14) | Flow 4 step 2 has the browser decision, the desktop-app line and, in step 4, the check "No call audio. Share the tab again...". |
| 12 | Maya cannot see the bar while she is in the call tab | ACCEPT | Flow 4 step 5: the tab title reads "Recording 12:04". A failure changes the title and sends 1 browser notification, if she allowed notifications. |
| 13 | The iPad path has 2 sentences | ACCEPT | New flow 4b with 6 numbered steps: no tab switch, "Keep this screen on", 5 voices, 4 plus 7 clicks. |
| 14 | No branch for a closed tab, a crash or sleep | ACCEPT | Flow 4 step 5: "The recording from 10:00 stopped early. 31 minutes are saved. Process them?" |
| 15 | A 1:1 lands in the project as a meeting | COUNTER | The panel asks for the type before recording and shows "Visible to..." (D12). New flow 13 covers the 1:1. I did not take "visible to the recorder alone until names are confirmed", because D15 shows drafts to members at once. The 2-voice hint is kept as a question in flow 6 step 4. Its gap is question 6 for the lead. |
| 16 | Naming depends on hearing | ACCEPT | Flow 6 step 4: each voice shows its first clear line of transcript beside the play button. |
| 17 | Dropped items are silent | ACCEPT | Flow 6 step 6: "2 items left out: no matching quote", which opens them. The sample has none. |
| 18 | No flow has a no-access branch | ACCEPT | New section "The no-access branch, shared by every flow" with 5 cases. |
| 19 | 9 buttons break "one primary button" | ACCEPT (D8) | Flow 7 uses section C's layout: selected row, 1 primary button in the panel, and the word "Decline". After a decision the next row is selected, so 3 proposals stay at 4 clicks. |
| 20 | "Accepted with Undo stays for the visit" | KEEP, as the critic said | No change. |
| 21 | Daniel is not told | ACCEPT (D3) | Flow 7 step 5: Daniel gets 1 notice, and his row reads "Accepted by Maya" with "Undo". |
| 22 | Undo with no time limit | ACCEPT (D18) | Flow 8: undo ends when a person edits the task or changes its state. Then the task reads "Added by AI" and the base app's delete applies. |
| 23 | "Launch on 12 Feb does not move" reads as a checked plan | ACCEPT, with D10 in place of the critic's wording | Flow 9 says "8 open tasks in M3." and makes no claim about later milestones. I did not add "Still before M4", because D10 forbids any claim about later milestones. |
| 24 | The reader cannot see where the 22nd came from | ACCEPT (D10) | Flow 9: "Lukas named Mon 21 Dec. The AI proposes the next day." with "Edit" beside it. |
| 25 | 1-click accept of the date | KEEP | No change. With D4 it is 1 click in the inbox and 2 from elsewhere. |
| 26 | Flow 10 copies the base app | KEEP | The counts now also state 3 clicks with another owner, to match `_cross-B.md`. |
| 27 | Lukas sees every task and decision | ACCEPT (D11) | Flow 11 step 2 lists what a guest sees: the project home, tasks that land on them, items from meetings they spoke in. Step 9 adds "Share with guest" for 1 item. |
| 28 | Buttons that hold a project name overflow | ACCEPT | Buttons read "Open project" and "Join workspace". The name is in the card title. |
| 29 | Rejected alternatives | KEEP | Row 3 now names drafts. 3 rows were added for the round 2 choices. |
| 30 | No flow creates scope or milestones | ACCEPT (D19) | New flow 12. The empty `ProjectHome` asks for milestones by hand, as D19 says. The AI proposes scope lines from the first meeting, and the lead accepts them as 1 row. |

## Still in dispute

1. Item 15. A 1:1 recorded as "Meeting" still shows drafts to the project before anyone answers the 2-voice question.
2. Item 30. Flow 12 accepts 8 scope lines with 1 button. Section C's inbox has no "Accept all".
