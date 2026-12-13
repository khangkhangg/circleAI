# Journeys

Section A, round 2, 2026-12-03. One journey per persona. Dates, clock times and counts come from `design/FACTS.md` and `FACTS-A.md`. Quote times come from `FACTS-C.md` (D9).

Screen names are the spec files of sections B and C. "Guest view" means the same screen with a guest's rights. Source tags are the same as in `Personas.md`. D numbers are in `design/RULINGS.md`.

The "pain today" column describes Orbit and Paca from the two studies, plus other tools where a source exists. Nobody ran either app, so every rival step is read from code or screenshots (R04 section 9, R05 section 9).

---

## 1. Maya, from Monday planning to Friday status

Her question all week is "is M3 safe, and what do I have to decide".

| Stage | She does | She thinks and feels | Screen | Pain today with rival tools | What CircleAI does |
| --- | --- | --- | --- | --- | --- |
| 1. Monday 2026-11-30, plan the week | Opens Meridian. Reads milestones, slipping dates and what changed since the sync on 2026-11-24. | "Where are we?" Calm if one page answers it. | `ProjectHome` | Orbit has no project page. She opens the task list, then project settings for milestones (R04 section 6, `web-board.webp`). Paca opens on a Gantt chart (R05 section 2). | One page shows milestones with counts, overdue and blocked tasks, and the scope change of 2026-11-24 with its quote (RULES 12, ruling 20). The sample has no counts for Monday, so no board shows this day. |
| 2. Tuesday 10:00, start the meeting | Clicks Record in the sidebar, ticks the consent box, picks the call tab in Chrome. Pastes 1 line into the call chat. | Slightly anxious. "Does the client know?" | `Shell`, `Record` | Orbit and Paca cannot record (R04 section 7, R05 section 7). Cloud bots join as a visible guest and get banned ([S51]). Notion's browser version hears her microphone only ([S23]). | Tab audio records both sides with no bot (ruling 12). Daniel, Priya and Tomás get the notice "Maya is recording Meridian weekly sync". The panel gives her a line to paste for Lukas (D13). |
| 3. Tuesday 10:42, stop | Clicks Stop. Her next call is at 11:00. | "I have a few minutes." | `Record`, then `MeetingNote` in its processing state | With no notetaker she types 7 tasks after the call. In Orbit that is about 14 to 28 clicks and 7 titles, with no due date or proof (R04 line 142). | Nothing to do. The note shows the steps and the time left. Processing took 6 minutes. |
| 4. Tuesday 10:48, drafts appear | Sees 7 items as "Draft, waiting for names". So do the other 3 members who spoke. | "Good, it is all there." | `MeetingNote` | Cloud tools guess speakers and get 11 to 13% wrong, which puts tasks on the wrong person ([S20]). | Nothing is applied on a guess. Drafts show at once, so nobody waits blind (D15). |
| 5. Tuesday 10:49, name the voices | Names 4 voices with 1 tap each and confirms. | Mild chore. | `MeetingNote` | No rival has this step, because no rival waits for a person. | Her own voice is named, because it came from her microphone channel. Each other voice shows its first clear line of text and a play button. The page says "Tasks are given to the person who spoke." Before she confirms, it says "Lukas spoke in this meeting, so he will see its 10 items." |
| 6. Tuesday 10:50, see what the AI did | Reads the summary, 3 decisions and 7 items. Clicks "Tell Lukas". | Relief, then doubt. "Is that what he said?" | `MeetingNote` | Teams users cannot check a summary against the record ([S53]). Asana suggests tasks, and its post names no quote on the task ([S26], own fetch). | 4 tasks are applied with a badge. Each row shows quote, speaker and time (RULES 5). "Tell Lukas" sends him 1 email with a sign-in link (D17). |
| 7. Thursday 2026-12-03, 14:00, decide what waits | Opens the inbox. 2 proposals are left, because Lukas accepted his at 09:10. Accepts the task for Daniel. Reads the date change and accepts it. | Guilt about the 2 days. Then control. | `Inbox` | Orbit's Activity lists notifications only. Nothing has accept or decline (R04 section 7). Paca has a "question" notification (R05 section 7). | The inbox opens with the first row selected and its panel showing (D8). Each row shows its age. Daniel is told and can undo (D3). The date row says where 22 Dec came from. |
| 8. Friday 2026-12-04, status | Opens `ProjectHome` and checks "what changed since the last meeting". Writes no status email. | "He can see it himself." | `ProjectHome` | Status is an email she writes by hand. Orbit and Paca give a guest no overview page (R04 section 6, R05 section 6). | Lukas has the guest view of the same page. It shows less than hers (D11). That this replaces a status email is an assumption. Nobody knows whether clients open such pages. |

