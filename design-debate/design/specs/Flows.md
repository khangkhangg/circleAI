# Flows

Section A, round 2, 2026-12-03. 13 flows as numbered steps that can be drawn as diagrams. Sample data comes from `design/FACTS.md` and `FACTS-A.md`. D numbers are in `design/RULINGS.md`.

## How to read a flow

- Steps are numbered. `[Screen]` names the spec file that owns the step.
- `(click n)` counts a click or tap inside CircleAI. Typing is not a click.
- The count starts on the screen where the person already is. Opening another screen is a click (D4).
- `(browser)` and `(system)` mark clicks in a browser or system dialog. They are counted apart, because CircleAI cannot remove them.
- "Decision" lines are the diamonds of the diagram. "If" lines are the branches.
- Every step works by tap. No step needs hover or a right click (RULES 10).
- Button words follow `COMPONENTS.md`: "Accept task", "Accept change", "Edit", "Decline", "Undo".

Rival counts are read from code and screenshots. Nobody ran Orbit or Paca (R04 section 9, R05 section 9). CircleAI counts are design targets, not measurements. `FACTS-A.md` section 10 holds each CircleAI count once.

## Click counts next to the rivals

| # | Flow | CircleAI | Orbit | Paca |
| --- | --- | --- | --- | --- |
| 1 | Hosted sign-up to first project | 3 clicks, 5 fields | No claim. The cloud sign-up was not walked | No sign-up exists |
| 2 | Self-host first run, after the install command | 2 clicks, 5 fields | 3 clicks, 6 fields and a colour | Terminal prompt, then sign in with a printed password. Not counted in the study |
| 3 | Invite 8 members | 2 clicks, 8 named emails | 3 clicks with 1 reusable link (D20) | About 9 per person, so about 72 |
| 4 | Record a meeting with tab audio | 4 clicks, plus 2 or 3 in the browser's share dialog | Cannot record | Cannot record |
| 5 | Upload a recording | 4 clicks plus the file picker, or 2 with drag and drop | Cannot process audio | Cannot process audio |
| 6 | Review, 5 speakers | 6 clicks in a series. 10 in a first meeting. 7 in a room | None | None |
| 7 | Decide 3 proposals | 4 clicks | No such inbox | No such inbox |
| 8 | Undo an AI change | 1 click on the item, 2 from another screen | No revert | 1 click on the open task, 2 from elsewhere, for any person's change (D20) |
| 9 | Accept a deadline change | 1 click in the inbox, 2 from another screen | About 5 by hand in project settings. Estimate, no screenshot | No milestones exist |
| 10 | Create a task by hand | 1 click for my own task. 3 with another owner. 5 with a date too | 4 clicks, or 1 with the keyboard | 1 click, then 2 for the owner |
| 11 | Share a project with a guest | 2 clicks | A guest role exists. The steps were not walked (D20) | No guest role found |
| 12 | Milestones and scope for a new project | 5 clicks for 5 milestones, then 2 for the scope | About 4 clicks to reach milestones in project settings. No scope object | No milestones, no scope |
| 13 | Record a 1:1 | 7 clicks | Cannot record | Cannot record |

Where CircleAI is not better:

