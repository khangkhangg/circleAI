# Cross-screen patterns for section C

Round 2, 2026-12-03. Section C covers `Record.md`, `MeetingNote.md`, `Inbox.md`, `Onboarding.md`, `PrivacySettings.md` and `PhoneCapture.md`. New facts are in `FACTS-C.md`. D numbers are in `design/RULINGS.md`.

## 1. Tables that live in section A

Section C keeps no second copy of these, so the numbers cannot drift.

| Subject | Where it lives |
| --- | --- |
| Who can do what, per role | `_cross-A.md` section 4 |
| What a guest sees | `_cross-A.md` section 5, narrowed by D45 |
| Who is told, and by which channel | `_cross-A.md` section 7 |
| Words on screen | `_cross-A.md` section 8 |
| Click counts | `FACTS-A.md` section 10 |
| The no-access texts | `Flows.md`, "The no-access branch" |

The counts that section C uses from `FACTS-A.md` section 10 are: record a meeting in a series 4, name 4 voices in a series 4, review of a series meeting 6, inbox with 3 proposals 4, one series meeting end to end 14, undo 1 or 2, self-host first run 2, hosted sign-up 3, invite 8 members 2, record a 1:1 7.

## 2. Patterns every C screen shares

1. Proof on every AI item. The quote chip shows the speaker, the time and the start of the quote. A tap opens the full proof and makes no sound. "Play 10 seconds" plays the clip. This is one rule for the note, the inbox and the phone.
2. One proposal row (C16) for the note, the inbox and the phone. On a laptop and an iPad the buttons sit in the side panel (D50). On the phone they sit on the row, because the phone has no panel.
3. Drafts, then names, then changes. Items show at once as "Draft, waiting for names" (D15). Any member who spoke can tap "This is me", and their own items are applied then (D23). The recorder or the lead taps "Confirm names" for the rest. A voice costs 1 tap in a series (D2, D51).
4. A wrong line is fixed where it is. Tapping the speaker name on one transcript line moves that line and its task to another speaker (D51).
5. A click opens the side panel, which is 440 px at 1440 and 400 px at 1024. Only the Inbox opens with the first row selected and the panel showing (D8). At 1024 the sidebar is full width while no panel is open and becomes the 64 px rail while one is open (D31).
6. At most one primary button per screen (rule 8). With a panel open it is in the panel. A note with its names confirmed and its panel closed has none.
7. No hover-only control, and every touch target is at least 44 px on iPad and phone (rule 10).
8. The privacy line (C18) is on the Record panel, the note header, the setup form and the settings page. Its 3 wordings are "Local models, no data leaves this server", "Transcripts leave this server" and "Hosted by CircleAI in [REGION]. Models run on CircleAI servers." (D41).
9. Every waiting text uses the speed that the data check measured on this server, such as "About 6 minutes left" or "Ready at about 11:40". No spec promises a fixed time.
10. One sentence for deleted audio, used on the note, the settings page and the proof block: "Full audio is deleted after 30 days. The 10-second proof clips stay, unless the admin picks 'Delete clips too'." (D18).
11. Guests enter only through "Share" on a project or an item (D54). Section C draws what the guest sees after the email, and never an invite for a guest.
12. Each backend list is split in 2, which are what the base app stores and what the CircleAI service stores (D39).

## 3. States, with the word on screen and who can act

| State | Word on screen | Who can act | Ends when |
| --- | --- | --- | --- |
| Processing | "Writing the transcript", "Finding tasks and decisions" | Nobody | The note is ready |
| Draft | "Draft, waiting for names" | A speaker with "This is me". The recorder or lead with "Confirm names" | The voice is named |
| Applied | "Applied by AI", with "Said by Priya" | The owner, or the lead, with "Undo" | A person edits or finishes the task (D18) |
| After the end of undo | "Done by Priya, 4 Dec" or "Added by AI" | The base app's own edit and delete | |
| Proposed | "Proposed" | The person it lands on, or the lead (D3) | Accept or decline |
| Accepted | "Accepted" for the person who did it. "Accepted by Maya" for the person it lands on | "Undo" for the visit (D36). The person it lands on keeps "Undo" until the D18 end (D3) | |
| Declined | "Declined by Maya" in the "Declined" list | "Restore" | 30 days (D18) |
| Undone | "Undone", with "Restore" | The person who undid it | |
| Private source | "From a private 1:1" in place of the quote | Nobody outside the 2 people | |
| Audio deleted | "Full audio deleted on 31 Dec" in the panel | | |
| Clips deleted too | "Audio deleted on 31 Dec. The quote stays." | | |
| Left out | "2 items left out: no matching quote" | The recorder can open them | |

