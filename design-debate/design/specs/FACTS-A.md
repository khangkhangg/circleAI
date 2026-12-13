# FACTS-A: sample facts added by section A

Round 2, 2026-12-03. These add to `design/FACTS.md` and contradict nothing in it, in `FACTS-B.md` or in `FACTS-C.md`. "Derived" rows are arithmetic on `FACTS.md`. "New" rows are invented sample data. Each change from round 1 is logged in `design/LOG.md`.

## 1. Days of the week (derived from Thursday 2026-12-03)

| Date | Day | What |
| --- | --- | --- |
| 2026-10-12 | Monday | Hana installs CircleAI (new) |
| 2026-10-19 | Monday | Meridian project start and kickoff meeting |
| 2026-10-20 | Tuesday | Maya shares Meridian with Lukas (new) |
| 2026-11-24 | Tuesday | Earlier weekly sync, SMS reminders added to scope |
| 2026-11-30 | Monday | Maya's planning day, and her 1:1 with Priya |
| 2026-12-01 | Tuesday | Meridian weekly sync, the meeting every board uses |
| 2026-12-03 | Thursday | Today |
| 2026-12-04 | Friday | Task 1 due, Maya's status day |
| 2026-12-07 | Monday | Task 6 due |
| 2026-12-08 | Tuesday | Task 3 due |
| 2026-12-09 | Wednesday | Task 4 due |
| 2026-12-10 | Thursday | Task 5 due |
| 2026-12-18 | Friday | M3 Booking flow due now |
| 2026-12-21 | Monday | Clinic staff test (`FACTS.md`) |
| 2026-12-22 | Tuesday | M3 Booking flow proposed date |
| 2027-01-22 | Friday | M4 due |
| 2027-02-12 | Friday | Launch target |

## 2. Clock times (new, except where a file is named)

Boards show Thursday 2026-12-03 at 09:00 unless a board names a later state (D1).

| When | What |
| --- | --- |
| Mon 30 Nov, 15:00 to 15:28 | 1:1 of Maya and Priya. 28 minutes is from `FACTS-B.md` |
| Tue 1 Dec, 10:00 | Maya starts recording the sync. Daniel, Priya and Tomás get the notice "Maya is recording Meridian weekly sync" |
| Tue 1 Dec, 10:42 | Maya stops. Her next call is at 11:00 |
| Tue 1 Dec, 10:48 | Processing ends. 7 items show as "Draft, waiting for names" |
| Tue 1 Dec, 10:49 | Maya names 4 voices and confirms (`FACTS-C.md`). 4 tasks are applied. Daniel, Priya and Tomás get 1 email each |
| Tue 1 Dec, 10:50 | Maya clicks "Tell Lukas". Lukas gets 1 email with a sign-in link |
| Thu 3 Dec, 09:00 | The moment the boards show. 3 proposals are 2 days old |
| Thu 3 Dec, 09:10 | Lukas visits on his iPad and accepts task 6 |
| Thu 3 Dec, 14:00 | Maya opens the inbox. 2 proposals are left, items 5 and 7. She accepts both |
| Fri 4 Dec | Priya marks task 1 done |

## 3. The meeting, extra detail

| Fact | Value | Kind |
| --- | --- | --- |
| Series | Meridian weekly sync, every Tuesday at 10:00 | new |
| Who recorded | Maya, laptop, Chrome, call in another tab, headphones on | new. Headphones keep the other 4 voices out of her microphone (D2) |
| Voices Maya named | 4 (Daniel, Priya, Tomás, Lukas). Her own came from her microphone channel | new |
| If the same meeting were in a room | 5 voices to name, because 1 microphone hears everyone | derived from D2 |
| Processing time | 6 minutes on the studio server (`FACTS.md`). Shown on the data check as "A 1-hour meeting takes about 9 minutes on this server" | derived, 60 times 6 over 42 |
| Slow sample, for the slow state of `MeetingNote` | 58 minutes for the same 42 minutes, on a server with no GPU | new. No source gives a real speed (R03 line 276) |
| Open tasks in M3 | 8 (22 minus 14) | derived |
| Days from today to M3 due date | 15 now, 19 if the move is accepted | derived |
| Why the AI proposes 22 Dec | Lukas named the 21st. 22 Dec is the next day. The row says "Lukas named Mon 21 Dec. The AI proposes the next day." | D10 |
| Why task 5 is due 10 Dec | Maya said "next Thursday" on a Tuesday. The row says "next Thursday: Thu 10 Dec" with "Edit" | new |
| What Lukas sees from this meeting | 10 items: 7 tasks and 3 decisions, each with its quote. No transcript | D11 |

## 4. Quotes

Section C owns quote times (D9). `FACTS-C.md` holds the quote, speaker and time of all 7 items and 3 decisions. Section A states only 2 times: item 1 at 10:06 (D9) and item 7 at 10:27 (`FACTS.md`). The words of items 1, 5 and 6 are unchanged from round 1 and are in `FACTS-C.md`.