- Flow 3. Orbit needs no mail server and 3 clicks. CircleAI's lead is 1 click, and each invite is tied to 1 named address.
- Flow 8. Paca is equal, and it reverts any person's change. CircleAI undoes AI changes only.
- Flow 10. Orbit by keyboard is faster for a task nobody said aloud.
- Flow 4. Notion needs 3 clicks where CircleAI needs 4, because of the consent tick (own fetch of Notion's help page).

**One series meeting end to end.** Record (4), review (6) and inbox (4) come to 14 clicks for 7 tasks, 3 decisions and 1 date change, each with proof (D4). Typing the same 7 tasks into Orbit is about 14 to 28 clicks and 7 titles, with no due date and no proof (R04 line 142).

---

## Flow 1. Sign up and first run, hosted

Who: anyone on the hosted version (ruling 22). Starts on the public sign-up page.

1. `[Onboarding]` Type an email address. Click "Continue" (click 1).
   - Decision: is this address known?
   - If it has an account, the page says so and offers "Sign in".
   - If it has an open invite, the link in step 2 opens the join card of flow 3 step 4. It asks for a name and a password, then joins that workspace.
2. Email. Click the link (click 2). It opens the next step signed in.
   - If the link is older than 24 hours, the page offers "Send a new link".
3. `[Onboarding]` One card with 4 fields: your name, a password, workspace name, first project name. Click "Create workspace" (click 3).
   - If a field is empty or the password is too short, the message sits under that field.
4. `[ProjectHome]` The empty state of the new project. 3 lines state where audio, transcripts and model calls go on the hosted version, and when audio is deleted. Flow 12 continues from here.

Total: 3 clicks, 5 fields.

Left out on purpose: plan picker, team size question, role question, tag, colour, template gallery, product tour, and a separate data page. On the hosted version nothing is checked on that page, so it does not earn a click. Prices and plans are [PRICE] and [PLAN], so no step shows them.

---

## Flow 2. Self-host first run

Who: Hana. Starts after the install command prints a setup URL. The installer is outside section A.

1. `[Onboarding]` One card with 5 fields: your name, email, password, workspace name, first project name. A line says this account becomes the owner. Click "Create workspace" (click 1).
   - If setup was already done, the URL shows the sign-in page.
2. `[Onboarding]` "Where your data goes". 3 rows: speech model, language model, storage. Each row shows "On this server" and a ready mark with a word (RULES 17). The page runs a 20-second speed test by itself.
   - Decision: are both models ready?
   - If a model is missing, the row says which one and shows the command to install it, with "Check again". Recording stays off until both are ready.
   - Decision: is the server fast enough?
   - The page always states the result: "A 1-hour meeting takes about 9 minutes on this server."
   - If the result is longer than the meeting itself, the line adds "Notes will be ready long after the meeting ends." Setup can still continue.
   - The page shows "Audio is deleted after 30 days" with a select to change it now.
   - A remote model endpoint is not offered here. It lives in `PrivacySettings` with a warning (ruling 15).
   - Click "Open project" (click 2).
3. `[ProjectHome]` Empty state. Flow 12 continues from here.

Total: 2 clicks, 5 fields (D4).

---

## Flow 3. Invite

Who: owner or admin. Starts from any page.

1. `[Shell]` Click "Invite people" at the foot of the sidebar (click 1). A dialog opens.
2. Dialog. Paste or type up to 20 addresses in one field. Role is "Member" by default. Click "Send invites" (click 2).
   - Decision: can this server send email?
   - If yes, each person gets an email. The dialog lists each address with "Sent".
   - If no, the button reads "Create invite link". It makes 1 link that works for the pasted addresses only and ends after 7 days. "Copy" is 1 more click.
   - If an address is already a member, its row says "Already a member" and the rest still go out.
3. The invited person clicks the link (click 1 for them).
4. `[Onboarding]` Join card. The title is "Join Harbor & Finch". 2 fields: name and password. Click "Join workspace" (click 2 for them).
   - If the link is older than 7 days, the page says so and names the person to ask.
5. `[ProjectHome]` They land on the first project they belong to.

Total: 2 clicks for the admin for 8 people. 2 clicks for each person who joins.

---

## Flow 4. Record a meeting in the browser with tab audio

Who: a member, on a laptop, in Chrome or Edge. The call runs in another browser tab (ruling 12, D14). Starts from any page.

1. `[Shell]` Click "Record" in the sidebar (click 1, D6). The record panel opens.
2. `[Record]` The panel asks for 3 things: note type, project and sound (D12).
   - If the title matches a series, such as "Meridian weekly sync", then title, type "Meeting" and project are filled in.
   - If no series matches, the person picks the type (1 more click). No type is chosen for them.
   - Under the type, one line states who will see the note: "Visible to the 9 members of Meridian patient portal."
   - Decision: can this browser record a tab?
   - In Chrome and Edge the switch "Also record a call in another tab" shows and is on.
   - In Firefox and Safari the switch does not show. One line says: "This browser cannot record a call in another tab. Use Chrome or Edge, or upload the call's recording."
   - One line always shows: "Call in a desktop app? Record with your microphone, or upload the app's recording."
3. `[Record]` Tick "Everyone in this meeting knows it is being recorded" (click 2). Under it, a line to paste into the call chat, with "Copy": "Maya is recording this meeting with CircleAI." (D13)
4. `[Record]` Click "Start recording" (click 3).
   - The browser asks which tab to share. Pick the call tab, keep "Also share tab audio" on, and confirm (browser, 2 or 3 clicks).
   - If the microphone was never allowed, the browser asks once (browser, 1 click).
   - If the person cancels the browser dialog, the panel stays open and says what was missing.
   - Decision: does the shared tab carry sound?
   - If no, the panel says "No call audio. Share the tab again and keep 'Also share tab audio' on." The microphone keeps recording.
   - Members of the series get the notice "Maya is recording Meridian weekly sync" (D13).
5. `[Shell]` The recording bar shows on every page, 56 px high (D7): a dot with the word "Recording", the time, a sound level, and "Stop and save". The tab title reads "Recording 12:04", so it shows while she is in the call tab.
   - If the call tab closes, the bar says "Call audio stopped. Your microphone is still recording." The tab title changes and 1 browser notification goes out, if she allowed notifications.
   - If the network drops, the bar says "Saving on this device" and sends the audio when the network returns.
   - If the CircleAI tab closes, the browser crashes or the laptop sleeps, the next visit shows: "The recording from 10:00 stopped early. 31 minutes are saved. Process them?"
6. `[Shell]` Click "Stop and save" (click 4).
7. `[MeetingNote]` The note opens in its processing state. Flow 6 continues from here.

Total: 4 clicks for a series meeting, plus 2 or 3 in the browser's own dialog. 5 clicks when the type must be picked.

### Flow 4b. Record a room meeting on an iPad

Who: Maya, iPad in landscape, Safari. 5 people in one room.

1. `[Shell]` Tap "Record" in the sidebar rail (click 1).
2. `[Record]` The panel shows type, project and "Sound: this iPad's microphone". No tab switch shows. 2 lines say: "Safari cannot record a call in another tab." and "Keep this screen on while you record."
3. `[Record]` Tick the consent box (click 2).
4. `[Record]` Tap "Start recording" (click 3). Safari asks for the microphone the first time (browser, 1 tap).
   - If the screen locks or she switches app, the recording may stop. The next visit shows the "stopped early" message of flow 4 step 5.
5. `[Shell]` The recording bar shows. Tap "Stop and save" (click 4).
6. `[MeetingNote]` Processing, then flow 6 with 5 voices to name. 1 microphone heard everyone, so her own voice is not named for her (D2).

Total: 4 clicks to record, then 7 to review. Whether iPad Safari keeps recording with the screen locked is untested (ruling 19).

---

## Flow 5. Upload a recording

Who: a member with an audio file, for example from a phone or watch recorder (ruling 11), or from a call in a desktop app (D14).

Path A, with the button:

1. `[Shell]` Click "Record" in the sidebar (click 1).
2. `[Record]` Click "Upload a recording" (click 2). The file picker opens.
3. Pick the file (system, 1 or 2 clicks).
4. `[Record]` The panel shows the file name and length. It asks for the note type and shows who will see the note (D12). Tick the consent box (click 3).
   - If the person clears the project, the note is private to them until they file it.
5. `[Record]` Click "Upload and process" (click 4).
6. `[MeetingNote]` The note opens in its processing state.

Path B, with drag and drop:

1. `[NotesList]` Drop the file on the notes list. The same panel opens with the file set.
2. Tick the consent box (click 1). Click "Upload and process" (click 2).

Path C, on a phone:

1. `[PhoneCapture]` Tap "Record" in the bottom bar (click 1, D22), then "Upload" (click 2). Pick the file (system).
2. Tick the consent box (click 3). Tap "Upload and process" (click 4).

Branches for all paths:

- If the file type is not audio or video, the panel names the types it takes.
- If the same file was uploaded before, the panel says when and links to that note.
- If the upload breaks, it resumes from the last sent part.
- Picking the type adds 1 click on every path when no series matches.

---

## Flow 6. Processing and review

Who: every member who can read the note. Sample: the Meridian weekly sync, 42 minutes, 5 speakers, processed in 6 minutes.

1. `[MeetingNote]` Processing state. The steps show in a row, with the time left.
   - Anyone can leave the page.
   - If a step fails, the page names the step, keeps the audio, and offers "Try again".
   - If the server is slow, the page says when the note will be ready, as a clock time.
2. At 10:48 the note shows 7 items as "Draft, waiting for names" to every member who can read it (D15). Each has its quote, time and clip, and reads "Speaker 3" where a name would be.
   - A draft is not a task. It is in no count and not in `Tasks`.
   - The page says once: "Tasks are given to the person who spoke."
3. `[NotesList]` or the email link. Open the note (click 1).
4. `[MeetingNote]` "Who spoke?" sits on top. Each voice shows its first clear line of transcript and a play button, so naming does not depend on hearing.
   - The recorder's own voice is named already, when microphone and tab audio came as separate channels (D2).
   - In a series of 5 people or fewer, each voice shows the series names as chips. Tap a name (clicks 2 to 5 for 4 voices).
   - In a first meeting, each voice has a list of project members. That is 2 taps per voice.
   - Any member who spoke can tap "This is me" on their own voice (D15).
   - If the voice is not a member or guest, choose "Someone else" and type a name.
   - If two voices are the same person, give both the same name. They merge.
   - Decision: did only 2 people speak in a note of type "Meeting"? If yes, the page asks "Only 2 people spoke. Is this a 1:1?" before anything else.
5. `[MeetingNote]` Above the button, one line states who gains sight: "Lukas spoke in this meeting, so he will see its 10 items." Click "Confirm names" (click 6). The recorder or the project lead can confirm.
   - Decision for each draft: did the speaker take it for themselves?
   - If yes, and the speaker is a member, the task is applied now and reads "Applied by AI" (RULES 4). Sample: 4 tasks.
   - If it lands on another person or moves a milestone date, it becomes "Proposed". Sample: 3 items.
   - If the speaker is "Someone else", nothing is applied. Their items become proposals for the lead.
   - If nobody confirms within 24 hours, the project lead gets 1 reminder.
6. `[MeetingNote]` The note shows the summary, 3 decisions and 7 items, each with quote, speaker and time.
   - Clicking a quote opens the transcript at that line in the side panel, without sound. "Play 10 seconds" is a separate button.
   - If code could not find a quote in the transcript, the item was dropped (ruling 9). One line says "2 items left out: no matching quote" and opens them. The sample has none.
   - If an item waits for a guest, one line says "1 item waits for Lukas" with the button "Tell Lukas". It sends him 1 email with a sign-in link (D17).
   - "Change names" stays on the note. A changed name moves that voice's applied tasks to the right person, tells both people, and has "Undo".

Total: 6 clicks in a series (open, 4 names, confirm). 10 in a first meeting. 7 when 5 voices share 1 microphone.

Section A reads D15 so that "This is me" confirms that one voice, and that member's own items are applied then. This is question 1 for the lead.

---

## Flow 7. The proposals inbox

Who: a person a proposal waits for, or the project lead. Sample: Maya on Thursday 2026-12-03.

1. `[Shell]` Click "Inbox" in the sidebar (click 1). The count beside it is the number of items that need her decision.
2. `[Inbox]` The first tab lists what needs a decision, then what the AI applied. The second tab holds mentions and comments (D16). The first row is selected and its side panel is open (D8).
3. Decision per row, with the 1 primary button in the panel:
   - "Accept task" or "Accept change" (1 click). The change is made. The row stays for this visit as "Accepted" with "Undo". The next row is selected.
   - "Edit" opens the fields in the panel. Change owner or date, then accept.
   - "Decline" (1 click). The row asks for an optional reason. The speaker sees "Declined by Maya". The item goes to a "Declined" list, where it can be restored for 30 days (D18).
4. Sample at 09:00, the boards: 3 rows, each 2 days old.
5. Sample run: Lukas accepts task 6 on his guest view at 09:10 (1 click by Lukas). At 14:00 Maya opens the inbox (click 1), accepts task 5 for Daniel (click 2), and accepts the date move (click 3).
   - Daniel gets 1 notice. His row reads "Accepted by Maya" with "Undo" (D3).
   - If the AI found a likely duplicate, the row names the existing task and the button reads "Update that task".
   - If the proposed owner already accepted, the row is gone for everyone else.
6. `[Inbox]` When nothing waits, the page says "Nothing needs your decision." The applied list stays below.

Total: 4 clicks for 3 proposals, which is 3 by Maya and 1 by Lukas in the sample.

---

## Flow 8. Undo an AI change

Who: the owner of the change, or the project lead. Sample: Priya and task 1.

1. `[Tasks]` "My tasks" shows task 1 on top with "Applied by AI". Click "Undo" on the row's panel (click 1).
   - From another screen, opening "My tasks" or the inbox first is 1 more click. So undo is 1 click on a screen that shows the item and 2 from elsewhere (D4).
2. The task is removed. The row reads "Undone" with "Restore". The project feed says "Priya undid a task from Meridian weekly sync".

Branches:

- If the change was a date move or a "done" mark, undo puts the old value back and keeps the task.
- Undo ends when a person edits the task or changes its state (D18). After that the task reads "Added by AI" and the base app's delete applies (RULES 14).
- If the same voice was named wrongly, use "Change names" in flow 6, so the task moves to its real owner.

---

## Flow 9. A deadline change proposal

Who: the project lead only (D3). Sample: item 7, move M3 Booking flow from 2026-12-18 to 2026-12-22.

1. `[Inbox]` The row reads "Move M3 Booking flow from Fri 18 Dec to Tue 22 Dec". The panel shows:
   - The quote "Our staff can't test before the twenty-first, so the eighteenth won't work for us.", Lukas, 10:27.
   - Where the date came from: "Lukas named Mon 21 Dec. The AI proposes the next day." "Edit" sits beside this line.
   - What it touches: "8 open tasks in M3." The row makes no claim about later milestones, because milestones have no links (D10).
2. Decision:
   - "Accept change" (click 1). The milestone date changes.
   - "Edit" lets Maya pick another date before accepting.
   - "Decline" asks for an optional reason.
3. After accept: `ProjectHome` lists the move under what changed since the last meeting, with the quote. The project feed records who accepted. Lukas's guest view changes from "Proposed, waiting for Maya" to "Accepted by Maya". "Undo" stays on the row for this visit.

Total: 1 click when the inbox is open, 2 from another screen.

While the proposal waits, the M3 row on `ProjectHome` keeps 2026-12-18 and adds "22 Dec proposed". If the lead is away, an owner or admin can appoint another lead (`_cross-A.md` section 4).

---

## Flow 10. Create a task by hand

Who: any member.

1. `[Tasks]` Click "New task" (click 1). An empty row opens in place.
2. Type the title. Press Enter. The task exists. Owner is the person who made it. Milestone is the group it was made in.
3. Optional. Open the owner menu and pick a person (clicks 2 and 3). Click the due cell and pick a date (clicks 4 and 5).
   - Pressing Tab moves through the cells, so the keyboard path needs 1 click.
   - If the title is empty, Enter closes the row and makes nothing.
4. The row shows "Added by Maya" where an AI task shows its quote.

Total: 1 click for my own task. 3 with another owner. 5 with a date too.

This flow copies the base app (RULES 14). Orbit by keyboard is faster, and CircleAI should not invent a control to beat it.

---

## Flow 11. Share a project with a guest

Who: the project lead, or an owner or admin. Sample: Maya shares Meridian with Lukas.

1. `[ProjectHome]` Click "Share" in the page header (click 1). A dialog opens.
2. Dialog. Type the name and the email address. The role is fixed as "Guest". 2 short lists state what a guest sees (D11).
   - Sees: the project home, tasks that land on them, and items from meetings they spoke in.
   - Does not see: other projects, meetings they did not speak in, 1:1 notes, transcripts, full recordings.
3. Click "Send invite" (click 2).
   - If the server cannot send email, the button reads "Create invite link", and the guest sets a password on first use.
   - If the address belongs to a member, the dialog says they already see this project.
4. The guest clicks the link in the email (click 1 for them). They are signed in. No password is set (D17).
5. `[ProjectHome]` Guest view. The first row is "Waiting on you" when something waits.

The guest accepts a task:

6. A member clicks "Tell Lukas" on the note (flow 6 step 6). Lukas gets 1 email with a fresh sign-in link.
7. Lukas clicks the link (click 1). `[ProjectHome]` Guest view. The row shows "Confirm the list of clinic test users", due Mon 7 Dec, with Maya's quote.
8. Tap "Accept task" (click 2).
   - "Decline" sends it back to Maya with an optional reason.
   - After "Accept task" the task is his, and the row offers "Done".

A member shares one item from an internal meeting:

9. `[MeetingNote]` or `[Tasks]` On the item, choose "Share with guest" (2 clicks: the item menu, then the entry). The guest then sees that item and its quote. The rest of that meeting stays internal (D11).

Total: 2 clicks for Maya to share. 2 clicks for Lukas from the email to an accepted task.

---

## Flow 12. Milestones and scope for a new project

Who: the project lead. Starts on the empty `ProjectHome` where flows 1 and 2 end (D19). Sample: Maya on Monday 2026-10-19.

1. `[ProjectHome]` The empty page asks for milestones. Its primary button is "Add milestone".
2. Click "Add milestone" (click 1). A row opens in place. Type a name, press Tab, type a date, press Enter. The next empty row opens.
   - 5 milestones take 5 clicks if each row is opened by a click, or 1 click if she keeps typing.
   - Decision: does she skip this? If yes, the page works without milestones and shows task progress only. A line keeps offering "Add milestone".
   - If a date is before the one above it, the row says so and still saves.
3. Record the first meeting (flow 4) and confirm names (flow 6).
4. The AI proposes scope lines from that meeting. Each line is "In scope" or "Out of scope" and has its quote, speaker and time. Sample: 8 lines from the Meridian kickoff, 6 in and 2 out.
5. `[Shell]` Click "Inbox" (click 1). The scope is 1 row: "Scope from Meridian kickoff, 8 lines".
6. `[Inbox]` The panel lists the 8 lines, each with a tick and its quote. Untick a wrong line or edit its words. Click "Accept 8 lines" (click 2).
   - Decision: is a line wrong? Untick it. It goes to the "Declined" list.
   - If the first meeting named no scope, no row appears, and `ProjectHome` offers "Add scope line" by hand.
7. `[ProjectHome]` Scope shows 6 in and 2 out, each linked to its quote.
8. Later meetings propose scope changes one at a time, as in flow 7. Sample: SMS reminders added on 2026-11-24.

Total: 5 clicks for 5 milestones, then 2 clicks for the scope.

The scope row is accepted as a set, while the inbox has no "Accept all" for tasks. A scope line gives nobody work and can be undone, and 8 clicks for 8 sentences would be approval as a second job. This is question 3 for the lead.

---

## Flow 13. Record a 1:1

Who: 2 members. Sample: Maya records her 1:1 with Priya on Monday 2026-11-30 (D12).

1. `[Shell]` Click "Record" in the sidebar (click 1).
2. `[Record]` Pick the type "1:1" (click 2). A "With" select appears. Pick Priya (clicks 3 and 4).
   - The line under the type reads "Visible to you and Priya Nair only."
   - If no second person is picked, "Start recording" stays off and the panel says why.
3. `[Record]` Tick the consent box (click 5). Click "Start recording" (click 6).
   - Priya gets the notice "Maya is recording a 1:1 with you" (D13).
4. `[Shell]` Click "Stop and save" (click 7).
5. `[MeetingNote]` Processing, then 2 voices. Naming 1 voice names the other. Tap 1 name and "Confirm names".
6. What each person sees after that:
   - Maya and Priya see the note, the transcript, and each task with its quote.
   - A task each took for themselves is applied. A task for the other person is a proposal that only that person sees.
   - Other project members see the tasks in `Tasks`, with "From a private 1:1" where the quote would be. They do not see the note in `NotesList`.
   - Owners and admins who are not 1 of the 2 see the same as other members (RULES 19).
   - Guests see nothing from a 1:1.

Total: 7 clicks to record, then 3 to review (open, 1 name, confirm).

---

## The no-access branch, shared by every flow

A person can follow a link or a quote to something they may not read.

| Who opens what | What the page shows |
| --- | --- |
| Tomás opens the quote on a task from the Maya and Priya 1:1 | "From a private 1:1". No quote, no clip, no link to the note |
| Tomás opens a link to that 1:1 note | "This note is private to Maya Okafor and Priya Nair." with "Ask Maya" |
| Lukas opens a link to a meeting he did not speak in | "This meeting is internal to Harbor & Finch." with "Ask Maya" |
| Lukas opens a link to another project | The sign-in page of his own project. No project name is shown |
| Anyone opens a clip after the admin chose "Delete clips too" | The quote text stays. The line reads "Audio deleted on [date]" |

"Ask" sends 1 mention to the named person. It shares nothing by itself.

---

## Rejected alternatives

| Alternative | Why rejected |
| --- | --- |
| Start recording in 1 click, where the button itself confirms consent, as Notion does | Ruling 6 of version 1 asks for a consent tick. Granola was sued over missing notice ([S4]). The cost is 1 click per recording. |
| Send every AI item to the inbox for approval | About 20 clicks per meeting (C03 item 14), and RULES 4 says the AI acts alone on a speaker's own item. |
| Apply tasks on guessed speakers | Guessed speakers are wrong 11 to 13% of the time ([S20]). Drafts show at once, and nothing is applied before a name is confirmed (D15). |
| Keep every note visible to the recorder alone until names are confirmed | D15 shows drafts to members at once. The type is asked before recording instead (D12). |
| A setup wizard with one question per page | Orbit already needs only 3 clicks (R04 section 4). |
| Let a guest read every decision and task of the project | Internal meetings would reach the client (D11, RULES 19). |
| Undo with no time limit | It could remove a finished task weeks later and change counts (D18, RULES 18). |

## What section A could not verify

- Whether the browser's tab-share dialog needs 2 or 3 clicks in Chrome and in Edge. Not tested.
- Tab audio support by browser comes from the critic's reading of MDN data on 2026-12-03. Section A did not re-read it.
- Whether a browser notification reaches Maya while she is in the call tab depends on a permission she may not have given.
- Whether an iPhone can pass a file to CircleAI from the share sheet. Path C of flow 5 uses the file picker to be safe.
- Whether iPad Safari keeps recording with the screen locked (ruling 19).
- The 20-second speed test is a design idea. Nobody has shown that 20 seconds predict the time for 1 hour.
- Orbit's guest sharing steps and its milestone edit steps. The study has no screenshot of either (R04 section 9).
- Notion, Asana and Linear pages were read through a summarising fetch on 2026-12-03, not word for word. Granola's help centre was not read.
