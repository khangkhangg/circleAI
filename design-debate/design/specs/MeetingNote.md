# MeetingNote

Round 2. D numbers are in `design/RULINGS.md`. Flow numbers are in `specs/Flows.md`.

## 1. Who opens it

Maya opens it on her laptop when the Inbox row "Name 4 speakers" appears, 6 minutes after the meeting. Priya opens it from a task to check a quote. The one decision is "is what the AI took from this meeting right?".

## 2. First screenful

At 1440 and at 1024 the first screenful holds the title, the header line, the 3 rows that wait for a decision, and one folded row "4 applied by AI". The proposals come first, so her decision needs no scroll at either width (rule 20, rule 9). Tasks come before the summary, because users doubt anyone reads summaries (`research/03` line 77).

## 3. Sections in order

| Section | Job | Form and reason | Component |
| --- | --- | --- | --- |
| Header | What, when, who, where data went | One line, "1 Dec, 10:00 to 10:42 · 5 speakers", then the privacy line (D41) | PageHeader, C18 |
| "Who spoke?" | Name each voice | One row per voice with its first clear line, a play button and name chips (D2, D51). Shown until names are confirmed | C33, C1 |
| Waits for a decision | Review 3 proposals | Rows with sentence and quote chip. A click opens the panel (D8) | C16, C15 |
| Applied by AI | Check what was done alone | One folded row, "4 applied by AI", that opens to 4 rows | C16, C13 |
| Decisions | Read 3 decisions | Rows with quote chip | C7, C15 |
| Summary | 2 sentences | Editor text | BlockNote paragraph |
| Transcript | Proof | Side panel, closed until a click (D8) | C19, C32, C15 |

Sentiment, talk-time charts and topic lists are left out, because none leads to a decision (rule 8). The "Share transcript with guests" switch is removed (D49).

## 4. Controls and exact words

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Name chip | Button, 1 per series name | Names that voice with 1 tap (D2) | The recorder's voice is named when microphone and tab came as 2 channels |
| "Someone else" | Chip that opens a name field | Names a person with no account. Their items become proposals for the lead (D51) | |
| "Play sample" | Button | Plays 5 seconds of that voice | |
| "This is me" | Button on a voice, for any member who spoke | Names their own voice and applies their own items then (D23) | |
| "Confirm names" | Primary until confirmed | Applies the rest. The recorder or the lead can press it | |
| "Share the other 7 items with Lukas" | Checkbox above "Confirm names" | Shares items the guest did not say or own (D45) | Off |
| "Change names" | Quiet button, after confirming | Reopens "Who spoke?" | |
| Speaker name on a transcript line | Button | Moves that one line, and its task, to another speaker (D51) | |
| Quote chip | Button | Opens the proof in the panel. It makes no sound | |
| "Play 10 seconds" | Button in the panel | Plays the clip | |
| "Accept task", "Accept change", "Edit", "Decline" | Buttons in the panel | As in `Inbox.md` | |
| "Undo" | Button on an applied row | Reverts the change, until its end (D18) | |
| "Share with guest", "Delete this recording" | Entries in the row's and the note's "More" menu | 2 clicks each. Roles are in `_cross-A.md` section 4 | |

Rows read "Draft, waiting for names" with "Speaker 3" where a name would be, then "Applied by AI" or "Proposed". The header line reads "7 tasks and changes: 4 applied by AI, 3 wait for a decision". The guest line above the button reads "Lukas spoke in this meeting, so he will see the 3 items he said or owns."

A row whose date was worked out shows one more line. Item 7 reads "Lukas named Mon 21 Dec. The AI proposes the next day." and item 5 reads "next Thursday: Thu 10 Dec", each with "Edit".

## 5. Interactions

1. At 10:48 every member who can read the note sees the 7 drafts. Nothing is applied yet (D15).
2. In a series each voice costs 1 tap, so 4 voices cost 4 taps. In a first meeting each voice has the list of project members and costs 2 taps. Two voices may get the same name, and they merge.
3. "Confirm names" works with voices still unnamed. Their items stay drafts.
4. When only 2 people spoke in a note of type "Meeting", the page asks "Only 2 people spoke. Is this a 1:1?" and holds the drafts until the recorder answers (D28).
5. After confirming, a click on a row or chip opens the panel at that line. The panel holds the proof, the lines around it and the buttons. With the panel closed the note has no primary button.
6. Each applied row names the speaker, as "Said by Priya". Moving a line to another speaker moves the task, tells both people and offers "Undo".
7. "Undo" ends when a person edits or finishes the task. The row then reads "Done by Priya, 4 Dec" or "Added by AI". A person's own accept or decline keeps "Undo" for the visit (D36).
8. Declined rows fold into one line under the proposals, "Declined 1", with "Restore" for 30 days (D18).
9. Decision 1 changes scope, so it was a proposal for Maya (D44). Its row reads "Scope changed. Accepted by Maya, 1 Dec".
10. After 31 Dec the clip still plays, and the panel reads "Full audio deleted on 31 Dec". Only when the admin chose "Delete clips too" does it read "Audio deleted on 31 Dec. The quote stays."
11. When code found no quote for an item, the item is dropped and one line says "2 items left out: no matching quote". The sample has none.

