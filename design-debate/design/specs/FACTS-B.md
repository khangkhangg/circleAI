# FACTS-B: sample facts added by section B

Round 2, 2026-12-03. These add to `design/FACTS.md`, `FACTS-A.md` and `FACTS-C.md` and change nothing in them. "Derived" rows are arithmetic on `FACTS.md`. "New" rows are invented sample data. The boards show Thursday 2026-12-03 at 09:00 (D1), for Maya Okafor unless a board names another person. Changes from round 1 are in `design/LOG.md`.

Quote times come from `FACTS.md` and `FACTS-C.md` only (D24, D30). Section B uses 5 of them: item 1 at 10:14, item 7 at 10:27, decision 2 at 10:10, decision 3 at 10:15 and decision 1 at 10:35.

## 1. Counts (derived)

| Fact | Value | How |
| --- | --- | --- |
| Open tasks in the project | 35 | 9 in progress, 23 to do, 3 blocked |
| Open tasks per milestone | M3 8, M4 18, M5 9 | 22 minus 14, then 18 and 9 |
| Milestones done | 2 of 5 | M1, M2 |
| Days from today to launch | 71 | 2026-12-03 to 2027-02-12 |
| Days from today to the M3 date | 15 | same as `FACTS-A.md` |
| Project length | 117 days | 2026-10-19 to 2027-02-12, both days counted |
| Scope items | 6 in, 3 out, 2 changed | `FACTS.md` |
| Project state | At risk | D33. M3 has 2 overdue tasks and 1 blocked task, and item 7 is open |

The boards keep 76 tasks and 3 open proposals (D26). Accepted proposals join their milestone later in the day, and those counts are in `FACTS-A.md` section 6.

## 2. Open tasks per milestone and state (`FACTS.md`, D10)

| Milestone | State word | In progress | Blocked | To do | Open |
| --- | --- | --- | --- | --- | --- |
| M3 Booking flow | In progress | 5 | 1 | 2 | 8 |
| M4 Records and messaging | Started | 4 | 2 | 12 | 18 |
| M5 Launch | Not started | 0 | 0 | 9 | 9 |
| Sum | | 9 | 3 | 23 | 35 |

## 3. The 8 open tasks in M3 (new, except the 4 from the meeting)

| Task | Owner | Due | State | Added by |
| --- | --- | --- | --- | --- |
| Booking confirmation email | Tomás Silva | 2026-11-30 | In progress, overdue 3 days | Tomás |
| Error states for slot picker | Daniel Reyes | 2026-12-01 | To do, overdue 2 days | Maya |
| Send revised booking screens to Lukas | Daniel Reyes | 2026-12-03 | In progress, due today | AI, item 2 |
| Fix the timezone bug in slot picker | Priya Nair | 2026-12-04 | In progress | AI, item 1 |
| Write SMS reminder copy | Maya Okafor | 2026-12-08 | To do | AI, item 3 |
| Set up staging data for clinic staff test | Tomás Silva | 2026-12-09 | In progress | AI, item 4 |
| Build reschedule and cancel screens | Priya Nair | 2026-12-11 | In progress | Priya |
| Connect clinic calendar API | Tomás Silva | 2026-12-15 | Blocked | Tomás |

These 2 overdue tasks are the 2 in `FACTS.md`. The blocked task has the reason "Waiting for API keys from Meridian Clinic", set by Tomás on 2026-11-26.

The other 2 blocked tasks are in M4. They are "Patient records API contract" (Priya, due 2026-12-21, "Waiting for the clinic's records vendor") and "Message retention rules" (Maya, due 2026-12-23, "Waiting for the clinic's legal answer").

## 4. Named tasks in M4 and M5 (new, inside the 76)

| Task | Owner | Milestone | Due | State | Added by |
| --- | --- | --- | --- | --- | --- |
| Plan the M4 kickoff | Maya Okafor | M4 | 2026-12-14 | To do | AI, from the 1:1 of Mon 30 Nov (`FACTS-A.md` section 7) |
| Draft the records view test cases | Priya Nair | M4 | 2026-12-16 | To do | AI, from the same 1:1 |
| Records list view | Priya Nair | M4 | 2027-01-08 | In progress | Priya |
| Message thread view | Priya Nair | M4 | 2027-01-15 | To do | Maya |
| Launch checklist review | Maya Okafor | M5 | 2027-02-01 | To do | Maya |
| Client sign-off meeting | Maya Okafor | M5 | 2027-02-08 | To do | Maya |

Tomás, Daniel and Hana see "From a private 1:1" on the 2 tasks from the 1:1, with no quote (D12).

## 5. Per-person counts (new)

