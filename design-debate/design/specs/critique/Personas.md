# Critique of `Personas.md`

Critic for section A, 2026-12-03. Line numbers are lines of `design/specs/Personas.md`. R04 is `research/04-orbit-ui.md`, R05 is `research/05-paca-ui.md`, R03 is `research/03-product-and-features.md`.

1. Line 7 and the table at line 11: "No persona here rests on an interview", and all 4 people work with one self-hosted studio.
   - Objection. No persona signs up to the hosted version, yet ruling 22 puts hosted sign-up in version 1 and rule 1 says "anyone can sign up". Flow 1 has "Who: anyone" and no journey.
   - Evidence. RULES 1, ruling 22, `Flows.md` line 39. Hana's trust moment is "No data leaves this server" (line 158), which a hosted buyer never gets.
   - Alternative. Add no fifth persona (rule 8). Give Hana a second column, "Hana on the hosted version", with her changed fear and the changed trust line. Give her journey a hosted branch at stages 2 to 4.
   - Severity major. Verdict CHANGE.

2. Line 15 and line 23: Maya's device is "Laptop at desk, iPad in meetings". Lines 51 to 56 use the iPad only at 16:30 for the inbox.
   - Objection. The persona names the iPad as her meeting device, and the recording flow does not work there as designed. `Flows.md` line 116 says the iPad records the microphone only and is untested.
   - Evidence. MDN browser data (https://github.com/mdn/browser-compat-data/blob/main/api/MediaDevices.json, read 2026-12-03) lists audio capture in `getDisplayMedia` as false for Safari and Safari on iOS. Scenario: Maya sits in the clinic's meeting room with the iPad. 5 people share 1 microphone, so her own voice is not named for her (D2), naming costs 5 taps, and the screen may lock.
   - Alternative. State the split in the persona: "Records calls on the laptop. On the iPad she records the room and reviews." Add the room meeting as a stage in her journey with the 5-tap count.
   - Severity major. Verdict CHANGE.

3. Lines 53 to 54: "10:42. Stops. Goes to her next call." then "10:48. Processing is done. She names 4 speakers and confirms."
   - Objection. At 10:48 she is in her next call. A lead with 8 to 12 meetings a week names speakers at 16:30 (line 56), so Priya's 10:55 notice (line 102) does not happen and 4 people wait about 6 hours.
   - Evidence. `Journeys.md` line 19 has her say "I have 3 minutes". `Journeys.md` line 27 admits "Stage 4 depends on her". Rule 3 says the AI "creates tasks, assigns, follows up".
   - Alternative. See `Flows.md` critique item 10 (drafts at once, and any speaker can name a voice). Rewrite this day with the honest times.
   - Severity major. Verdict CHANGE.

4. Line 226: "Name speakers | The person who recorded" in every column.
   - Objection. One person gates every task of the meeting. If Maya is ill on Tuesday afternoon, the sync produces nothing.
   - Evidence. `Journeys.md` line 27 and line 48 name this as the failure point of 2 journeys. Rule 3.
   - Alternative. Any member who was named in the meeting, or who is in the series list, may name voices. Each member may tap "This is me" on a voice. The recorder still confirms the rest.
   - Severity major. Verdict CHANGE.

5. Line 229: "Accept a milestone or project date change | No | No | Yes | No".
   - Objection. D3 makes this binding and I accept it. The table has no row for who appoints or replaces a lead, so a date proposal stalls when the lead is away.
   - Evidence. `FACTS-A.md` line 54 says "Nobody else". Scenario: Maya is on leave from 2026-12-14, and item 7 waits past the old date of 2026-12-18.
   - Alternative. Add 1 row, "Appoint the project lead", yes for owner or admin only.
   - Severity minor. Verdict CHANGE.

6. Lines 221 to 232, the role table as a whole.
   - Objection. The table has no row for reading a transcript, playing a full recording, deleting a recording, seeing the audit log or exporting. Section C wrote a second role table that differs.
   - Evidence. Rule 2 names deletion. Priya's fear at line 95 ("The recording is used to judge her") gets no row that answers it. `_cross-C.md` lines 20 to 28 give "Undo an applied change" to an owner for "own items", and line 230 here says "Its owner or the lead" in the owner column.
   - Alternative. One role table in one file, with those 5 rows added. A named speaker may ask for a recording to be deleted, and the lead or owner decides.
   - Severity major. Verdict CHANGE.

7. Line 29: "4 clicks and a typed title per task, so 28 clicks for the 7 tasks of one meeting".
   - Objection. 28 is the mouse-only count. R04 line 142 gives "4 clicks, or 1 click with the keyboard", and `Ctrl+Shift+Enter` keeps the dialog open for the next task.
   - Evidence. R04 line 142. Line 82 of this file says Orbit's shortcuts are "the model" Priya expects, so the keyboard path is the fair one. Orbit's 4 clicks set no due date, which counts against Orbit.
   - Alternative. Write "about 14 to 28 clicks, and no due date or proof".
   - Severity minor. Verdict CHANGE.

8. Line 102: "10:55. Phone shows 1 new item in `Inbox`."
   - Objection. Version 1 has no phone app (ruling 11 puts the web app first). The spec names no channel that makes a phone "show" anything.
   - Evidence. Ruling 11. An iPhone gives web push only to a site added to the Home Screen (WebKit's notes on web push for iOS 16.4, from memory, not re-read today). `_cross-A.md` section 7 says "one notice" and names no channel.
   - Alternative. Say "email" for version 1, and show the email as a board. Keep the phone badge for the installed web app only.
   - Severity major. Verdict CHANGE.

9. Line 110: "Undo is on the item, with no time limit and no form."
   - Objection. An undo with no time limit can delete a finished task weeks later and change the counts on `ProjectHome`.
   - Evidence. See `Flows.md` critique item 17. Rule 18.
   - Alternative. Undo lasts until a person edits the task or changes its state. After that the base app's delete applies (rule 14).
   - Severity major. Verdict CHANGE.

10. Line 159: "Audio deletes on a timer she sets."
    - Objection. Ruling 9 keeps a 10-second clip on every task as proof. The persona does not say whether the timer deletes those clips.
    - Evidence. Ruling 9 against ruling 16. `Flows.md` line 221 keeps "Restore" for 30 days, which may outlive the audio.
    - Alternative. State one rule: the clip is deleted with the audio, the quote text stays, and the proof line then reads "Audio deleted on [date]".
    - Severity major. Verdict CHANGE.

11. Line 199: "He reads the quote and taps Confirm."
    - Objection. A guest "confirms" and says "Not mine", a member "accepts" and "rejects", and the state is "Declined". That is 3 word pairs for one action.
    - Evidence. `_cross-A.md` section 8 sets one word per thing. `Flows.md` lines 188 to 190 and line 281. Section C uses "Accept task" and "Decline".
    - Alternative. "Accept" and "Decline" for every role.
    - Severity minor. Verdict CHANGE.

12. Lines 43 to 47, 94 to 97, 141 to 145 and 191 to 194, the fear tables.
    - Objection. None. Each fear names its source and marks snippets and assumptions as such.
    - Evidence. Line 47 and line 97 say "Assumption". Line 45 names the strongest source.
    - Severity none. Verdict KEEP.

13. Line 212: "Sign-in fails once on the iPad."
    - Objection. The persona names its own exit, and the flow then gives Lukas a password to remember for a visit of a few minutes a week.
    - Evidence. `Flows.md` line 276. See `Journeys.md` critique item 11.
    - Alternative. A guest signs in by email link each visit.
    - Severity major. Verdict CHANGE.