## 5. Who decides each proposal (D3)

| # | Proposal | Waits for | Can also decide | In the sample |
| --- | --- | --- | --- | --- |
| 5 | Review accessibility of the booking form, for Daniel | Daniel | Maya, as project lead | Maya accepts on Thu 3 Dec at 14:00. Daniel is told and can undo |
| 6 | Confirm the list of clinic test users, for Lukas | Lukas | Maya, as project lead | Lukas accepts on Thu 3 Dec at 09:10 |
| 7 | Move M3 Booking flow to 2026-12-22 | Maya | Nobody else | Maya accepts on Thu 3 Dec at 14:00 |

## 6. Counts that change after 09:00

| Moment | M3 | Project | Proposals open |
| --- | --- | --- | --- |
| Thu 3 Dec, 09:00, the boards | 14 of 22 | 41 of 76, 54% | 3 |
| Thu 3 Dec, 09:10, after Lukas | 14 of 22 | 41 of 76, 54% | 2 |
| Thu 3 Dec, 09:10, after Lukas | 14 of 23 | 41 of 77, 53% | 2 |
| Thu 3 Dec, 14:00, after Maya | 14 of 24, due 22 Dec | 41 of 78, 53% | 0 |
| Fri 4 Dec, after Priya | 15 of 24 | 42 of 78, 54% | 0 |

- Tasks 1 to 4 are in M3 and inside the 76 (`FACTS-B.md` section 3).
- Tasks 5 and 6 are proposals at 09:00, so they are not in the 76. A proposal is not a task.
- Both are booking work, so each joins M3 when it is accepted. Each acceptance adds 1 to M3 and 1 to the project.
- Percent is done over total, rounded to a whole number.

Section B owns task counts. These 3 later rows are section A's arithmetic for the journeys and are question 4 for the lead in `_cross-A.md`.

## 7. The 1:1 sample (D12, new)

| Fact | Value |
| --- | --- |
| Note | "Maya and Priya", 1:1, Mon 30 Nov, 15:00 to 15:28 (`FACTS-B.md` section 7) |
| Recorded by | Maya, laptop microphone, in a room. 2 voices on 1 microphone |
| Visible to | Maya and Priya only. Hana sees 0 one-to-ones |
| Tasks | 2, each taken by its speaker, both applied. Both are to-do tasks in M4 and inside the 76 |
| Task for Priya | "Draft the records view test cases", due 2026-12-16 |
| Task for Maya | "Plan the M4 kickoff", due 2026-12-14 |
| What Tomás sees on Priya's task | The task, and "From a private 1:1" where the quote would be |

## 8. Scope and milestones at the start (D19, new)

| Fact | Value |
| --- | --- |
| Milestones | Maya typed 5 names and 5 dates on Mon 2026-10-19 |
| Kickoff meeting | "Meridian kickoff", Mon 2026-10-19. It is one of the 12 meetings |
| Scope lines the AI proposed from the kickoff | 8. 6 in scope and 2 out of scope |
| The 6 in scope then | booking, reschedule and cancel, patient records view, secure messaging, staff admin, insurance card upload |
| The 2 out of scope then | billing, telehealth video |
| What Maya did | Accepted all 8 in 1 click |
| Changes since | SMS reminders added on 2026-11-24. Insurance card upload moved out on 2026-12-01. That gives today's 6 in and 3 out |

## 9. People and server, extra detail (new)

| Fact | Value |
| --- | --- |
| Members who joined from Hana's invites | 8 of 8, so 9 members with Hana |
| Can the studio server send email | Yes |
| Audio deletion timer | 30 days (`FACTS-C.md`) |
| Lukas's email | `lukas@meridianclinic.example` |
| Member emails | first name at `harborfinch.example` |
| Lukas's sign-in | A link by email on each visit. No password (D17) |

## 10. Click counts, stated once (D4)

A count starts on the screen where the person already is. Opening another screen is a click. Other files cite this table.

| Flow | Clicks |
| --- | --- |
| Record a meeting in a series | 4 |
| Name 4 voices in a series of 5 people or fewer | 4, at 1 tap per voice |
| Name 4 voices in a first meeting | 8, at 2 taps per voice |
| Review, series meeting | 6 (open the note, 4 names, confirm) |
| Review, first meeting | 10 |
| Review, room or iPad, 5 voices on 1 microphone | 7 |
| Inbox, 3 proposals | 4 (3 by Maya and 1 by Lukas in the sample) |
| One series meeting end to end | 14 |
| Undo | 1 on a screen that shows the item, 2 from elsewhere |
| Self-host first run | 2 |
| Hosted sign-up | 3 |
| Invite 8 members | 2 |
| Share a project with a guest | 2 |
| Guest, from email to an accepted task | 2 |
| Record a 1:1 | 7 |
| Milestones and scope for a new project | 5 for 5 milestones, then 2 for the scope |
