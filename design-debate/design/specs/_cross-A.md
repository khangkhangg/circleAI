# Cross-section patterns from section A

Section A, round 2, 2026-12-03. These patterns appear in more than one flow or journey. D numbers are in `design/RULINGS.md`. Sample facts and every click count are in `FACTS-A.md`.

## 1. One decision per role on the first screenful (RULES 20)

| Role | First screen | The decision | What must be above the fold |
| --- | --- | --- | --- |
| Project lead | `ProjectHome` | Is the project on track | Milestones with counts, slipping dates, the proposal that waits |
| Member | "My tasks" in `Tasks` | Is this mine | New tasks from meetings on top, each with "Applied by AI", its reason and "Undo" |
| Owner or admin | `Onboarding`, later `PrivacySettings` | Where does our data go | Where audio, transcripts and model calls go |
| Guest | `ProjectHome`, guest view | What do they need from me | "Waiting on you", then scope and milestones |

A member's inbox is empty on most days, so it is not their first screen.

## 2. States of an AI item

These 6 states are used on every screen. The words match `_cross-C.md` and `COMPONENTS.md`.

| State | Meaning | Who can change it |
| --- | --- | --- |
| Draft, waiting for names | The AI found it. No voice is named yet. It is not a task and is in no count (D15) | Any member who spoke, with "This is me". The recorder or the lead, with "Confirm names" |
| Applied by AI | The AI made the change, because the speaker spoke about their own item | Its owner or the lead, with "Undo", until a person edits or finishes the task (D18) |
| Proposed | The change waits for a person | The person it lands on, or the lead (D3) |
| Accepted | A person said yes | The person who accepted, or the task's owner, with "Undo" |
| Declined | A person said no | The same person, with "Restore" from the "Declined" list, for 30 days (D18) |
| Undone | A person reversed an applied or accepted change | The same person, with "Restore" |

Each state shows as an icon and a word. Colour alone never carries it (RULES 17).

Button words are "Accept task", "Accept change", "Edit", "Decline", "Undo" and "Restore", for every role. A guest's button is also "Accept task".

## 3. The proof line (RULES 5, ruling 9)

Every AI task, decision and date change shows the same 3 things in the same order: the quote, the speaker, the time. Sample: "Our staff can't test before the twenty-first, so the eighteenth won't work for us." Lukas, 10:27.

- Clicking the quote opens the transcript at that line in the side panel, without sound.
- "Play 10 seconds" is a separate button. A person in a meeting can read proof without sound.
- An applied item adds one reason line: "You said this about your own work."
- When the AI resolved a date, the line shows the words and the date: "next Thursday: Thu 10 Dec", with "Edit".
- A task made by hand shows "Added by Maya" in the same place.

What the proof line shows when the reader may not see the source:

| Reader | Shows |
| --- | --- |
| A project member, on an item from a 1:1 they were not in | "From a private 1:1". No quote, no clip (D12) |
| A guest, on an item from a meeting they spoke in | Quote, speaker, time and the 10-second clip. No transcript (D11) |
| A guest, on an item a member shared with "Share with guest" | The same |
| Anyone, after the admin chose "Delete clips too" | The quote text and "Audio deleted on [date]" (D18) |

By default the deletion timer removes full audio and keeps the 10-second clips (D18).

## 4. The one role table

Sections B and C should point here and keep no second table.

| Action | Owner or admin | Project lead | Member | Guest |
| --- | --- | --- | --- | --- |
| Invite members | Yes | No | No | No |
| Appoint or replace a project lead | Yes | No | No | No |
| Share one project with a guest | Yes | Yes | No | No |
| Share one item with a guest | Yes | Yes | Yes, if they can read it | No |
| Record or upload into a project | Yes | Yes | Yes | No |
| Tap "This is me" on their own voice | Yes | Yes | Yes | No |
| Confirm the other names | If they recorded | Yes | If they recorded | No |
| Accept a task proposed for them | Yes | Yes | Yes | Yes |
| Accept a task proposed for someone else | No | Yes. The person is told and can undo (D3) | No | No |
| Accept a milestone or project date change | No | Yes | No | No |
| Undo an AI change | Own items | All in the project | Own items | Own items |
| Read a transcript, play a full recording | If project member | Yes | Yes | Never (D11) |
| Read a 1:1 note, and the quote of a task from it | Only its 2 people | Only its 2 people | Only its 2 people | Never (D12) |
| Delete a recording | Yes | Yes | No. A named speaker can ask, and the lead or owner decides | No |
| Read "Where your data goes" | Yes | Yes | Yes | Yes |
| Change where data goes, read the audit log, export | Yes | No | No | No |