| Person | Open tasks | Which |
| --- | --- | --- |
| Maya, in Meridian | 5 | Write SMS reminder copy, Message retention rules, Plan the M4 kickoff, Launch checklist review, Client sign-off meeting |
| Maya, in all projects | 8 | 5 in Meridian, 3 in Lumen brand refresh |
| Priya, in Meridian | 6 | Fix the timezone bug in slot picker, Build reschedule and cancel screens, Draft the records view test cases, Patient records API contract, Records list view, Message thread view |
| Priya, in all projects | 7 | 6 in Meridian, and "Review 2 engineer applications" in Hiring, due 2026-12-09 |
| Lukas | 0 | Item 6 is still a proposal at 09:00 |

Maya's Inbox shows 3 to decide (`FACTS-C.md`). Priya's shows 0, so she lands on "My tasks".

Priya opened "Fix the timezone bug in slot picker" on Tue 1 Dec at 10:55. She has not opened "Draft the records view test cases", so it carries "New" on her board. Priya has 0 overdue tasks.

## 6. Since the last meeting (new)

The last meeting is Meridian weekly sync, which ended on Tue 1 Dec at 10:42.

| Change | Count | Detail |
| --- | --- | --- |
| Tasks done | 2 | "Slot picker loading state" (Priya, Wed 2 Dec, 11:05) and "Booking form validation" (Daniel, Wed 2 Dec, 15:40). Both are inside the 14 done in M3 |
| Tasks added by AI | 4 | Items 1 to 4, applied at 10:49 |
| Decisions | 3 | `FACTS.md` |
| Scope changes | 1 | Insurance card upload moved to phase 2 |
| Proposals waiting | 3 | Items 5 to 7 |
| Tasks that became overdue | 1 | Error states for slot picker, due Tue 1 Dec |
| Comments | 1 | Maya on "Fix the timezone bug in slot picker", Wed 2 Dec, 16:20: "Can you check the daylight saving case too?" |
| Docs edited | 1 | "Booking flow test plan", Tomás, Wed 2 Dec, 14:10 |

## 7. Timeline bars (derived rule, new)

Each milestone bar starts the day after the milestone before it is due.

| Milestone | Bar starts | Bar ends |
| --- | --- | --- |
| M1 Discovery | 2026-10-19 | 2026-11-06 |
| M2 Design system | 2026-11-07 | 2026-11-27 |
| M3 Booking flow | 2026-11-28 | 2026-12-18 (proposed 2026-12-22) |
| M4 Records and messaging | 2026-12-19 | 2027-01-22 |
| M5 Launch | 2027-01-23 | 2027-02-12 |

## 8. Notes (new)

Of the 4 one-to-ones, 3 include Maya (with Daniel, Priya and Tomás) and 1 is between Priya and Tomás.

Of the 6 voice memos, 4 are shared to the project and 2 are still private to their author (D38). The 2 private ones are Maya's "Reminder wording ideas" and 1 by Tomás.

| Reader | Meetings | Interviews | 1:1s | Voice memos | Docs | All |
| --- | --- | --- | --- | --- | --- | --- |
| Maya | 12 | 3 | 3 | 5 | 9 | 32 |
| Priya | 12 | 3 | 2 | 4 | 9 | 30 |
| Lukas (guest) | No notes list (D11) | | | | | |

The first 6 rows of Maya's list, newest first by the day each note was made:

| Type | Title | When | People | Result |
| --- | --- | --- | --- | --- |
| Voice memo | Reminder wording ideas | Wed 2 Dec, 2 min | Maya, private | No tasks |
| Meeting | Meridian weekly sync | Tue 1 Dec, 42 min | 5 people | 3 decisions, 7 tasks, 3 to decide |
| 1:1 | Maya and Priya | Mon 30 Nov, 28 min | 2 people, private | 2 tasks |
| Interview | Front desk staff, interview 3 | Fri 27 Nov, 35 min | Daniel, 1 outside speaker | No tasks |
| Meeting | Meridian weekly sync | Tue 24 Nov, 38 min | 5 people | 2 decisions, 5 tasks |
| Doc | Booking flow test plan | Made Mon 23 Nov, edited Wed 2 Dec by Tomás | | |

For Priya the sync row reads "3 decisions, 7 tasks, 1 for you". Her 1 is item 1, which was applied.

The 9 docs are Project brief, Scope and changes, Glossary, Booking flow spec, Booking flow test plan, Design principles, Clinic staff roles, SMS reminder rules and Launch checklist. In the page tree, "Scope and changes" and "Glossary" sit under "Project brief", and "Booking flow test plan" sits under "Booking flow spec".

