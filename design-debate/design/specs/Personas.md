# Personas

Section A, round 2, 2026-12-03. Names, roles and dates come from `design/FACTS.md`, `FACTS-A.md`, `FACTS-B.md` and `FACTS-C.md`. Rulings D1 to D22 are in `design/RULINGS.md`.

Source tags: R03 is `research/03-product-and-features.md`, R04 is `research/04-orbit-ui.md`, R05 is `research/05-paca-ui.md`, C03 is `critique/03-product-and-features.md`. [S..] tags are the source IDs in R03 section 9. "Snippet" means the researcher saw a search summary only.

No persona here rests on an interview. Nobody has talked to a real buyer yet (PROPOSAL open question 1). Lines marked "assumption" have no source.

## How the 4 differ

| | Maya, project lead | Priya, maker | Hana, owner and admin | Lukas, client guest |
| --- | --- | --- | --- | --- |
| Role in CircleAI | Member, lead of Meridian | Member | Workspace owner and admin | Guest on Meridian only |
| Time in the app | Many visits a day | 2 or 3 short visits a day | Heavy for 1 day, then monthly | A few minutes a week |
| Device | Laptop for calls. iPad for room meetings and review | Laptop, phone for a quick check | Laptop | iPad or laptop |
| The one decision they come to make | Is the project on track, and what do I decide | What do I owe, and is it really mine | Is it set up, and where does our data go | What are you waiting on me for |
| First screen (RULES 20) | `ProjectHome` | "My tasks" in `Tasks` | `Onboarding`, then `PrivacySettings` | `ProjectHome`, guest view |

The one role table for all sections is in `_cross-A.md` section 4.

---

## Maya Okafor, the project lead

Maya leads the Meridian patient portal at Harbor & Finch. She runs 1 to 3 client projects and sits in 8 to 12 meetings a week (`design/PERSONAS.md`).

**Job she hires CircleAI for.** "Tell me where the project stands, and make sure what we promised in meetings gets done."

### Context

- She writes the tasks after each call today. In Orbit that is about 14 clicks by keyboard or 28 by mouse for 7 tasks, plus 7 typed titles, with no due date and no proof (R04 line 142).
- Neither rival gives her one project page. Orbit says a project is "a filter on the task list plus a settings area" (R04 section 6). Paca opens a project on the Gantt chart (R05 section 2).
- Her clients are under NDA, so a cloud bot in the call is a risk she has to explain. Universities ban such bots because they auto-join and email attendees (R03 line 78, [S51]).

### Devices, stated honestly

- Calls on Meet or Zoom: she records on the laptop in Chrome or Edge, with headphones. Tab audio works only in those 2 browsers (D14).
- Room meetings: she records on the iPad with its microphone. 5 people share 1 microphone, so she names all 5 voices, and the screen must stay on. Recording on a locked iPad is untested (ruling 19).
- Review: iPad or laptop.

### Goals

1. Know in one screen whether the launch date of 2027-02-12 is safe.
2. Leave each meeting with tasks that already have an owner, a date and proof.
3. Spend her decision time only on changes that land on other people or move a date (RULES 4).

### Fears

| Fear | Evidence |
| --- | --- |
| The AI puts a task on the wrong person | Speaker errors of 11 to 13% lead to wrong owners (R03 line 74, [S20]). One Zoom user saw a task given to someone absent ([S57], snippet). |
| The AI floods her with false tasks | "15 proposed, 4 real" (R03 line 75, [S59], snippet). Motion lists duplicates as a known issue ([S29]). |
| She cannot prove what was agreed | Teams users ask who verifies a summary, and reviewers rely on memory (R03 line 76, [S53]). This is the strongest user evidence in the file. |
| Approval becomes a second job | The critic counted about 20 clicks per meeting when every change needs approval (C03 item 14). |
| She is the only person who can release the tasks | D15. Before round 2 the design had this fault. |
| A client date slips and nobody saw it | Assumption. No source. |

### A day (Tuesday 2026-12-01)

- 09:40. Opens `ProjectHome` on the laptop.
- 10:00. Starts the Meridian weekly sync and clicks Record. The call is in another Chrome tab. She wears headphones.
- 10:42. Stops. Her next call is at 11:00.
- 10:48. Processing is done. 7 items show as "Draft, waiting for names" to the 4 members who spoke.
- 10:49. She names 4 voices and confirms. 4 tasks are applied. 3 items wait for a person.
- 10:50. Clicks "Tell Lukas". He gets 1 email.
- 16:30. Checks `Inbox` on the iPad between meetings.

