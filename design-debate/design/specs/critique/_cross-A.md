# Critique of `_cross-A.md`, and problems across section A

Critic for section A, 2026-12-03. Part 1 has objections to the spec `design/specs/_cross-A.md`, by its line numbers. Part 2 has problems that cross specs. R03, R04 and R05 are the research files 03, 04 and 05.

## Part 1. The spec `_cross-A.md`

1. Lines 16 to 24: "Use these 5 words on every screen."
   - Objection. The section itself uses more than 5. Flow 6 has "items wait for speaker names", flow 7 has "Reject", and the guest has "Confirm" and "Not mine". Section C uses "Applied by AI", "AI proposes" and "Waits for speaker check".
   - Evidence. `Flows.md` lines 177, 190 and 281. `_cross-C.md` line 13.
   - Alternative. One table with 6 states: Draft, Applied by AI, Proposed, Accepted, Declined, Undone. "Applied by AI" is 13 characters against 21, which matters in a 560-pixel list at 1024, and it names the AI (rule 3).
   - Severity major. Verdict CHANGE.

2. Line 23: "Declined | A person said no | Nobody."
   - Objection. A wrong tap on "Accept" has "Undo", and a wrong tap on "Reject" is final.
   - Evidence. Rule 10 puts both buttons on an iPad row. Rule 4 asks for changes that can be undone.
   - Alternative. Declined has "Undo" for the same person, like Accepted.
   - Severity major. Verdict CHANGE.

3. Line 22: "Accepted | ... | The same person, with 'Undo'."
   - Objection. D3 says the person a lead accepted for "is told and can undo it". The table lets only the lead undo.
   - Evidence. D3.
   - Alternative. "The person who accepted, or the task's owner."
   - Severity minor. Verdict CHANGE.

4. Line 32: "Clicking the quote plays 10 seconds and scrolls the transcript in the side panel."
   - Objection. The line fails in 3 cases. A guest has no transcript. A task from a 1:1 would show its quote to the whole project. After the deletion timer no clip exists.
   - Evidence. Line 53 of the same file. Rule 19. `Personas.md` line 159. Scenario: Maya taps a quote on her iPad in a meeting and 10 seconds of audio play aloud.
   - Alternative. The quote opens the transcript without sound. A separate play button plays the clip. People outside a 1:1 see "From a 1:1" and no quote. After deletion the line reads "Audio deleted on [date]".
   - Severity blocker for the 1:1 case. Verdict CHANGE.

5. Lines 50 to 56: what a guest sees, ending "This rule needs no setting".
   - Objection. The guest sees all "decisions and tasks of that project". A project holds internal meetings too. Their decisions and task titles reach the client with the label "From a team meeting".
   - Evidence. Rule 19. Scenario: the studio holds an internal sync in Meridian and decides "do not tell the clinic about the 2-week overrun yet". It is decision 4 on Lukas's page. `Personas.md` line 191 cites this kind of leak as Lukas's first fear. Section C already added a "Share transcript with guests" switch (`MeetingNote.md` line 36), so "no setting" is not true across sections. A wrongly named voice also gives a guest the quotes and clips of a meeting he was not in.
   - Alternative. A meeting with no guest among its named speakers is internal. Its tasks and decisions stay hidden from guests until a member shares the item. "Confirm names" states the result: "Lukas will see 3 items from this meeting."
   - Severity blocker. Verdict CHANGE.

6. Lines 62 and 64: "'Record' | Header, every page" and "'Inbox' with a count | Sidebar".
   - Objection. Orbit has no global header, and it already has an Activity inbox. The design adds a header and a second inbox.
   - Evidence. R04 line 13: "no global top header". R04 lines 152 and 195. Section C puts Record "in the sidebar under Search" (`Record.md` line 9). `Personas.md` line 115 lists "a second inbox" as a reason Priya leaves. Rules 8 and 14.
   - Alternative. Record goes in the sidebar. Proposals become the first 2 tabs of the base app's Activity page: "To decide" and "Applied by AI", then All, Unread and Mentions.
   - Severity major. Verdict CHANGE.

7. Line 68: "Automatic items do not add to it after they are seen."
   - Objection. So they add to it before they are seen, and the count means 2 things.
   - Alternative. The number counts decisions only. A dot marks unseen automatic items.
   - Severity minor. Verdict CHANGE.