### Variant: the meeting is in a room

| Stage | She does | Screen | What changes |
| --- | --- | --- | --- |
| 2R. Start | Records on the iPad with its microphone. Keeps the screen on. | `Record` at 1024 | No tab audio. The panel says so before she starts (D14). A locked screen may stop the recording, which is untested (ruling 19). |
| 5R. Name the voices | Names 5 voices, because 1 microphone heard everyone. | `MeetingNote` at 1024 | Review is 7 clicks, not 6 (`FACTS-A.md` section 10). |

**The moment that decides whether she stays** is stage 6. If the 4 applied tasks are right and each has proof, she trusts the rest.

**Where this journey can fail.** If Maya goes straight into another call, stage 5 waits. Then any member who spoke can tap "This is me" on their own voice, the lead can confirm the rest, and the lead gets 1 reminder after 24 hours. The recorder is no longer the only person who can release the tasks.

**Stage 7 is honest about a weak point.** The sample leaves 3 proposals open for 2 days (D1). An inbox that nobody opens is the failure the critic described (C03 item 14). The design answer is the age on each row and the "proposed" mark on `ProjectHome`.

---

## 2. Priya, from "a task appeared" to done

Her question is "what do I owe, and is it really mine".

| Stage | She does | She thinks and feels | Screen | Pain today with rival tools | What CircleAI does |
| --- | --- | --- | --- | --- | --- |
| 1. Monday 2026-11-30, 15:00, a 1:1 with Maya | Talks for 28 minutes. Takes 1 task for herself. | "Is this private?" | None. Maya records. | Asana shows a meeting's transcript to the whole project once it is added there ([S26]). | Maya chose the type "1:1" before recording. The panel said "Visible to you and Priya Nair only." Priya's task is in "My tasks" with its quote. Tomás sees the task and "From a private 1:1" (D12). |
| 2. Tuesday 10:00, the sync starts | Sees "Maya is recording Meridian weekly sync". At 10:06 says "I'll fix the timezone bug in the slot picker by Friday." | Wary of being recorded. | A notice in CircleAI | 84% say they change what they say near a notetaker ([S16], vendor survey). Without a bot, the others get no sign at all. | The notice names who records and which meeting (D13). No bot joins the call. |
| 3. Tuesday 10:55, a task appears | Reads 1 email on her phone. Taps the link. | Suspicious. "Who gave me this?" | Email, then "My tasks" in `Tasks`, phone width | Orbit's notification says "You were assigned a task" twice and names no task (`web-home.webp`, R04 section 7). | 1 email per meeting. "My tasks" puts the new task on top with "Applied by AI" and the reason "You said this about your own work." |
| 4. Tuesday 10:56, check the proof | Opens the quote. Reads her own sentence from 10:06. Taps play and hears 10 seconds. | "Fine. That is mine." | Task side panel in `Tasks`, a sheet on the phone | Orbit's task has one "Source" link field that cannot show a quote or play a clip (`web-detail.webp`, R04 section 7). | The quote opens as text, with no sound. Play is a separate button (D8, critique of `_cross-A.md` item 4). Code rejected any task whose quote is not in the transcript (ruling 9). |
| 5. Same minute, fix or undo | Keeps it. If the date were wrong she would change it. If it were not hers she would tap Undo. | In control. | Same | Paca is equal here. "Revert" sits on the open task, 1 click, for any person's change (D20, R05 line 98). Orbit has no revert. | Undo is 1 click on the screen that shows the item and 2 from elsewhere (D4). It lasts until she edits or finishes the task (D18). |
| 6. Tuesday 11:00, work | Moves the task to in progress. | Focused. Wants the tool to go away. | `Tasks` | No pain here. Orbit's list, board and shortcuts are good (R04 section 7, "Keep"). | Same list, board and shortcuts as the base app (RULES 14). |
| 7. Friday 2026-12-04, done | Marks it done. | Small win. | `Tasks` | Nobody links the done task back to the promise. | The meeting note shows the task as done, next to her quote. M3 goes from 14 to 15 done (`FACTS-A.md` section 6). |

