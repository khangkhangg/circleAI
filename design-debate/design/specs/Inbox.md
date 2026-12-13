# Inbox

Round 2. D numbers are in `design/RULINGS.md`. Flow numbers are in `specs/Flows.md`.

## 1. Who opens it

Maya opens it on her laptop each morning. It is also where sign-in lands when its count is above 0 (`Shell.md`). Daniel opens it when the sidebar shows a count. The one decision is "accept or decline what the AI proposes".

## 2. First screenful

The list shows 3 proposals with the first row selected, and the side panel shows that row's quote in the transcript with the one primary button. This is the one screen whose panel opens by itself (D8). One decision and its proof are on screen with no click (rules 5 and 20).

## 3. Sections in order

| Section | Job | Form and reason | Component |
| --- | --- | --- | --- |
| Tabs | Split what needs me, who spoke to me, and what was done | "To decide 3", "Mentions 1", "Applied by AI 4" (D16, D50). The shell has no bell, so mentions live here | C10, C12 |
| Group line | Name project, meeting and age | "Meridian patient portal · Meridian weekly sync · 1 Dec · waiting 2 days · first due in 4 days" | C9 |
| Proposal rows | One row per change | A plain sentence and a quote chip. No buttons on the row at 1440 and 1024 (D50) | C16, C15 |
| Side panel | Proof and the decision | The quote, 3 transcript lines before and after, "Play 10 seconds", what will change, and the buttons | C19, C32, C15 |
| "Declined" list | Bring back a declined item | One folded line under the rows, "Declined 1", with "Restore" for 30 days (D18). Hidden at 0 | C9, C16 |
| Applied rows | Show what was done | Rows with "Applied by AI" or "Accepted by Maya", each with "Undo" until its end (D18, D36) | C16, C13 |

Filters, sort, priority, snooze and "Accept all" are left out. A meeting leaves about 3 proposals (product ruling 10), and bulk review turns into habit (`critique/03` item 14).

## 4. Controls and exact words

The 3 rows read:

- "Give Daniel Reyes a task: Review accessibility of the booking form, due 10 Dec"
- "Give Lukas Brandt a task: Confirm the list of clinic test users, due 7 Dec"
- "Move M3 Booking flow from 18 Dec to 22 Dec"

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Tab | Tabs | Which list shows | "To decide" |
| "Accept task", "Accept change" | Primary, in the panel | Applies the change. The row reads "Accepted" with "Undo" for the visit | |
| "Edit" | Button in the panel | Opens title, owner and due date fields | The AI's values |
| "Decline" | Quiet button in the panel | Asks for an optional reason, moves the row to "Declined" | |
| "Tell Lukas" | Button in the panel, on a row that lands on a guest | Sends 1 email with a sign-in link and no meeting content (D17, D48) | |
| "Undo" | Button on applied and accepted rows | Reverts the change | |
| "Restore" | Button on declined rows | Makes it a proposal again | |
| Quote chip | Button | Selects the row and shows its proof. It makes no sound | |
| "Play 10 seconds" | Button in the panel | Plays the clip | |
| "Update that task" | Primary, when the AI found a likely duplicate | Changes the named task and adds none | |

For item 7 the panel reads "Moves M3 Booking flow by 4 days.", then "Lukas named Mon 21 Dec. The AI proposes the next day." with "Edit", then "8 open tasks in M3." It says nothing about later milestones (D10).

For item 6 the panel reads "Lukas was told by email on 1 Dec, 10:50." with "Tell Lukas again".

## 5. Interactions

1. After an accept the next row is selected, so 3 proposals cost 4 clicks from another screen, which is 1 to open and 3 to accept (D4).
2. Focus moves to the next row, or to the empty text after the last row. "Accepted. Daniel has the task." is read out as a live message.
3. Up and Down move between rows, and Enter moves focus to the panel's primary button. There is no single-letter key (D50).
4. When Maya accepts item 5 for Daniel, he gets 1 notice. His "Applied by AI" tab shows the row "Accepted by Maya" with "Undo" (D3).
5. When Daniel accepts item 5 first, Maya's row reads "Daniel accepted this" for her visit, then leaves, and her count drops to 2.
6. The recorder's row "Name 4 speakers: Meridian weekly sync, 7 drafts wait" sits on top of "To decide" and counts in the sidebar number. It opens the note.
7. The first scope of a project is one row, "Scope from Meridian kickoff, 8 lines". The panel lists the 8 lines with a tick and a quote each, and its button is "Accept 8 lines" (D25). Later scope changes are single proposals (D44).
8. A proposal from a 1:1 that lands on a third person shows "From a private 1:1 of Maya and Priya" in place of the chip, and the panel shows what will change and no lines (D12).
9. A guest's panel shows the quote line, the clip and what will change, with no lines around it (D11).
10. On the phone the buttons sit on the rows, because the phone has no side panel.