8. Lines 72 to 74: one notice per meeting, and nothing outside the workspace "without a member's click".
   - Objection. One notice per meeting is right. The section names no channel, and no flow has the member's click that tells a guest.
   - Evidence. `Journeys.md` critique items 12, and `Personas.md` critique item 8.
   - Alternative. Email in version 1. A "Tell Lukas" button on the note.
   - Severity major. Verdict CHANGE.

9. Line 10: "Member | `Inbox` | Is this mine".
   - Objection. On most days a member's inbox is empty, so the first screenful is "Nothing needs your decision".
   - Evidence. Rule 20. `Personas.md` line 86: "See her own tasks in one list, newest from meetings on top." Orbit's Home shows my week (R04 line 181).
   - Alternative. A member lands on "My tasks", with new items from meetings on top and their "Undo".
   - Severity major. Verdict CHANGE.

10. Line 90: "Dates read 'Fri 18 Dec' in rows".
    - Objection. Rule 1 sells worldwide, and a reader in the United States expects "Fri, Dec 18".
    - Evidence. Rule 1. Orbit's own screenshots use "Fri, Oct 30" (`web-home.webp`).
    - Alternative. Format dates by the reader's locale. Boards show the British form as the sample.
    - Severity minor. Verdict CHANGE.

11. Line 94: the empty `ProjectHome` with 1 primary button, no sample data and no tour.
    - Objection. None on the button. The page stays empty of milestones and scope after the first meeting (see `Flows.md` critique item 30).
    - Severity none for the empty state. Verdict KEEP.

12. Lines 82 to 88, the word table, and line 98, the click rule.
    - Objection. None, apart from item 1. D4 now governs counts.
    - Severity none. Verdict KEEP.

## Part 2. Problems across the specs of section A

13. The 1:1 note has no journey and no flow.
    - Evidence. `FACTS.md` line 46 has 4 one-to-ones. PROPOSAL lists 1:1 as 1 of 3 templates in version 1. The role table at `Personas.md` line 232 is the only mention. Rule 19 cannot be tested without a sample.
    - Alternative. Add 1 sample 1:1 to `FACTS-A.md` and 1 stage to Priya's journey. State who sees the task, the quote and the proposal row.
    - Severity blocker.

14. The same number differs between files.
    - Evidence. Undo is 1 tap, 2 taps and 2 clicks (`Journeys.md` lines 42 and 48, `Flows.md` line 223). Naming 4 voices is 4 taps in section A and 8 in section C. Friday's count is "up by 1" and "kept" (`Journeys.md` line 44, `FACTS-A.md` line 67).
    - Alternative. `FACTS-A.md` holds each count once, and the other files cite it.
    - Severity major.

15. Rival claims that the evidence does not carry.
    - Evidence. Orbit's reusable invite link, Paca's revert on the open task, and Orbit's guest role (critique of `Flows.md` items 1 and 2, `Journeys.md` item 7).
    - Where the rival is better. Orbit invites a team with no mail server in 3 clicks. Paca reverts any change by any person. Orbit's task entry by keyboard is faster than any CircleAI path for a task nobody said aloud.
    - Where CircleAI's claim holds. Recording, the proposals inbox, proof on a task, and a project page do not exist in either rival (R04 lines 208 to 213, R05 lines 125 to 128).
    - Severity major.

16. The recorder is a single point of failure in 3 places.
    - Evidence. Only the recorder names voices, only the recorder sees that the note is ready, and only the recorder's screen shows the recording.
    - Alternative. Critique of `Flows.md` item 10 and `Journeys.md` item 4.
    - Severity major.

17. Could a first-time user use these flows with no help?
    - Flow 2, 3, 7, 9 and 10: yes.
    - Flow 4: no, when the browser cannot share tab audio or the share has no sound.
    - Flow 6: mostly. The first meeting has no "last week's names", and the step does not say why names are needed. Add 1 line: "Tasks are given to the person who spoke."
    - Flow 11 for Lukas: yes on the first visit, and no way back in if he forgets the password.

## What the designer got right

- Every persona fear names its source and marks snippets and assumptions.
- The click table says where CircleAI is not better (flow 10, flow 2, Notion on flow 4).
- No task is applied before a person names the speaker. Guessed owners would break rule 4.
- One notice per meeting per person.
- The empty project page has 1 primary button and no tour.
- The self-host data check blocks recording until both models are ready, and keeps the remote endpoint out of first run.
- The accepted row stays with "Undo" for the visit, with no timer.
- Duplicate proposals read "Update that task".
- The proposed date shows on the milestone row beside the old date, and the date changes only on accept.
- All weekdays and day counts in `FACTS-A.md` are correct. I checked each one.