On a day when she goes straight into another call, the drafts wait. Priya, Daniel and Tomás can each tap "This is me" in the meantime (D15).

### What makes her trust it

- Every AI item shows the quote, the speaker and the time (RULES 5).
- The AI never assigns work to another person without a yes (RULES 4).
- Numbers on `ProjectHome` match the task table (RULES 18).

### What makes her leave

- 2 wrong owners in one week. Assumption about the threshold. The cause is sourced ([S20]).
- More clicks than typing the tasks herself.
- A free suite that already does this. Lark is free for up to 20 users and assigns action items (C03 item 2, search result only).

---

## Priya Nair, the maker

Priya is an engineer on Meridian. She wants few meetings and no admin work (`design/PERSONAS.md`).

**Job she hires CircleAI for.** "Tell me what I owe and by when, with proof, without reading notes."

### Context

- She said "I'll fix the timezone bug in the slot picker by Friday" at 10:06 in the sync. That became task 1, owned by her, due 2026-12-04.
- She had a 1:1 with Maya on Monday 2026-11-30. It is private to the 2 of them (D12).
- She does not read summaries. Hacker News commenters doubt anyone reads transcripts and summaries (R03 line 77, [S54], opinion).
- She works in the keyboard. Orbit's task shortcuts are the model she expects, and Orbit is as fast as CircleAI for a task nobody said aloud (R04 section 1).

### Goals

1. See her own tasks in one list, new ones from meetings on top.
2. Check in 10 seconds that a task is hers, and fix or undo it in 1 click.
3. Mark it done and go back to work.

### Fears

| Fear | Evidence |
| --- | --- |
| A task lands on her that she never took | Wrong assignee reports (R03 line 74, [S20], [S57]). RULES 4 answers it. |
| The recording is used to judge her | 84% say they change what they say near a notetaker (R03 line 80, [S16], vendor survey with no sample size). R03 line 177 bans rating a person from a 1:1. The role table lets a named speaker ask for a recording to be deleted. |
| Her 1:1 with Maya leaks to the team | Asana shows the whole transcript to all project members when a meeting joins a project (R03 line 82, [S26]). D12 answers it. |
| She is recorded without knowing | Granola was sued over capture without notice ([S4]). D13 answers it with the notice "Maya is recording". |
| Notification noise | No evidence found either way (R03 line 84). Assumption. |

### A day (Tuesday 2026-12-01)

- 10:00. A notice in CircleAI says "Maya is recording Meridian weekly sync".
- 10:00 to 10:42. In the sync. Speaks for a few minutes.
- 10:55. Reads 1 email on her phone: 1 task was added for her from the sync. Version 1 has no phone app, so the email is the channel (ruling 11). The link opens "My tasks".
- 10:56. Opens the quote and reads her own sentence from 10:06.
- 11:00. Starts work on the laptop.
- Friday 2026-12-04. Marks it done.

### What makes her trust it

- The task quotes her own words and can play her own voice.
- One line says why the AI acted alone: "You said this about your own work."
- Undo is on the item until she edits or finishes the task (D18).

### What makes her leave

- 1 task she has to argue about with a colleague because the AI assigned it.
- A second list that repeats what "My tasks" already shows. Assumption.

---

## Hana Kimura, the owner and admin

Hana founded Harbor & Finch and runs operations. She buys the tool, sets it up and answers the client security questions (`design/PERSONAS.md`).

**Job she hires CircleAI for.** "Let me set it up in minutes, invite the team, and prove where our data goes."

The sample studio self-hosts (`FACTS.md`). Ruling 22 also opens a hosted version to anyone, so the table shows Hana both ways. Section A adds no fifth persona (RULES 8).

| | Hana on her own server (the sample) | Hana on the hosted version |
| --- | --- | --- |
| Starts with | An install command, then the setup page | The public sign-up page |
| First fear | A setting sends transcripts to a cloud model unnoticed (C03 item 16) | Her clients' audio sits on a server she does not run |
| Trust moment | "CircleAI sent nothing outside this server", plus a command she can run to check it herself | The same 3 lines state the hosting place, who can read the data, and when audio is deleted |
| What she cannot get | Nothing | "No data leaves this server". The page must not say it |
| Exit | Setup takes a second day | A client asks for self-hosting. She can move, because export is 1 button (ruling 16) |

