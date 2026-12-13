# FACTS: the sample dataset

Every board takes names, dates and numbers from here. New facts go in `FACTS-<area>.md` and must not contradict this file. These people and records are invented sample data. Today in the sample is Thursday 2026-12-03.

## Workspace

- Name: Harbor & Finch, a 9-person product studio that builds software for clients with sensitive data.
- Runs CircleAI on its own server with local models (the settings page shows "Local models, no data leaves this server").
- 4 projects: Meridian patient portal (active, the one shown), Lumen brand refresh, Hiring, Q1 planning.

## People

| Name | Role in the studio | Role in CircleAI | Initials |
| --- | --- | --- | --- |
| Maya Okafor | Project lead | Member, lead of Meridian | MO |
| Daniel Reyes | Product designer | Member | DR |
| Priya Nair | Engineer | Member | PN |
| Tomás Silva | Engineer | Member | TS |
| Hana Kimura | Operations and founder | Workspace owner and admin | HK |
| Lukas Brandt | Client contact at Meridian Clinic | Guest on Meridian only | LB |

The other 4 members (Aiko Mori, Ben Adeyemi, Clara Novak, Emeka Obi) appear only in member lists.

## Project: Meridian patient portal

- Client: Meridian Clinic. Start 2026-10-19. Launch target 2027-02-12.
- 76 tasks: 41 done, 9 in progress, 23 to do, 3 blocked. Progress is 54% (41 of 76).
- 2 tasks are overdue.

| Milestone | Due | Tasks done | State |
| --- | --- | --- | --- |
| M1 Discovery | 2026-11-06 | 11 of 11 | Done |
| M2 Design system | 2026-11-27 | 16 of 16 | Done |
| M3 Booking flow | 2026-12-18 | 14 of 22 | In progress (5 in progress, 1 blocked, 2 to do) |
| M4 Records and messaging | 2027-01-22 | 0 of 18 | Started (4 in progress, 2 blocked, 12 to do) |
| M5 Launch | 2027-02-12 | 0 of 9 | Not started |

### Scope

- In scope (6): booking, reschedule and cancel, patient records view, secure messaging, SMS reminders, staff admin.
- Out of scope (3): billing, telehealth video, insurance card upload.
- Changed (2): SMS reminders added on 2026-11-24, insurance card upload moved to phase 2 on 2026-12-01. Both came from meetings and link to the quote.

### Notes in the project (34)

12 meetings, 3 interviews, 4 one-to-ones (private to the 2 people), 6 voice memos, 9 docs.

## The meeting every board uses

- Title: Meridian weekly sync. Tuesday 2026-12-01, 10:00 to 10:42 (42 minutes).
- 5 speakers: Maya, Daniel, Priya, Tomás, Lukas. Recorded in the browser with tab audio. Processed in 6 minutes.
- AI output: 1 summary, 3 decisions, 7 tasks.
- 4 tasks were applied automatically, because each speaker took the task for themselves.
- 3 items wait as proposals: 2 tasks that land on another person, and 1 deadline change.

| # | Task or change | Said by | Owner | Due | State |
| --- | --- | --- | --- | --- | --- |
| 1 | Fix the timezone bug in slot picker | Priya | Priya | 2026-12-04 | Applied |
| 2 | Send revised booking screens to Lukas | Daniel | Daniel | 2026-12-03 | Applied |
| 3 | Write SMS reminder copy | Maya | Maya | 2026-12-08 | Applied |
| 4 | Set up staging data for clinic staff test | Tomás | Tomás | 2026-12-09 | Applied |
| 5 | Review accessibility of the booking form | Maya | Daniel | 2026-12-10 | Proposed |
| 6 | Confirm the list of clinic test users | Maya | Lukas | 2026-12-07 | Proposed |
| 7 | Move M3 Booking flow from 2026-12-18 to 2026-12-22 | Lukas | (milestone) | 2026-12-22 | Proposed |

Times of the quotes (the one source, ruling D30): item 1 at 10:14, item 5 at 10:19, item 6 at 10:31, item 7 at 10:27, decision 1 at 10:35. `specs\FACTS-C.md` gives the other times.

Quote behind item 7, at 10:27: "Our staff can't test before the twenty-first, so the eighteenth won't work for us." (Lukas)

The clinic staff test is on Monday 2026-12-21, so the proposal moves M3 to Tuesday 2026-12-22. M5 has 9 tasks to do.

Decisions: (1) insurance card upload moves to phase 2, (2) SMS reminders go out 24 hours before the appointment, (3) the clinic staff test runs on staging, not production.

## Rules for invented values

- Prices and plan names are written as [PRICE] and [PLAN] until the owner sets them.
- No real company, person, phone number or email address. Email addresses use `@harborfinch.example`.
