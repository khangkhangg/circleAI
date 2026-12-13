# Critique of `Inbox.md`

Critic for section C, 2026-12-03. Line numbers are those of `design/specs/Inbox.md` as read at 05:18. R04 and R05 are the research files 04 and 05.

1. Line 15: "'To decide 3' and 'Applied automatically 4'".
   - Objection. Ruling D16 puts mentions and comments in the Inbox "as a second tab". The spec has no such tab and no sample mention.
   - Evidence. D16. Rule 11. `Shell.md` line 23 removed the bell because "the Inbox is the one list".
   - Alternative. 3 tabs: "To decide 3", "Mentions 1", "Applied by AI 4". "Applied by AI" is the badge's own words and is 8 characters shorter, which matters at 390 px with text 40% longer. `FACTS-C.md` needs a mention count per person.
   - Severity major. Verdict CHANGE.

2. Line 27: "the panel adds 'Moves 1 milestone by 4 days. Launch stays 12 Feb 2027.'"
   - Objection. Ruling D10 says "The date-change row makes no claim about later milestones, because milestones have no links."
   - Alternative. "Moves M3 Booking flow by 4 days." Then the date line from `FACTS-A.md` line 58, "Lukas named Mon 21 Dec. The AI proposes the next day."
   - Severity major. Verdict CHANGE.

3. Line 49: "`inbox-1024-default.html` and `inbox-1024-panel.html`".
   - Objection. Two boards at 1024 mean the panel starts closed there. Ruling D8 says the Inbox "opens with the first row selected and the panel showing", with no width limit.
   - Evidence. D8. `DESIGN-SYSTEM.md` line 185 gives 64 px rail, 560 px list and 400 px panel, which is 1024.
   - Alternative. One 1024 board with the panel open.
   - Severity major. Verdict CHANGE.

4. Line 36: "'Accept task' or 'Accept change' | Primary in the panel, quiet on rows".
   - Objection. With the panel always open, the same 3 buttons are on screen twice. A quiet "Accept task" on row 2 also works while the panel shows the proof of row 1.
   - Evidence. Rule 8 asks for fewer controls. 3 rows with 3 buttons each plus the panel make 12 controls for 3 decisions. Rule 5 puts proof before the decision. Scenario: Daniel taps "Accept task" on a row whose quote he never opened.
   - Alternative. Rows hold the sentence and the quote chip. The panel holds "Accept", "Edit" and "Decline". On the phone the buttons stay on the rows, because the phone has no panel.
   - Severity major. Verdict CHANGE.

