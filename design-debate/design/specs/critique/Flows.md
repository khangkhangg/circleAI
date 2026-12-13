# Critique of `Flows.md`

Critic for section A, 2026-12-03. Line numbers are lines of `design/specs/Flows.md`. R03, R04 and R05 are the research files 03, 04 and 05. "MDN data" is https://github.com/mdn/browser-compat-data/blob/main/api/MediaDevices.json, read 2026-12-03.

## The click table

1. Line 21: "3 for 1 person. About 10 for 8, if the form takes 1 address per send".
   - Objection. Orbit invites 8 people with 1 reusable link in 3 clicks. CircleAI's real lead is 1 click, not 8.
   - Evidence. `web-members.webp`: "Create a reusable invitation link or deliver it by email." R04 line 138.
   - Alternative. Write "Orbit: 3 clicks with 1 reusable link." Claim only that CircleAI sends 8 named emails in 2.
   - Severity major (rule 21). Verdict CHANGE.

2. Line 29: flow 11, Orbit "Not found in the study".
   - Objection. Orbit has a guest role, so the row must say what Orbit does.
   - Evidence. The clone has `useIsGuest` in `apps/web/src/features/workspaces/permissions` and a `GuestBadge` component, used in `AppShell.tsx` line 77 and `ProfilePopover.tsx` line 221. `Personas.md` line 193 already says Orbit hides the palette "from guests".
   - Alternative. "Orbit: a Guest role exists. The steps were not walked." The claim that Orbit gives a guest no project overview still stands (R04 line 184).
   - Severity major (rule 21). Verdict CHANGE.

3. Line 26 and line 223: "2 clicks on either path".
   - Objection. Rule 4 lets the AI act alone only when the change is "undoable in one click". The table shows 2.
   - Evidence. D4: "Undo is 1 click on the screen that shows the item and 2 clicks from elsewhere, and tables state both."
   - Alternative. "1 click on the item, 2 from another screen", in the table and in flow 8.
   - Severity minor. Verdict CHANGE.

4. Line 25, line 191 and line 196: "4 clicks", then a sample run of 3 clicks, then "8 decision clicks".
   - Objection. One flow has 3 counts. In the sample Maya makes 3 clicks and Lukas makes the 4th.
   - Evidence. Line 191: "Deciding all 3 herself would be click 4." D4 fixes the meeting at 14.
   - Alternative. "4 clicks: 3 by Maya, 1 by Lukas." Drop the "8 decision clicks" sentence.
   - Severity minor. Verdict CHANGE.

5. Line 33: "Typing the same 7 tasks into Orbit is 28 clicks plus 7 titles".
   - Objection. 28 is the mouse-only count. By keyboard it is about 14.
   - Evidence. R04 line 142.
   - Alternative. "About 14 to 28 clicks and 7 titles, with no due date and no proof."
   - Severity minor. Verdict CHANGE.

6. Line 19: flow 1, "4 clicks, 5 fields" against Orbit "About 5 clicks... Cloud sign-up was not walked".
   - Objection. A count against a flow nobody walked supports no claim.
   - Evidence. R04 line 239. The designer's own line 31 claims nothing for flow 1, which is right.
   - Severity none. Verdict KEEP, with "no claim" written in the row.

## Flow 1 and flow 2

7. Line 49: "'Where your data goes'. 3 lines... Click 'Open [project name]' (click 4)."
   - Objection. On the hosted version this is a page of 3 fixed lines that costs a click. Nothing is checked there, and the region is not decided.
   - Evidence. Rules 8 and 20. `_cross-A.md` line 109. On self-host the same step checks 2 models, so it earns its page there.
   - Alternative. Hosted: show the 3 lines on the empty `ProjectHome` beside "Record a meeting". Flow 1 becomes 3 clicks.
   - Severity minor. Verdict CHANGE.

8. Line 44: "If it has an open invite, the link in step 2 joins that workspace and skips steps 3 and 4."
   - Objection. Step 3 holds the name and password fields. Skipping it leaves an account with no name.
   - Alternative. The link opens the join card of flow 3 step 4.
   - Severity minor. Verdict CHANGE.

9. Lines 64 to 67: the check asks "are both models ready?" only.
   - Objection. A model can be ready and too slow. `Journeys.md` line 68 names "too slow" as the failure, and the flow has no branch for it.
   - Evidence. Ruling 6 starts with no GPU and "slow results". R03 line 94: "no solid number for how fast Whisper runs on a server with no GPU". The sample's 6 minutes for 42 minutes has no source.
   - Alternative. The check runs a 20-second test and states "A 1-hour meeting will take about [n] minutes on this server". Flow 6 shows the same estimate.
   - Severity major. Verdict CHANGE.

## D5 first (flow 6), then flow 4, record