An owner who is not the lead does not decide proposals. If the lead is away, the owner appoints another lead.

## 5. What a guest sees (D11, RULES 19)

- One project. No other project name appears anywhere, including search and error pages.
- The project home: status, milestones, scope, decisions that are shared, and "Waiting on you".
- Tasks that land on the guest.
- Items from meetings where the guest was a named speaker, with their quotes.
- One item at a time from an internal meeting, when a member uses "Share with guest".
- Never transcripts, full recordings, 1:1 notes, or items from meetings they did not speak in.
- No "Record" entry.

Before "Confirm names", the note states the result: "Lukas spoke in this meeting, so he will see its 10 items." A wrongly named voice would otherwise show a guest a meeting they were not in.

A guest signs in by a link in an email and sets no password (D17). A server with no mail gives the guest a password instead.

## 6. Entry points in the shell

| Entry | Where | Used by flows |
| --- | --- | --- |
| "Record" | Sidebar, every page, members only (D6) | 4, 5, 13 |
| Recording bar, 56 px (D7) | Every page while recording. The tab title also says "Recording" and the time | 4 |
| "Inbox" with a count | Sidebar. First tab is what to decide and what the AI applied. Second tab is mentions and comments (D16) | 6, 7, 9, 12 |
| "My tasks" | Sidebar | 8 |
| "Invite people" | Foot of the sidebar, owner and admin only | 3 |
| "Share" | Header of `ProjectHome`, lead, owner and admin | 11 |

The shell has no bell (D16). The inbox count is the number of items that need this person's decision. A dot marks applied items they have not seen. The dot is not a number.

The side panel is 440 px at 1440 and 400 px at 1024, and a click opens it. The inbox is the one exception: it opens with the first row selected and the panel showing (D8).

On a phone the bottom bar has 3 entries: Inbox, Record, My tasks (D22).

## 7. Who is told, and how

| Event | Who is told | Channel |
| --- | --- | --- |
| A recording starts | Members of the meeting series | A notice in CircleAI: "Maya is recording Meridian weekly sync" (D13) |
| A recording starts, people outside CircleAI | Everyone in the call | A line the recorder pastes into the call chat. No bot (D13) |
| A note is ready with drafts | Every member who can read the note | Inbox dot |
| Names are confirmed and items exist | Each person with an item | 1 email per meeting per person, when the server can send mail. Otherwise the inbox, on their next visit |
| An item waits for a guest | The guest | 1 email with a sign-in link, sent by a member's click on "Tell Lukas" (D17) |
| The lead accepted a task for someone | That person | 1 notice, with "Undo" (D3) |
| Names are still not confirmed after 24 hours | The project lead | 1 reminder |

Version 1 has no phone app, so nothing can push to a phone (ruling 11). Nothing goes to a person outside the workspace without a member's click (R03 line 170). No source shows that these tools cause notification overload (R03 line 84), so "1 per meeting" is caution, not evidence.

## 8. Words on screen

| Use | Do not use |
| --- | --- |
| Who spoke | Diarization, speaker identification |
| Proposed | Suggestion, pending action |
| Applied by AI | Auto-applied, AI-created |
| Draft, waiting for names | Unassigned, pending speakers |
| Recording | Capture, session |
| Where your data goes | Data residency, data sovereignty |
| Guest | External collaborator, viewer |
| Milestone | Epic, cycle, sprint |

Dates follow the reader's locale (RULES 1). The boards show the British form as the sample, such as "Fri 18 Dec". Specs write "2026-12-18". Labels are sentence case.