5. Line 44: "The accepted row collapses to 'Accepted. Daniel has the task.' with 'Undo' for 10 seconds, then leaves".
   - Objection. After 10 seconds Maya has no place to undo her own accept. The second tab holds only what the AI applied alone.
   - Evidence. `COMPONENTS.md` line 427: "A toast is never the only place for an Undo." WCAG 2.2.1, level A, asks that a time limit can be turned off, adjusted or extended (https://www.w3.org/WAI/WCAG21/Understanding/timing-adjustable.html). Ruling D3 says the person "is told and can undo it", and the spec does not say where Daniel sees that.
   - Alternative. The third tab lists both "Applied by AI" rows and "Accepted by Maya" rows. Each keeps Undo until the end that D18 sets. Daniel's tab shows "Maya accepted this for you" with Undo.
   - Severity major. Verdict CHANGE.

6. Line 44: "The keys are `J`, `K`, `A` and `D`, as in Orbit's lists."
   - Objection. In Orbit `A` opens the assignee menu, and Orbit has no `D`. One-letter keys with no off switch also fail an accessibility rule.
   - Evidence. R04 line 41: "`J`/`K` move in lists, `S` status, `P` priority, `A` assignee", and "Users can rebind them in Account settings". WCAG 2.1.4, level A, asks that a single-letter shortcut can be turned off, remapped or works only on focus (https://www.w3.org/WAI/WCAG21/Understanding/character-key-shortcuts.html). Scenario: a speech-input user says "add a date" and the page accepts and declines rows. The spec also does not say that the keys are off while the cursor is in the "Edit" fields.
   - Alternative. Keep `J` and `K`. Accept is `Enter` on the selected row. Decline has no key. List the keys on Orbit's shortcut page so they can be rebound.
   - Severity major. Verdict CHANGE.

7. Line 29: "The empty text is 'Nothing to decide. The AI applied 4 changes from your last meeting.'" Line 51: "`inbox-1440-empty.html` (Hana)".
   - Objection. The text is false for Hana.
   - Evidence. `FACTS-C.md` line 44: Hana has 0 items and "owns no item". She was not in the meeting (`FACTS.md` line 51).
   - Alternative. Hana's board says "Nothing to decide." Draw the second empty case with Priya: "Nothing to decide. The AI added 1 task for you." with "See it". That matches `PhoneCapture.md` line 48.
   - Severity major. Verdict CHANGE.

8. Line 16: "'Meridian weekly sync · 1 Dec · waiting 2 days'".
   - Objection. Ruling D1 makes the stale proposal the case on the boards, and the design only counts the days. Nothing follows up.
   - Evidence. Rule 3 says the AI "follows up". Item 6 is due 7 Dec, which is 4 days away, and it has waited 2 days. `FACTS-A.md` line 40 has Maya click "Tell Lukas" at 10:50. No section C spec holds that control.
   - Alternative. The group line adds the nearest date, "waiting 2 days · first due in 4 days". One email goes to the decider after 24 hours. Add "Tell Lukas" to the row of a proposal that lands on a guest.
   - Severity major. Verdict CHANGE.

9. Line 18: "3 transcript lines before and after, the clip, and what will change". Line 54: "`inbox-1440-guest.html` (Lukas, 1 row, no Applied tab)".
   - Objection. For a guest the panel would show 6 transcript lines. D11 forbids the transcript.
   - Alternative. The guest's panel shows the quote line, the clip and what will change.
   - Severity major. Verdict CHANGE.

10. Line 17: "A plain sentence, a quote chip and visible buttons".
    - Objection. A proposal from a 1:1 that lands on a third person has no quote to show (D12). The row has no state for it, so Tomás must accept without proof.
    - Evidence. `FACTS-A.md` line 100: "From a private 1:1".
    - Alternative. The row shows "From a private 1:1 of Maya and Priya" in place of the chip. The panel shows what will change and no lines.
    - Severity major. Verdict CHANGE.

11. No line: drafts.
    - Objection. Ruling D15 makes items appear at once as "Draft, waiting for names". The Inbox does not say where the recorder sees them.
    - Evidence. `FACTS-A.md` line 38: at 10:48 there are 7 drafts, and Maya's next call is at 11:00. Without a row she has no reason to open the note.
    - Alternative. One row in "To decide" for the recorder: "Name 4 speakers: Meridian weekly sync, 7 drafts wait". It counts in the sidebar number.
    - Severity major. Verdict CHANGE.

12. Line 37: "'Edit' | Button | Opens owner and due date fields in the panel".
    - Objection. A wrong title cannot be fixed. Line 75 admits that Paca shows more fields.
    - Evidence. Scenario: the AI writes "Review accessibility of the booking form" and Maya meant the mobile form only. She must decline and make the task by hand, and the task then has no quote (rule 5).
    - Alternative. The title is a third field in "Edit".
    - Severity minor. Verdict CHANGE.

13. Line 63: "When Daniel accepts item 5 first, Maya's row leaves and her count drops to 2."
    - Objection. A row that leaves without a word while Maya reads its proof looks like a fault.
    - Alternative. The row turns into "Daniel accepted this" for the same time as her own accept, then leaves.
    - Severity minor. Verdict CHANGE.

14. Line 71: "its nearest file is `activity-diff-dialog.png`, a diff with Revert". Line 73: "A meeting costs 3 accept clicks".
    - Objection. Two rival facts are off. I opened the image. It shows "Description change diff" with removed and added lines and a close button, and no Revert button. Ruling D20 says Paca's revert sits on the open task. Ruling D4 counts the Inbox as 4 clicks.
    - Evidence. I also opened `ipad-07-activity.png`. Its rows read "Jon Ruiz · A task was assigned to you." They name the person who assigned and not the task, so the claim in line 73 is fair.
    - Alternative. Write "a diff, with Revert on the open task (D20)" and "4 clicks (3 by Maya, 1 by Lukas)".
    - Severity minor. Verdict CHANGE.

15. Line 16, group line.
    - Objection. The line names the meeting and not the project. Maya runs 1 to 3 projects (`PERSONAS.md`).
    - Alternative. "Meridian patient portal · Meridian weekly sync · 1 Dec".
    - Severity minor. Verdict CHANGE.

16. Line 44: "After an accept the next row is selected".
    - Objection. The spec does not say where keyboard focus goes after the last row, or that the result is read out.
    - Evidence. Rule 17 covers contrast and colour only, and the critic brief adds focus and keyboard.
    - Alternative. Focus moves to the next row, or to the empty text. "Accepted. Daniel has the task." is a live region.
    - Severity minor. Verdict CHANGE.

## What the designer got right

- The first row selected with its proof on screen (line 9). D8 confirmed it.
- No "Accept all" (line 44), backed by the Asana source in R03 line 36.
- No filters, sort or snooze (line 21). About 3 rows per meeting need none.
- Row sentences name the task, the person and the date in plain words (lines 25 to 27).
- Proposals in a page and not in a 416 px popover (line 79).
- The row for a person who has the same proposal as the lead (line 63) is the right case to cover.