A guest gets the quote, the speaker, the time and the clip, with no lines around it and no transcript (D11, D37). A person outside a 1:1 gets "From a private 1:1" in place of the quote (D12).

## 6. State boards

| Board | Shows |
| --- | --- |
| `note-1440-default.html` | Confirmed, panel closed, 3 proposals on top |
| `note-1440-panel.html` | Panel open on 10:27 with "Accept change" |
| `note-1024-default.html` | Sidebar open, panel closed |
| `note-1024-panel.html` | 64 px rail, 560 px list, 400 px panel |
| `note-1440-drafts.html` | 1 Dec, 10:48, "Who spoke?" with 4 voices to name |
| `note-1024-speakers-room.html` | iPad, 5 unnamed voices from 1 microphone |
| `note-1440-two-voices.html` | "Only 2 people spoke. Is this a 1:1?" |
| `note-1440-1on1.html` | Maya and Priya, 30 Nov, "Private to you and Priya" |
| `note-1440-processing.html` | 2 steps, "About 6 minutes left" |
| `note-1440-slow.html` | "Ready at about 11:40" |
| `note-1440-empty.html` | "No tasks or decisions found.", summary and transcript link |
| `note-1440-error.html` | "The transcript failed. The audio is safe. Try again." and "The transcript is ready. Finding tasks failed. Try again." |
| `note-1440-guest.html` | Lukas, 10 items, quotes and clips, no transcript |
| `note-1440-no-access.html` | "This meeting is internal to Harbor & Finch." with "Ask Maya" |
| `note-390-default.html` | 1 column, the panel as a sheet |

At 1440 the content is 1180 px with the panel closed, and 740 px beside a 440 px panel. At 1024 it is 764 px beside the 260 px sidebar, and 560 px beside a 400 px panel and the 64 px rail (D8, D31). When the panel opens, a row first moves the due date under the sentence, then shows the owner as an avatar without the name.

## 7. Edge cases

- A note with 1 task has the header line "1 task: 1 applied by AI".
- A 3-hour transcript of about 500 lines loads 100 around the open quote.
- A weak voice may split in 2, so the strip can hold 6 voices for 5 people.
- Speaker names are cut after 24 characters.
- Text 40% longer moves the date line under the sentence at 1024.

## 8. Data shown

Title, times, speakers, 7 items and 3 decisions come from `FACTS.md`. The 10:48 drafts, the 4 taps and the date lines come from `FACTS-A.md`. Quotes, the summary, the share with Lukas and the deletion date come from `FACTS-C.md` sections 1 to 3. The 1:1 sample comes from `FACTS-A.md` section 7.

## 9. Rival row

Orbit's nearest file is `web-docs-page.webp`. I opened it. "Meeting notes" is a plain page in the tree, and a task has one Source URL field that cannot show a quote (`research/04` line 213). Paca's nearest file is `paca-live/task-table-1024.png`. I opened it. The note "Meridian weekly sync" is a free-form doc under Documentation, with no link to the tasks beside it.

CircleAI is better for 3 reasons. Every item carries quote, speaker and time (rule 5). A person names every voice, and each task shows whose voice it came from, so a wrong line is 1 tap to move (D51, `research/03` line 74). Guests never get the transcript (D11), which Asana had to warn about (`research/03` line 36).

Orbit is better at one thing, because its pages take comments on selected text and the transcript panel does not.

## 10. Rejected alternatives

Summary first was rejected under rule 20. One voice at a time with the last one filled in was rejected, because the last voice may be a person with no account. Applying tasks on guessed speakers was rejected by D15.

## 11. Backend needed

The base app stores the note page, its readers, the tasks, the milestone date and the comments.

The CircleAI service stores transcript lines with speaker and time, voices and their names, the series name list, drafts, proposals, clips and the share list per guest. It needs `GET /notes/{id}/ai`, `PUT /recordings/{id}/voices/{n}`, `POST /recordings/{id}/confirm`, `PUT /lines/{id}/speaker`, `GET /recordings/{id}/clip?at=` and the proposal calls in `Inbox.md`.
