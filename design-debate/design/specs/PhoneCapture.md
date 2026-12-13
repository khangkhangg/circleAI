# PhoneCapture

Round 2. D numbers are in `design/RULINGS.md`.

## 1. Who opens it

Maya opens it on her phone to record a thought between meetings, or to decide a proposal on the way. Priya opens it for a quick check. The width is 390. It opens on "Inbox" when the count is above 0, and on "Record" when it is 0, as the shell does on a laptop.

## 2. First screenful

On the sample day Maya's first screenful is her 3 proposals, each with its buttons. With a count of 0 it is one 72 px Record button with 3 type buttons above it. The phone does capture and quick review only (rule 9), so it has no editor and no settings.

## 3. Sections in order

| Section | Job | Form and reason | Component |
| --- | --- | --- | --- |
| Bottom bar | Switch between the 3 jobs | "Inbox 3", "Record", "My tasks" (D22). Guests get "Inbox" and "My tasks" | C39 |
| Inbox | Accept or decline what waits for me | The inbox rows in 1 column with buttons on the rows. A tap on the chip opens the proof as a sheet | C16, C15, C40 |
| Record | Start or upload | Project, 3 type buttons, 1 round button, 1 link | C4, C1, C36, C6 |
| Recording | Show it runs | Full screen with time, sound level, "Pause" and "Stop and save" | C37, C1, C23 |
| Upload | Send a file from the phone's recorder | File picker, then a progress row. iPhone browsers lose the microphone when the screen locks (product ruling 11) | C34 |

"My tasks" at 390 is drawn in `MyTasks.md` (D54). The transcript and speaker naming are left out, because both need a wide screen.

## 4. Controls and exact words

| Control | Type and size | Changes | Default |
| --- | --- | --- | --- |
| "Project" | Select, 44 px high | Where the note goes | Last used |
| "Meeting", "1:1", "Voice memo" | 3 buttons, 44 px high | Template and readers | None chosen (D46) |
| "With" | Select, 44 px, 1:1 only | The second reader (D47) | Empty and required |
| "Who is in this meeting?" | Member chips, 44 px, Meeting only | Who gets the notice (D27) | The people of the series |
| "Everyone here knows it is recorded" | Checkbox row, 44 px, Meeting and 1:1 | Enables Record | Off |
| "Record" | Round button, 72 px | Starts capture | Disabled until a type is chosen |
| "Pause" | Quiet button, 44 px, above the stop button | Stops capture until "Resume" | |
| "Stop and save" | Button, full width, 56 px | Ends capture | |
| "Upload a recording" | Button, 44 px | Opens the phone's file picker. The label under it reads "Up to [SIZE]" | |
| "Accept task", "Accept change", "Decline" | Buttons on rows, 44 px | As in `Inbox.md` | |
| "Edit" | Button in the proof sheet | 2 selects, owner and due date | The AI's values |
| "Undo" | Button on applied rows, 44 px | Reverts | |
| "Move" | Link on the saved screen | Files the note in another project | |

The recording screen reads "Recording 01:12". After the stop it reads "Stopped at 01:12" with "Resume" for 10 seconds (D54). The saved screen reads "Saved to Meridian patient portal. Ready in about 1 minute." and, when the server can send email, "We will email you when it is ready."

A voice memo reads "Visible to you until you share it." (D38).

## 5. Interactions

1. Sound is sent in 10-second pieces, so a lock or a call loses at most 10 seconds. After a lock the screen reads "Recording stopped at 18:20 when the phone locked. 18 minutes are saved."
2. The page asks the browser to keep the screen on. When the browser refuses, as in Low Power Mode, the notice reads "This phone will lock. Recording stops when it does."
3. For "Meeting" and "1:1" on an iPhone, "Upload a recording" becomes the main button and "Record" the second, with "Use your phone's recorder and upload instead" as the reason line. For "Voice memo" Record stays first.
4. A voice memo by one person needs no names, so its own tasks are applied at once (product ruling 10).
5. When a voice memo holds 2 or more voices, its items stay "Draft, waiting for names". The note asks "This recording has 2 voices. Did everyone know it was recorded?" and then asks for the type (D46). The answer goes in the audit log.
6. The email about a ready note says that a note is ready and gives a link. It carries no meeting content (D48).
7. Upload takes m4a, mp3, wav, ogg, mp4, mov and webm files, and uses the sound track of a video file.
8. With no connection the screen reads "Saved on this phone. It uploads when you are online."

## 6. State boards

| Board | Shows |
| --- | --- |
| `phone-390-inbox.html` | Default for Maya, 3 rows with buttons |
| `phone-390-quote-sheet.html` | Item 7, the quote from 10:27, "Edit" with 2 selects |
| `phone-390-inbox-empty.html` | Priya, "Nothing needs your decision. The AI added 1 task for you." with "Undo" |
| `phone-390-record.html` | Default with a count of 0, no type chosen |
| `phone-390-record-meeting-iphone.html` | Upload first, Record second |
| `phone-390-recording.html` | Maya's voice memo at 01:12 |
| `phone-390-stopped.html` | "Stopped at 01:12" with "Resume" |
| `phone-390-saved.html` | "Saved to Meridian patient portal" with "Move" |
| `phone-390-uploading.html` | "Uploading 64%" |
| `phone-390-two-voices.html` | The 2-voice question |
| `phone-390-error-mic.html` | "The browser blocked the microphone. Allow it in the browser settings, then try again." |
| `phone-390-stopped-by-lock.html` | The 18:20 message |
| `phone-390-will-lock.html` | "This phone will lock. Recording stops when it does." |
| `phone-390-loading.html` | 3 skeleton rows |
| `phone-390-guest.html` | Lukas, "Inbox 1" and "My tasks", no Record |

This screen exists at 390 only, so it has no 1440 or 1024 board and no panel widths.

## 7. Edge cases

- With 1 project the Project select is plain text.
- With 500 projects the select has a search field.
- With 500 inbox rows, 20 load at a time.
- A project name over 28 characters is cut with "…".
- Text 40% longer wraps the 3 type buttons to 2 rows, and the Record button keeps its place.
- A file over the limit reads "This file is over [SIZE]. Cut it, or upload from a laptop."

## 8. Data shown

The 3 inbox rows are items 5, 6 and 7 from `FACTS.md`. Priya's applied task is item 1. The 01:12 memo, "about 1 minute" and the counts per person are in `FACTS-C.md` sections 4 and 6.

## 9. Rival row

Orbit's files are `phone-01-home.png` and `phone-07-activity.png`. I opened the second. Its dock has 6 entries, its rows read "A task was assigned to you." with no task name, and it has no audio capture. Paca has no such screen and no phone app (`research/05` line 80), and `paca-live` holds no phone image.

CircleAI is better for 3 reasons. It records and uploads, and neither rival does. Its bar has 3 entries, where Orbit's has 6. Its inbox rows carry the task, the owner, the date and the quote.

Orbit is better at one thing. It is a native app with push and a full editor, and this is a web page until the native recorder in product ruling 11 ships.

## 10. Rejected alternatives

"Voice memo" as the default type was rejected by D46, because a memo with 2 voices would skip consent. A confirm dialog on "Stop and save" was rejected, because "Resume" for 10 seconds undoes a pocket tap with no extra step. The full app at phone width was rejected by rule 9.

## 11. Backend needed

The base app stores tasks, notes and the notification that a note is ready.

The CircleAI service stores recordings, pieces, the voice count, the 2-voice answer and proposals. It uses the same calls as `Record.md` and `Inbox.md`. Upload must accept a repeat of the same piece and must pull the sound track from mp4, mov and webm files.