Buttons never hold a project or workspace name. They read "Open project" and "Join workspace", and the name sits in the card title. A name such as "Meridian patient portal" would overflow a 390-wide card once text grows 40 percent.

## 9. Empty and first-run states

Flows 1 and 2 end on the empty `ProjectHome`. It asks for milestones, and its primary button is "Add milestone" (D19). "Record" is in the sidebar on every page. The page shows no sample data and no tour. On the hosted version it also carries the 3 data lines.

## 10. Counting clicks (D4)

A click is a click or tap inside CircleAI. Typing is not a click. The count starts on the screen where the person already is, and opening another screen is a click. Browser and system dialogs are counted apart. `FACTS-A.md` section 10 holds each count once, and other files cite it.

## 11. No single person blocks a meeting

| Step | Round 1 | Now |
| --- | --- | --- |
| Seeing that the note is ready | The recorder only | Every member who can read it |
| Naming a voice | The recorder only | Any member who spoke names their own. The recorder or lead confirms the rest |
| Deciding a task for an absent person | That person | That person or the lead (D3) |
| Deciding a date when the lead is away | Nobody | The owner appoints another lead |

## 12. Where the rivals are as good or better

| Point | Rival | Evidence |
| --- | --- | --- |
| Invite a team with no mail server, 3 clicks | Orbit | `web-members.webp`, R04 line 138, D20 |
| Revert any person's change in 1 click on the open task | Paca | R05 line 98, `activity-diff-dialog.png`, D20 |
| Enter a task nobody said aloud, by keyboard | Orbit | R04 line 142 |
| A guest role exists | Orbit | D20. Steps not walked |

Recording, the proposals inbox, proof on a task and a project page exist in neither rival (R04 section 7, R05 section 7).

## What section A needs from sections B and C

| Need | Section | Why |
| --- | --- | --- |
| A "Share" dialog and an "Invite people" dialog as components | B | Flows 3 and 11 |
| The guest view of `ProjectHome` as a state board | B | Lukas's journey |
| "22 Dec proposed" on a milestone row | B | Flow 9 |
| "Add milestone" as the primary button of the empty `ProjectHome`, and the 3 hosted data lines | B | Flow 12, flow 1 |
| "From a private 1:1" in the proof place of a task | B | Flow 13 |
| "My tasks" with new AI tasks on top and "Undo" | B | Flow 8 |
| The type choice, the "Visible to" line, the browser lines and the paste line in the record panel | C | Flows 4, 4b, 13 |
| "Draft, waiting for names", "This is me", "Change names", "Tell Lukas", the guest line before confirm | C | Flow 6 |
| The scope row with its lines in the inbox | C | Flow 12 |
| The speed test and the deletion default on the data check | C | Flow 2 |
| The check command for outbound connections | C | Hana's journey, stage 6 |

## Questions for the lead

1. D15 says nothing is applied until the names are confirmed. Does a member's "This is me" count as confirming their own voice, so that their own items are applied then? Section A assumed yes. If no, an absent recorder still blocks every task until the lead steps in.
2. The times of items 5 and 6 differ between files. `FACTS-C.md` has 10:19 and 10:31. `FACTS-B.md` says section C had 10:22 and 10:24, and `ProjectHome.md` uses 10:31 for decision 1. Section A now states no time for either item.
3. Flow 12 accepts 8 scope lines with 1 button, while section C's inbox has no "Accept all". Is the scope set an allowed exception?
4. When a proposal is accepted, does the new task join the milestone it concerns? `FACTS-A.md` section 6 assumes tasks 5 and 6 join M3, which gives 15 of 24 and 42 of 78 on Friday.
5. D13 sends the "is recording" notice to members of the series. A first meeting has no series. Section A relies on the pasted line alone there. Should the panel ask who is in the meeting?
6. A 1:1 recorded with the type "Meeting" shows its drafts to the project at once (D15). Section A added the question "Only 2 people spoke. Is this a 1:1?", which comes after the drafts are visible. Should drafts of a 2-voice note wait for that answer?