Section A's `_cross-A.md` section 8 holds the words that must not be used. Buttons follow `COMPONENTS.md`, which are "Accept task", "Accept change", "Edit", "Decline", "Undo", "Restore", "Pause", "Resume", "Stop and save", "Confirm names", "Change names", "This is me" and "Tell Lukas".

## 4. How a person is told, with the words

`_cross-A.md` section 7 says who is told and by which channel. Section C adds the words. No email carries meeting content (D48).

| Moment | In the Inbox | By email, when the server can send |
| --- | --- | --- |
| A recording starts | Banner "Maya is recording Meridian weekly sync" | None |
| A note is ready with drafts | Row for the recorder, "Name 4 speakers: Meridian weekly sync, 7 drafts wait". A dot for other readers | "A note is ready in CircleAI." with a link |
| A proposal waits for me | Row in "To decide" | "1 item waits for you in CircleAI." with a link, 1 per meeting |
| The lead accepted a task for me | Row "Accepted by Maya" with "Undo" | The same 1 email per meeting |
| An item waits for a guest | Row in the guest's "To decide" | "An item waits for you." with a sign-in link, sent by "Tell Lukas" |
| I was mentioned | Row in "Mentions" | None in version 1 |
| I was invited | | "Hana invited you to Harbor & Finch." with a link |

## 5. The 1:1, walked through the 6 screens (D12, D47)

The sample is Maya and Priya on Mon 30 Nov, 15:00 to 15:28 (`FACTS-A.md` section 7).

1. `Record.md`. Maya picks "1:1", and "With" becomes required. She picks Priya. The line reads "Visible to you and Priya Nair only." Priya gets the banner "Maya is recording a 1:1 with you".
2. `MeetingNote.md`. The header reads "Private to you and Priya". Naming 1 voice names the other. Nobody else can open the note, at any moment from the start.
3. `Inbox.md`. The 2 tasks were each taken by their speaker, so both are applied and no proposal exists. A proposal from a 1:1 that lands on a third person shows "From a private 1:1 of Maya and Priya" in place of the quote.
4. `Tasks.md` and the proof block. Tomás sees Priya's task with "From a private 1:1" where the quote would be.
5. `PrivacySettings.md`. The audit log shows "A private note" to Hana. "Export all data" leaves out the 4 private notes and says so.
6. `PhoneCapture.md`. Picking "1:1" shows the same "With" select.

A note of type "Meeting" in which only 2 people spoke holds its drafts and asks "Only 2 people spoke. Is this a 1:1?" (D28).

## 6. Titles and series

A recording always has a title. The "Title" field in the Record panel is filled from the series that fits the project, the weekday and the hour. The series is what carries the list of names for D2 and the people for "Who is in this meeting?" (D27). With no match the title is "Meeting, 3 Dec", and the next recording in the same slot offers to join it.

## 7. Components

`COMPONENTS.md` maps every name section C uses, in its table "Names used in section C". Section C needs these additions from section B:

| Part | What it must add |
| --- | --- |
| C16 Proposal row | The line for a worked-out date, "Lukas named Mon 21 Dec. The AI proposes the next day.", and the state "From a private 1:1 of Maya and Priya" |
| C15 Proof | The guest form with no lines around the quote, and the 2 deleted states in section 3 |
| C33 Speaker field | Name chips for a series, "This is me", "Someone else" with a name field, and the first clear line of the voice |
| C17 Recording bar | "Stopped at 42:00" with "Resume" for 10 seconds, and "Pause" beside the time |
| C38 Processing steps | 2 steps and a time left, in place of 3 steps |
| C39 Bottom bar | "Inbox 3", "Record", "My tasks" |
| `ProjectHome.md` empty board | The 3 first-run rows of `Onboarding.md` with "1 of 3 done" |