Two state boards add 1 row each, which is in no count. The processing board shows "Clinic staff test planning", uploaded Thu 3 Dec at 09:12. The waiting-names board shows the weekly sync as it was on Tue 1 Dec at 10:48, with "7 drafts, 4 voices to name".

The last recording of similar length on the studio server took 6 minutes (`FACTS.md`), so the processing board reads "Writing the transcript. The last 42-minute recording took 6 minutes here."

## 9. What Lukas sees (D11, D29, D37, new)

Lukas spoke in 4 of the 12 meetings: Meridian kickoff (Mon 19 Oct) and the weekly syncs of Tue 17 Nov, Tue 24 Nov and Tue 1 Dec.

| Screen | What he sees at 09:00 |
| --- | --- |
| Project home | 41 of 76 done (54%), launch 12 Feb 2027, 5 milestones with counts, scope 6 in and 3 out and 2 changed, "Waiting on you" with item 6, and the 3 newest decisions from his meetings |
| Tasks | Item 6 as a row to accept, then the 4 open tasks from his meetings, which are items 1 to 4 from Tue 1 Dec. The tasks from his 3 earlier meetings are all done and sit under "Done" |
| Proposed items from his meetings | Items 5 and 7, with the "Proposed" badge and no buttons |
| Not shown | Notes, Activity, transcripts, full recordings, the "Slipping" section, 1:1 items, tasks from meetings he did not speak in |

The 2 overdue tasks and the 3 blocked tasks were made by hand, so he sees none of them, and his project home does not count overdue or blocked work.

## 10. Activity sample for Maya (new, newest first)

| When | Line |
| --- | --- |
| Wed 2 Dec, 16:20 | Maya Okafor commented on "Fix the timezone bug in slot picker" |
| Wed 2 Dec, 15:40 | Daniel Reyes marked "Booking form validation" done |
| Wed 2 Dec, 14:10 | Tomás Silva edited the doc "Booking flow test plan" |
| Wed 2 Dec, 11:05 | Priya Nair marked "Slot picker loading state" done |
| Wed 2 Dec, 00:00 | "Error states for slot picker" became overdue |
| Tue 1 Dec, 10:50 | Maya Okafor told Lukas Brandt about 1 item |
| Tue 1 Dec, 10:49 | AI proposed 3 changes from Meridian weekly sync. 3 wait |
| Tue 1 Dec, 10:49 | AI added 4 tasks from Meridian weekly sync |
| Tue 1 Dec, 10:49 | 3 decisions from Meridian weekly sync |
| Tue 1 Dec, 10:49 | Scope changed: insurance card upload moved to phase 2 |
| Tue 1 Dec, 10:49 | Maya Okafor confirmed 4 names |
| Tue 1 Dec, 10:00 | Maya Okafor recorded Meridian weekly sync, 42 min |
| Mon 30 Nov, 15:30 | AI added 2 tasks from the 1:1 "Maya and Priya" |

The marker "Since the last meeting" sits under the 10:49 lines and above the 10:00 line. Tomás sees the last line as "AI added 2 tasks from a private 1:1". Maya's private voice memo is in nobody's feed but hers.

## Sample decision follow-through

For the Decisions boards (D237). The 5 decisions are the 3 of Tue 1 Dec and the 2 of Tue 24 Nov. The links below are new sample data.

| Decision | Said by | What followed | State |
|---|---|---|---|
| Insurance card upload moves to phase 2 | Lukas, 1 Dec 10:35 | Scope change, accepted by Maya 1 Dec 10:50 | Done |
| Staff test runs on staging, not production | Tomás, 1 Dec 10:15 | "Set up staging data for clinic staff test" | In progress 0 of 1 |
| SMS reminders go out 24 hours before the appointment | Maya, 1 Dec 10:10 | Nothing | Not started |
| Slots show in the clinic's timezone | Lukas, 24 Nov 10:22 | "Fix the timezone bug in slot picker" | In progress 0 of 1 |
| SMS reminders are added to scope | Maya, 24 Nov 10:12 (new) | Scope change, accepted by Maya 24 Nov (new), and "Write SMS reminder copy" | In progress 1 of 2 |

The quote for the last row is new: "Let's add SMS reminders to this phase."

With the AI off (`Decisions-project-ai-off-1440`), people add the decisions by hand with these typed reasons (all new). Maya added the 3 of 1 Dec and Daniel the 2 of 24 Nov.

- Insurance card: "The clinic wants booking to ship first."
- Staging: "Production must stay free of test bookings."
- Reminder timing: "One day gives patients time to reschedule."
- Timezone: "Patients book a visit at the clinic, so its clock counts."
- SMS scope: "The clinic asked for fewer missed visits."