### Context

- The studio builds software for clients with sensitive data (`FACTS.md`). She fills in client security forms. Assumption about the forms.
- She is the one person who can run a server. R03 line 106 says most small teams have none, and marks that as judgment.

### Goals

1. From install command to a working workspace in one sitting.
2. Get 8 colleagues in without creating accounts by hand.
3. Show a client one page that states where audio, transcripts and model calls go.

### Fears

| Fear | Evidence |
| --- | --- |
| A setting sends transcripts to a cloud model without anyone noticing | C03 item 16. Ruling 15 adds the warning. |
| The recordings become a legal risk | Corporate lawyers remove notetakers because transcripts are evidence (R03 line 81, [S50]). Granola was sued over capture without notice ([S4]). |
| Inviting people is a chore | Paca needs an admin, 2 screens and a copied temporary password, about 9 clicks per person (R05 section 4). Orbit is good here, with 3 clicks and 1 reusable link (D20). |
| The server is too slow for local models | No published figure shows the speed without a GPU (R03 line 276). The data check measures it on her server. |
| The tool dies or changes licence | Huly's hosted service was due to close (C03 item 6). Ruling 17 keeps Apache-2.0. |

### A day (install day, Monday 2026-10-12)

- 14:00. Runs the install command on the studio server.
- 14:10. Opens the setup page, makes her account, the workspace and the first project.
- 14:12. Reads the data check. Both models are local. It says a 1-hour meeting takes about 9 minutes here. Audio is deleted after 30 days, and she leaves that as it is.
- 14:15. Pastes 8 email addresses and sends the invites.
- 14:20. Records a 1-minute test and looks at the audit log.

### What makes her trust it

- The privacy page lists each place data goes, with an audit log and full export (ruling 16).
- The log is the app's report on itself, so the page also gives her a command to check outbound connections on the server.
- The timer deletes full audio. The 10-second proof clips stay unless she picks "Delete clips too" (D18).

### What makes her leave

- Setup needs a second day or a support call.
- Cloud rivals already sell compliance. Granola, Fathom, Circleback and Fireflies list HIPAA options (R03 line 101).
- No paying self-host buyer has been shown to exist yet (C03 item 2, ruling 13).

---

## Lukas Brandt, the client guest

Lukas is the client contact at Meridian Clinic. He is a guest, sees one project, and gives it a few minutes a week (`design/PERSONAS.md`).

**Job he hires CircleAI for.** "Show me scope and progress, and what you are waiting on me for."

### Context

- He did not choose the tool. Maya shared the project with him on 2026-10-20.
- He signs in by a link in an email on each visit and has no password (D17).
- He joins the weekly sync by video call and speaks in it. His sentence at 10:27 became the proposal to move M3 to 2026-12-22.
- One task is proposed for him: "Confirm the list of clinic test users", due 2026-12-07.

### Goals

1. See in under a minute whether the launch date holds and what is in scope.
2. See what the studio needs from him, and accept or decline it.
3. Know that his request about the 18th was heard.

### Fears

| Fear | Evidence |
| --- | --- |
| He sees the studio's internal talk, or they show his | One blogger says an auto-posted summary showed a client's rate to another client (R03 line 82, [S58], snippet, single source). Asana exposes full transcripts to project members ([S26]). D11 answers it. |
| His words are on record and can be used against the clinic | Transcripts are discoverable (R03 line 81, [S50]). |
| Another account and another password | Assumption. D17 removes the password. |
| He is assigned work without being asked | RULES 4. A task for a guest is always a proposal that only he or the lead can accept. |

### A visit (Thursday 2026-12-03, 09:10, 4 minutes, iPad)

- Taps the link in the email Maya's "Tell Lukas" sent on Tuesday. `ProjectHome` opens in the guest view. He is signed in.
- First row says 1 item waits on him. He reads Maya's quote and taps "Accept task".
- Sees his date request as "Proposed, waiting for Maya".
- Reads scope. "Insurance card upload" moved to phase 2, with the date.
- Closes the tab.

### What makes him trust it

- He sees the project home, his own tasks, and items from meetings he spoke in. Other meetings stay internal until a member shares an item with him (D11).
- He never sees a transcript or a full recording.
- Nothing is his until he accepts it.

### What makes him leave

- The sign-in link fails once on the iPad.
- The page shows him a long task list before it shows his 1 item.