**The moment that decides whether she stays** is stage 3. The first automatic task must be plainly hers.

**Where this journey can fail.** If a voice is named wrongly, Priya gets someone else's task. Undo alone would lose the task for its real owner. So "Change names" stays on the note. A changed name moves that voice's applied tasks to the right person, tells both people, and has "Undo".

---

## 3. Hana, from install to a working team

Her question is "is it set up, and where does our data go". Harbor & Finch runs CircleAI on its own server (`FACTS.md`). The last column of stages 2 to 4 gives the hosted branch (ruling 22).

| Stage | She does | She thinks and feels | Screen | Pain today with rival tools | What CircleAI does | On the hosted version |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Before, decide | Reads what leaves the server. | Sceptical. "Everyone says private." | Website, not in section A | Cloud notetakers face suits over capture and voiceprints ([S4], [S9], [S11]). Orbit and Paca self-host but have no meeting AI. | The same facts appear later inside the product (RULES 2). | Same. |
| 2. Monday 2026-10-12, 14:00, install | Runs one command on the studio server. | Braced for a lost afternoon. | Terminal | Paca's installer asks for an admin name and prints a password (`first-run-install-terminal.png`). Orbit prints a setup URL (R04 section 4). | One command, then a setup URL. Section A did not design the installer. | No install. She types her email and clicks the link in 1 email. |
| 3. 14:10, first run | Fills 5 fields on one card and clicks once. | "That was short." | `Onboarding` | Orbit takes 3 clicks and 6 fields plus a colour (R04 section 4). Paca has no setup page. | Account, workspace and first project on one card. No tag, no colour. | 4 fields on the card, because the email is known. |
| 4. 14:12, check where data goes | Reads the check. Both models are local. A 1-hour meeting takes about 9 minutes here. Audio is deleted after 30 days. | The first moment of trust. | `Onboarding`, data check | No rival has this step. | States "CircleAI sent nothing outside this server". Runs a 20-second speed test. Shows the deletion default with a way to change it now. | No separate page. 3 lines on the empty `ProjectHome` state the hosting place, who can read the data, and the deletion default. The page does not say "no data leaves". |
| 5. 14:15, invite the team | Pastes 8 addresses and sends. | "Please do not make me create accounts." | Invite dialog, opened from `Shell` | Paca takes about 9 clicks per person and a copied temporary password (R05 section 4). Orbit is good: 3 clicks and 1 reusable link for all 8 (D20). | 8 named emails in 2 clicks. With no mail set up, 1 link that works for the pasted addresses only and ends after 7 days. | Same. |
| 6. 14:20, test and check | Records 1 minute, then opens the audit log. | "Show me." | `Record`, `PrivacySettings` | Orbit has an audit log for server admin actions (R04 section 2). Nothing logs where meeting data went. | The log lists each model call with its destination. The log is the app's report on itself, so the page also shows a command she can run on the server to list outbound connections. | The log shows the hosted destinations. She cannot check the host herself. |
| 7. One week later, a working team | Sees 9 of 9 members joined. | Done. Wants to forget the tool. | Members list | Not known. | Full audio is deleted on the timer. The 10-second proof clips stay unless she picks "Delete clips too" (D18). A full export is 1 button (ruling 16). | Same. |

**The moment that decides whether she stays** is stage 4, then stage 6.

**Where this journey can fail.** A local model that is missing, or ready but too slow. Stage 4 names the missing model with the command to fix it, and states the measured speed in plain words. No published figure shows how fast this runs without a GPU (R03 line 276). The exact check command in stage 6 is not written yet.

---

## 4. Lukas, from invite email to accepting his task

His question is "what are you waiting on me for". He uses an iPad, so every step is a tap on a target of at least 44 points (RULES 10).

