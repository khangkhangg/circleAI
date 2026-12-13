# Critique of `Journeys.md`

Critic for section A, 2026-12-03. Line numbers are lines of `design/specs/Journeys.md`. R03, R04 and R05 are the research files 03, 04 and 05.

1. Line 17: "One page shows M3 at 14 of 22, 2 overdue tasks, 3 blocked" on Monday 2026-11-30.
   - Objection. These are Thursday's counts shown 3 days early. On Monday the 4 tasks from Tuesday's sync did not exist.
   - Evidence. `FACTS.md` lines 27 and 58 to 61. `FACTS-A.md` line 67 covers Friday only. Rule 18.
   - Alternative. Move stage 1 to Thursday morning, or keep Monday and show no counts there.
   - Severity major. Verdict CHANGE.

2. Line 44: "The M3 count on `ProjectHome` goes up by 1" on Friday 2026-12-04.
   - Objection. `FACTS-A.md` line 67 says Friday journeys "keep the Thursday counts (41 of 76 done, 54%)". The two files disagree, and no file says task 1 belongs to M3.
   - Evidence. `FACTS-A.md` line 67. 42 of 76 is 55%, which no board has.
   - Alternative. Add to `FACTS-A.md`: task 1 is in M3, and Friday reads 15 of 22, 42 of 76, 55%. Or end Priya's journey on Thursday.
   - Severity major. Verdict CHANGE.

3. Line 22 and line 83: Maya accepts the date move on Thursday, and Lukas sees "proposed, waiting for Maya" on the same Thursday.
   - Objection. No file gives the order of the 2 visits, so two builders can draw opposite states for one day.
   - Evidence. `FACTS.md` line 54 keeps all 3 as proposals today. `Flows.md` line 239.
   - Alternative. Add clock times to `FACTS-A.md`: Lukas at 09:10, Maya at 14:00. Boards show 09:00 unless they name a later state.
   - Severity minor. Verdict CHANGE.

4. Line 18 and line 39: "The consent tick is stored with the recording", and "Maya's consent tick and the visible recording bar on Maya's screen. Priya sees no bot in the call."
   - Objection. The bar shows on Maya's screen only. Priya, Daniel, Tomás and Lukas get no sign that a recording runs. "No bot" is sold as a gain, and for the other 4 people it removes the only notice they had.
   - Evidence. `Personas.md` line 142 cites the Granola suit "over capture without notice". R03 line 87 puts "Start recording without a visible indicator and a consent step" on the never-alone list. Lukas speaks for a clinic. Zoom and Google Meet tell every participant when a recording starts (their help pages, not re-read today).
   - Alternative. Keep the tick. Add 3 things with no new screen: members of the series get an in-app line "Maya is recording Meridian weekly sync", the panel offers a one-line notice to paste in the call chat, and the note header shows "Maya confirmed consent at 10:00" to everyone who can read it.
   - Severity blocker. Verdict CHANGE.

5. Lines 19 to 20: stage 3 at 10:42 "walks to the next call", stage 4 at 10:48 "Names 4 voices".
   - Objection. She cannot do stage 4 during her next call, and no task exists until she does.
   - Evidence. Line 27 of this file. `Personas.md` line 23 gives her 8 to 12 meetings a week. Rule 3.
   - Alternative. `Flows.md` critique item 10. Show the honest time, 16:30, in this row.
   - Severity major. Verdict CHANGE.

6. Line 20: "The other 4 take 1 tap each from last week's names."
   - Objection. Section C counts 8 taps for the same 4 voices, and the first meeting of a series has no last week.
   - Evidence. `_cross-C.md` line 39: "8 to name 4 speakers, 1 confirm". D4 gives review as 6. With 9 members and 1 guest a first meeting needs a list, so 2 taps a voice.
   - Alternative. State 2 counts: 6 clicks in a series of 5 people or fewer, 10 for a first meeting. Section C draws 5 name chips per voice at 44 points so the 1-tap count is true.
   - Severity major. Verdict CHANGE.

7. Line 42: "Paca can revert a change from the Activity page, about 3 clicks away from the task."
   - Objection. The rival is closer than that. Paca's task detail has its own Activity pane, and its rows offer "Revert".
   - Evidence. R05 line 35 ("Right: Activity pane, 320 px") and line 98. `activity-diff-dialog.png` shows the diff dialog over an open task. `_cross-C.md` line 40 counts Paca at "1 click on Revert". Paca reverts any person's change, and CircleAI undoes only AI changes.
   - Alternative. Write "Paca: 1 click on the open task, 2 from elsewhere, for any change. CircleAI is equal here."
   - Severity major (rule 21). Verdict CHANGE.