## 6. State boards

| Board | Shows |
| --- | --- |
| `inbox-1440-default.html` | Maya, 3 rows, row 1 selected, panel open |
| `inbox-1024-default.html` | The same with the 64 px rail, a 560 px list and a 400 px panel |
| `inbox-1440-date-change.html` | Row 3 selected, the item 7 panel |
| `inbox-1440-accepted.html` | Row 1 reads "Accepted" with "Undo", row 2 selected |
| `inbox-1440-mentions.html` | Daniel's mention of 2 Dec, 16:20 |
| `inbox-1440-applied.html` | 4 rows with "Applied by AI" and "Undo" |
| `inbox-1440-declined.html` | "Declined 1" open, as if Maya declined item 5 |
| `inbox-1440-drafts.html` | 1 Dec, 10:48, the "Name 4 speakers" row |
| `inbox-1440-scope.html` | 19 Oct, the scope row with 8 lines |
| `inbox-1440-empty.html` | Hana, "Nothing needs your decision." |
| `inbox-1440-empty-applied.html` | Priya, "Nothing needs your decision. The AI added 1 task for you." with "See it" |
| `inbox-1440-loading.html` | 3 skeleton rows |
| `inbox-1440-error.html` | "The inbox did not load. Try again." |
| `inbox-1440-guest.html` | Lukas, 1 row, tabs "To decide 1" and "Mentions" |
| `inbox-390-default.html` | 1 column, buttons on rows, proof as a sheet |

At 1440 the list is 740 px beside the 440 px panel. At 1024 the panel is open too, so the sidebar is the 64 px rail, the list is 560 px and the panel is 400 px (D8, D31). The row has no columns to hide, because it is a sentence over a chip.

## 7. Edge cases

- With 1 row the group line stays, so the source is never hidden.
- With 500 rows the groups fold per meeting and load 50 rows at a time.
- A title over 80 characters wraps to 2 lines and never cuts the owner or the date.
- Text 40% longer wraps the tab labels to a second line at 390, and "Applied by AI" is never cut.
- When the proposed owner already accepted, the row is gone for everyone else.

## 8. Data shown

The 7 items are in `FACTS.md`. Who decides each proposal, the 2 days and the date lines are in `FACTS-A.md` sections 2, 3 and 5. The counts per person, the mention, the 0 declined items and "Tell Lukas" at 10:50 are in `FACTS-C.md` sections 3 and 4. The scope sample is in `FACTS-A.md` section 8.

## 9. Rival row

Orbit's file is `ipad-07-activity.png`. I opened it. A row reads "Jon Ruiz · A task was assigned to you." and has no task name and no accept, edit or decline. Paca has no inbox. Its nearest file is `paca-live/task-table-1024.png`, which I opened. The change "Move M3 Booking flow from 20…" sits as a task in a "Refinement" group, with no quote and no accept. Paca's file `activity-diff-dialog.png` shows a diff of removed and added lines, and its revert sits on the open task (D20).

CircleAI is better for 3 reasons. Rows name the task, the owner and the date, and Orbit's rows name the sender only. Rows show the quote and the panel plays the clip (rule 5). A meeting costs 4 clicks, 3 by Maya and 1 by Lukas, where approving every item costs about 20 (product ruling 10).

Paca is better at one thing. Its diff shows the old and new text of any field, and its revert works on any person's change. This inbox edits title, owner and date only, and it undoes AI changes only.

## 10. Rejected alternatives

Proposals inside a notification bell were rejected, because a 416 px popover cannot hold the proof and D16 removed the bell. Buttons on every row at 1440 were rejected by D50, because 3 rows would carry 9 buttons beside the panel's 3. Approval for all 7 items was rejected by product ruling 10.

## 11. Backend needed

The base app stores tasks, milestone dates, comments, mentions and notifications. Orbit's notification list already feeds the "Mentions" tab.

The CircleAI service stores proposals with kind, target, quote line, state, who decided and when, the declined list with its 30-day end, and who was told. It needs `GET /inbox?tab=`, `POST /proposals/{id}/accept` with optional edits, `/decline`, `/restore`, `/undo`, `/tell`, and a count for the sidebar.