## 8. Research outside the two rival apps

I opened no web page for section C. These lines reuse sources that `research/03-product-and-features.md` fetched on 2026-12-03.

- Notion records device sound on a computer and the microphone only on a phone (https://www.notion.com/help/ai-meeting-notes).
- Asana suggests tasks that people accept one by one or all, and warns that a project sees the full transcript (https://asana.com/inside-asana/introducing-ai-meetings-and-tables).
- Granola was sued because other people in a call got no notice (https://btlaw.com/en/insights/alerts/2026/what-the-granola-class-action-means-for-companies-building-and-deploying-conversation-capture-tools).
- Circleback reports speaker errors of 11 to 13% (https://circleback.ai/blog/how-ai-meeting-notes-work).

The critic gave 4 more sources that I did not open. They are Chrome's screen-sharing page, MDN on `getDisplayMedia` and on the Screen Wake Lock API, and W3C's notes on timing and on character key shortcuts. Rulings D14, D43 and D50 rest on them.

## 9. Not verified

- No CircleAI screen exists, so every CircleAI click count is a design target.
- Orbit and Paca were not run by me. I opened `ipad-07-activity.png`, `phone-07-activity.png`, `web-docs-page.webp`, `web-members.webp`, `activity-diff-dialog.png`, `project-settings-jev.png`, `paca-live/first-run-1440.png` and `paca-live/task-table-1024.png`. I did not open `web-admin.webp` or `phone-01-home.png`.
- `paca-live` holds 8 light-theme images, which are first run, backlog, sprint board, task table and timeline. It holds no sign-in image, although the critique names one. Orbit has no live or light-theme image.
- Whether iPad Safari keeps recording with the screen locked is untested (product ruling 19).
- Whether a browser reports a silent shared tab within 5 seconds is untested.
- Whether the browser keeps a phone screen on is untested, and the spec now has a state for a refusal.
- Whether a 30-second sample predicts the speed of a 1-hour meeting is not shown by anyone.
- The 20.2 MB file size assumes 2 channels at 32 kbit per second each, which the speech test may change.

## 10. Questions for the lead

1. D4 counts the review of a series meeting as 6 clicks. D45 adds 1 tap to share the other items with a guest who spoke. Is the review 7 clicks when a guest spoke, and the end-to-end count 15?
2. `Onboarding.md` signs a hosted member up by an email link with no password. `Flows.md` flow 1 asks for a password on the hosted form. Which one holds?
3. `DESIGN-SYSTEM.md` section 10 writes dates as "18 Dec". `_cross-A.md` section 8 and `COMPONENTS.md` C15 write "Fri 18 Dec". Section C uses "18 Dec", and keeps the weekday only inside the fixed line "Lukas named Mon 21 Dec." Which form do the boards use?
4. Should a proposal that waits more than 24 hours send its decider a second email? The critic asks for it. I left it out, because D48 keeps content out of email and `_cross-A.md` section 7 gives 1 email per meeting.
5. D50 says accept and decline "sit in the panel only at 1440". The Inbox panel is open at 1024 too (D8), so I kept the buttons in the panel there as well. Is that the right reading?
6. D53 asks for a 30-second spoken test. I run a bundled spoken sample by itself, so first run stays at 2 clicks (D4), and Hana's own voice is the first-run row "Say a task out loud (30 seconds)". Should the test use her own voice in step 2, which costs 1 more click and a microphone prompt? `Flows.md` flow 2 still says 20 seconds.
7. Who may delete one recording at once? The critic says the recorder and an admin. `_cross-A.md` section 4 says the owner, an admin and the lead, and that a speaker can ask. Section C follows section A.