8. Line 62: "Orbit takes 1 address per send (`web-members.webp`)" against "8 addresses in one field, 2 clicks. If the server has no mail set up, the button gives invite links to copy."
   - Objection. Orbit's link is reusable, so 1 link invites all 8 in 3 clicks. On a new server with no mail, CircleAI gives 8 links and 8 "Copy" clicks, which is worse than Orbit.
   - Evidence. `web-members.webp` reads "Create a reusable invitation link or deliver it by email." R04 line 138: "The link is reusable and shows an expiry date."
   - Alternative. With no mail, make 1 link that works for the pasted addresses only and ends after 7 days.
   - Severity major. Verdict CHANGE.

9. Lines 61 and 63: "States 'No data leaves this server'" and "The log lists each model call with its destination."
   - Objection. The log is the app's report on itself. Line 66 calls it "A claim she can check", and she cannot check it from inside the app.
   - Evidence. Hana's job is to "prove where our data goes" (`PERSONAS.md`). A client's reviewer asks for a network record, not a vendor's page.
   - Alternative. Keep the page. Say "CircleAI sent nothing outside this server" and add the command that lets Hana check outbound connections herself.
   - Severity minor. Verdict CHANGE.

10. Line 64: "Sets the audio deletion timer" one week after install.
    - Objection. For a week the audio has no end date, in a product whose first buyers hold sensitive data.
    - Evidence. Rule 2. `_cross-A.md` line 108 leaves the default to section C.
    - Alternative. The data check in stage 4 shows the default and lets her change it there.
    - Severity minor. Verdict CHANGE.

11. Line 79: "Types his name and a password. Taps once."
    - Objection. A person who visits for a few minutes a week forgets a password. `Personas.md` line 212 says 1 failed sign-in makes him leave.
    - Evidence. `Flows.md` line 45 already signs hosted users in by email link. Orbit registers by email link (R04 line 52).
    - Alternative. Guests sign in by email link each visit and set no password. A server with no mail keeps the password as the fallback.
    - Severity major. Verdict CHANGE.

12. Line 82: "Thursday 2026-12-03, confirm his task. Opens the project."
    - Objection. Nothing tells Lukas that a task waits. `_cross-A.md` line 74 says nothing goes outside the workspace "without a member's click", and no flow has that click.
    - Evidence. Task 6 was proposed on Tuesday and is due Monday 2026-12-07. Line 88 admits a guest may stop opening the link. Rule 3 says the AI follows up.
    - Alternative. After "Confirm names", the note shows 1 line: "1 item waits for Lukas. Tell him", with 1 button for the recorder. That is the member's click.
    - Severity major. Verdict CHANGE.

13. Line 23: "sends Lukas nothing, because he sees the same page."
    - Objection. He does not see the same page. His view hides quotes from meetings he did not speak in, and nobody knows whether clients open such pages.
    - Evidence. `_cross-A.md` line 52. Line 88 of this file.
    - Alternative. Keep the stage, mark "no status email" as an assumption, and name the guest view.
    - Severity minor. Verdict CHANGE.

14. Line 48: "it must be reachable on a phone in 2 taps", and line 42: "1 tap removes the task".
    - Objection. One file gives 2 counts for one action.
    - Evidence. D4: "Undo is 1 click on the screen that shows the item and 2 clicks from elsewhere."
    - Alternative. Use the D4 sentence in both places.
    - Severity minor. Verdict CHANGE.

15. Line 48: "If Maya names a voice wrongly at her stage 4, Priya gets someone else's task. Undo is the repair."
    - Objection. Undo removes the task from Priya, and the real owner never gets it. No stage lets Maya fix the name.
    - Evidence. `Flows.md` lines 163 to 172 have no branch after "Confirm names".
    - Alternative. "Change names" stays on the note. A changed name moves that voice's applied tasks to the right person, tells both, and has "Undo".
    - Severity major. Verdict CHANGE.

16. Lines 43, 60 and 79: "No pain here", "No gain here" and the 1-click gain on first run.
    - Objection. None. The designer says where the rival is as good.
    - Evidence. R04 section 4 and section 7 "Keep".
    - Severity none. Verdict KEEP.

17. Lines 96 to 103, the needs table.
    - Objection. None on the 8 needs. It lacks the 4 needs that come from items 4, 11, 12 and 15 above.
    - Severity minor. Verdict KEEP, and add 4 rows.