10. (D5) Lines 168 to 177: "Tasks wait for step 4. Until then `MeetingNote` and `Inbox` say '7 items wait for speaker names'."
    - Objection. The designer is right that no task can be applied before names. Guessed owners break rule 4. The flaw is that nothing is shown and only 1 person can end the wait.
    - Evidence. Rule 3. `Journeys.md` lines 19 and 27. Line 160 tells only the recorder that the note is ready. Scenario: Maya is in calls until 16:30, so Priya learns at 16:35 what she promised at 10:14.
    - Alternative. At 10:48 the note shows 7 rows as "Draft, waiting for names" to every member who can read it. Each has its quote, time and clip, and reads "Speaker 3". A draft is not a task: it is not in `Tasks`, not in any count, and sends 1 notice per person. Each member can tap "This is me" on a voice, and that applies their own items at once. The recorder's "Confirm names" does the rest. After 24 hours the lead gets 1 reminder.
    - Cost. 1 more state on the item row. No new screen. The worker already has these rows before names exist.
    - Severity major. Verdict CHANGE. My answer to D5: no tasks before names, but drafts at once, and naming is not for the recorder alone.

11. Lines 99 to 104: "'Also record a call in another tab' is on", then "the browser asks which tab to share".
    - Objection. Only Chrome and Edge can do this. The flow has no branch for the other browsers, for a share with no sound, or for a call in a desktop app.
    - Evidence. MDN data: `audio_capture_support` is false for Firefox, Safari and Safari on iOS. Chrome's note says "On Linux and macOS, only the audio of a tab can be captured." Line 301 lists click counts as unverified and misses this. Scenario: the clinic uses the Teams desktop app. Maya records her own microphone for 42 minutes, Lukas's sentence at 10:27 is not in the audio, and item 7 never exists.
    - Alternative. The panel hides the switch where the browser cannot do it and says so in 1 line. After the share dialog, CircleAI checks that the stream has sound. If not, it says "No call audio. Share the tab again and keep 'Also share tab audio' on" before the meeting goes on.
    - Severity blocker. Verdict CHANGE.

12. Line 108 and line 109: "The recording bar shows on every page", and "the bar says 'Call audio stopped...'".
    - Objection. During the call Maya looks at the call tab. Every CircleAI page is in a tab she cannot see, so she misses the bar and its warning.
    - Evidence. Line 96: "The call runs in another browser tab."
    - Alternative. The tab title reads "Recording 12:04". A failure sends 1 browser notification and changes the title.
    - Severity major. Verdict CHANGE.

13. Line 116: "On an iPad the same flow records the microphone... The panel must say this before step 4."
    - Objection. Rule 9 makes the iPad a full layout. This flow gives it 2 sentences and no words for the panel.
    - Evidence. MDN data. Ruling 19 calls a locked screen untested. D2 names the recorder's voice only with separate channels, so the iPad count is 5 names and 7 clicks (line 303).
    - Alternative. Write the iPad path as its own numbered steps: no tab switch, the line "Keep this screen on while you record", 5 voices to name.
    - Severity major. Verdict CHANGE.

14. Lines 108 to 111: branches for a closed call tab and a lost network.
    - Objection. No branch covers a closed CircleAI tab, a crash or a laptop that sleeps.
    - Alternative. On the next visit: "The recording from 10:00 stopped early. 31 minutes are saved. Process them?"
    - Severity minor. Verdict CHANGE.

15. Line 99: "type is 'Meeting'" by default, and flow 5 sets no type at all.
    - Objection. A 1:1 recorded or uploaded with the default lands in the project as a meeting. One missed select breaks rule 19. No flow in the file handles a 1:1.
    - Evidence. `FACTS.md` line 46 has 4 one-to-ones, "private to the 2 people". Asana had to warn about exactly this exposure (R03 line 71).
    - Alternative. Every note is visible to the recorder alone until "Confirm names". That step states "Visible to: 9 members of Meridian" or "Visible to: Maya and Priya". 2 voices suggest 1:1.
    - Severity blocker. Verdict CHANGE.

## Flow 6, review