| Stage | He does | He thinks and feels | Screen | Pain today with rival tools | What CircleAI does |
| --- | --- | --- | --- | --- | --- |
| 1. Tuesday 2026-10-20, invite email | Reads "Maya Okafor shared Meridian patient portal with you". Taps the link. | "Another tool." | Email | Paca cannot invite a person by email link (R05 section 4). Orbit has a guest role, and its steps were not walked (D20). | The email states what he will see and that he sees one project only. |
| 2. Same tap, in | Lands signed in. Sets no password. | Relieved. | `ProjectHome`, guest view | Orbit asks a name and a password (R04 section 2). A person who visits for minutes a week forgets it. | The link signs him in. Each later email carries a fresh link (D17). On a server with no mail, he gets a password instead. |
| 3. First look | Reads scope, milestones and progress. | "So this is what we are getting." | `ProjectHome`, guest view | Orbit would show him a task list (R04 section 6). A status PDF is out of date the next day. | Scope in, out and changed. 5 milestones with dates. A line says what guests cannot see. |
| 4. Tuesday 2026-12-01, 10:27, in the sync | Reads Maya's line in the call chat that the meeting is recorded. Says "Our staff can't test before the twenty-first, so the eighteenth won't work for us." | Worried it will be forgotten. | None. He is in the call. | Requests made in calls get lost, or come back as a surprise. | His sentence becomes a proposal to move M3 to 2026-12-22. Maya decides, because it moves a deadline (RULES 4, D3). |
| 5. Tuesday 10:50, an email | Gets 1 email: "Maya is waiting on you for 1 task." Does not open it for 2 days. | Busy. | Email | Orbit's notice names no task (`web-home.webp`). | Maya's click on "Tell Lukas" sent it. Nothing leaves the workspace without a member's click (R03 line 170). |
| 6. Thursday 2026-12-03, 09:10, accept his task | Taps the link. The first row says 1 item waits on him. Reads Maya's quote. Taps "Accept task". | "Clear. Mine. Monday." | `ProjectHome`, guest view | Asana would give him the whole transcript if the meeting sat in the project ([S26]). | He sees the quote because he spoke in that meeting. He sees no transcript (D11). Nothing was his until he tapped. |
| 7. Same visit, see his request | Sees "Move M3 to 22 Dec. Proposed, waiting for Maya" with his own quote from 10:27. | Heard. | `ProjectHome`, guest view | No rival shows a client the state of a request. | The request is visible while it waits. After 14:00 it reads "Accepted by Maya". |
| 8. By Monday 2026-12-07, done | Sends the list and taps "Done" on his task. | Finished. | `ProjectHome`, guest view | Not known. | The studio sees it in the project feed. |

**The moment that decides whether he stays** is stage 6. One item, one quote, one button.

**Where this journey can fail.** A guest who sees nothing new for 3 weeks stops opening the link. Section A found no evidence on how often client guests return to project tools.

---

## What the journeys ask of sections B and C

| Need | From which journey | Owner |
| --- | --- | --- |
| "Waiting on you" as the first row of the guest view | Lukas 6 | B, `ProjectHome` |
| State of a proposed date on the milestone row: proposed, by whom, waiting for whom | Maya 7, Lukas 7 | B, `ProjectHome` |
| Age on each proposal row | Maya 7 | C, `Inbox` |
| "Draft, waiting for names" on the note and "This is me" on a voice | Maya 4 and 5 | C, `MeetingNote` |
| The reason line on an automatic item | Priya 3 | B, task side panel |
| Undo within 2 taps at 390 wide | Priya 5 | C, `PhoneCapture` and B, `Tasks` |
| Data check with speed test and deletion default | Hana 4 | C, `Onboarding` |
| One invite link for pasted addresses when mail is not set up | Hana 5 | C, `Onboarding` |
| "Maya is recording" notice and the line to paste | Maya 2, Priya 2 | C, `Record` |
| "Tell Lukas" on the note after names are confirmed | Maya 6, Lukas 5 | C, `MeetingNote` |
| "From a private 1:1" where the quote would be | Priya 1 | B, `Tasks` |
| "Change names" on a confirmed note | Priya, failure case | C, `MeetingNote` |