16. Line 163: "Each other voice has a play button".
    - Objection. Naming depends on hearing. A deaf recorder, or Maya with a muted iPad in a meeting, cannot do the step that gates every task.
    - Evidence. WCAG 1.2.1 asks for a text alternative to audio-only content (https://www.w3.org/WAI/WCAG22/Understanding/audio-only-and-video-only-prerecorded, not re-read today).
    - Alternative. Each voice shows its first clear line of transcript beside the play button.
    - Severity major. Verdict CHANGE.

17. Line 172: "If code cannot find the quote in the transcript, the item is dropped."
    - Objection. The drop is silent, so the reader cannot know the note is incomplete.
    - Evidence. Rule 5 builds trust on proof. Ruling 9.
    - Alternative. One line on the note: "2 items left out: no matching quote", which opens them.
    - Severity minor. Verdict CHANGE.

18. All 11 flows.
    - Objection. No flow has a no-access branch.
    - Evidence. Scenario: a task from the Maya and Priya 1:1 sits in `Tasks`. Tomás clicks its quote. Scenario: Lukas opens a link to a meeting he did not speak in.
    - Alternative. One shared branch: the page says who can read the note and offers "Ask [name]". The task row for others reads "From a 1:1" with no quote.
    - Severity major. Verdict CHANGE.

## Flow 7, 8 and 9

19. Lines 188 to 190: "Accept", "Edit" and "Reject" on each of 3 rows.
    - Objection. 9 buttons break "one primary button per screen". Section C solved this with a selected row and 1 primary in the panel.
    - Evidence. Rule 8. `Inbox.md` line 9.
    - Alternative. Take section C's layout, and use "Decline".
    - Severity minor. Verdict CHANGE.

20. Line 188: "The row stays for this visit as 'Accepted' with 'Undo'."
    - Objection. None. Section C's "Undo for 10 seconds, then leaves" (`Inbox.md` line 44) is the weaker design.
    - Evidence. WCAG 2.2.1 on timed controls (https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable, not re-read today). An iPad user between meetings needs more than 10 seconds.
    - Severity none. Verdict KEEP. Section C should change.

21. Line 191: "accept task 5 for Daniel (click 2)".
    - Objection. D3 says the person "is told and can undo it". The flow says neither.
    - Evidence. D3. `_cross-A.md` line 22 lets only "the same person" undo.
    - Alternative. Add: "Daniel gets 1 notice. His row reads 'Accepted by Maya' with 'Undo'."
    - Severity minor. Verdict CHANGE.

22. Lines 220 to 221: "undo still removes it", and "Undo has no time limit."
    - Objection. In January anyone with the right can remove a task that was done in December. The M3 count falls by 1 with no warning.
    - Evidence. Rule 18. Paca reverts 1 change and keeps the task (R05 line 98). Rule 14 says to use the base app's controls.
    - Alternative. Undo lasts until a person edits the task or changes its state. Then the row shows "Added by AI" and the base app's delete.
    - Severity major. Verdict CHANGE.

23. Line 232: "8 open tasks in M3. Launch on 12 Feb does not move."
    - Objection. The line reads as if the AI checked the plan. Milestones have a name and a date and no links between them, so the only test is that 22 Dec is before 22 Jan.
    - Evidence. Orbit's `ProjectMilestonesCard.tsx` lines 16 to 27: name, description, target date. Rule 5.
    - Alternative. "8 open tasks in M3. Still before M4 on Fri 22 Jan."
    - Severity major. Verdict CHANGE.

24. Line 232: the quote "Our staff can't test before the twenty-first" behind "Move... to Tue 22 Dec".
    - Objection. The proof names the 21st and the proposal says the 22nd. The reader cannot see where the 22nd came from.
    - Evidence. Rule 5. Ruling 9 says code resolves dates. `FACTS.md` lines 64 and 66.
    - Alternative. The row adds "22 Dec is the AI's pick, 1 day after the date Lukas named", and "Edit" sits beside it.
    - Severity major. Verdict CHANGE. `FACTS.md` belongs to the lead.

25. Line 234: "'Accept' (click 2). The milestone date changes."
    - Objection. None. 1 click with the effect line and an undo fits rule 4 and D3.
    - Severity none. Verdict KEEP.

## Flow 10 and flow 11

26. Lines 251 to 260, flow 10.
    - Objection. None. It copies the base app and says so. "Added by Maya" in the proof place is a good detail.
    - Evidence. Rule 14. Line 260.
    - Severity none. Verdict KEEP.

27. Lines 270 to 271: "Sees: scope, milestones, progress, decisions, tasks, and quotes from meetings they spoke in."
    - Objection. Lukas sees every task and decision of the project, including those from the studio's internal meetings.
    - Evidence. See the critique of `_cross-A.md`, item 5.
    - Severity blocker. Verdict CHANGE.

28. Line 276: "Click 'Open Meridian patient portal'", and line 86: "Join Harbor & Finch".
    - Objection. A button that holds a project name overflows with a long name and 40 percent longer text.
    - Evidence. "Open Meridian patient portal" is 28 characters, so about 39 after growth, on a 390-wide phone card.
    - Alternative. "Open project" and "Join workspace", with the name in the card title.
    - Severity minor. Verdict CHANGE.

29. Lines 289 to 297, rejected alternatives.
    - Objection. None on rows 2 to 5. Row 3 is right for tasks and does not rule out drafts (item 10).
    - Severity none. Verdict KEEP.

30. Missing flow.
    - Objection. No flow creates scope or milestones, and `ProjectHome` answers "where are we" from them. After flow 1 or 2 the page stays empty until someone types 5 milestones and 9 scope lines by hand.
    - Evidence. Rule 12, rule 3, ruling 20. `_cross-A.md` line 94 ends both first runs on the empty page. Orbit hides milestones in project settings (R04 line 201), so the base gives no fast path.
    - Alternative. Flow 12: the first recorded meeting of a new project proposes milestones and scope lines, each with its quote, and the lead accepts them in the inbox.
    - Severity major. Verdict CHANGE.
