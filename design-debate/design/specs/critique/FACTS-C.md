# Critique of `FACTS-C.md`

Critic for section C, 2026-12-03. Line numbers are those of `design/specs/FACTS-C.md` as read at 05:18.

1. Line 20: "| 1 | 10:14 | Priya | ...".
   - Objection. Ruling D9 says "Item 1 is at 10:06".
   - Evidence. D9. `FACTS-A.md` line 62 and `COMPONENTS.md` line 293 both use 10:06. `_cross-C.md` line 50 asks section B to change to 10:14, which is the opposite of the ruling. D9 also says "Section C's quote times win", so its 2 sentences pull apart. The lead should confirm, and until then 10:06 stands.
   - Alternative. Set item 1 to 10:06 and move its row to the top of the table. No other time clashes with it.
   - Severity major. Verdict CHANGE.

2. Line 46: "M4, M5 and the launch target of 2027-02-12 do not move."
   - Objection. Ruling D10 says the date-change row "makes no claim about later milestones, because milestones have no links".
   - Alternative. Cut the sentence. Keep "Item 7 moves 1 milestone by 4 days." The count is right, because 18 Dec to 22 Dec is 4 days.
   - Severity major. Verdict CUT.

3. Line 32: "Lukas asked to move the Booking flow milestone to 22 Dec".
   - Objection. Lukas did not ask for 22 Dec. The summary puts the AI's own step into his mouth.
   - Evidence. `FACTS.md` line 66 has his words: "Our staff can't test before the twenty-first". `FACTS-A.md` line 58: "Lukas named Mon 21 Dec. The AI proposes the next day." Rule 5 ties every claim to a quote. The summary also leaves out decision 1, the scope change, which is the one a lead most needs.
   - Alternative. "Lukas said clinic staff cannot test before 21 Dec, so the AI proposes 22 Dec for Booking flow. The team moved insurance card upload to phase 2 and agreed that the staff test runs on staging."
   - Severity major. Verdict CHANGE.

4. Line 10: "Audio is deleted after 30 days, on 2026-12-31. The transcript and the quotes stay."
   - Objection. Ruling D18 says the 10-second proof clips stay too.
   - Alternative. Add "The 7 task clips and 3 decision clips stay, unless the admin picks 'Delete clips too'." The date is right, because 1 Dec plus 30 days is 31 Dec.
   - Severity major. Verdict CHANGE.

5. Lines 38 to 44, inbox counts.
   - Objection. Rulings D16 and D18 add a Mentions tab and a Declined list. The facts have no mention and no declined item, so 2 builders will invent different ones.
   - Alternative. Add one mention for Maya, with its author, time and text. State that the sample has 0 declined items, or add one.
   - Severity major. Verdict CHANGE.

6. Line 52: "The audit log shows 6 rows for the weekly sync".
   - Objection. The page shows the latest 6 rows on Thu 3 Dec at 09:00. Later events exist in the facts.
   - Evidence. `FACTS-A.md` line 40: at 10:50 Maya clicks "Tell Lukas", and Lukas gets an email. 4 emails went out at 10:49 (line 39).
   - Alternative. Make the 6 rows the last 6 by time, which include the share with a guest at 10:50.
   - Severity minor. Verdict CHANGE.

7. Line 8: "File size 10.1 MB, which is 42 minutes at 32 kbit per second."
   - Objection. The sum is right for 1 sound channel (2,520 seconds at 4,000 bytes is 10.08 MB). Ruling D2 depends on the microphone and the tab arriving "as separate channels", which doubles the size at the same rate.
   - Alternative. State 2 channels and 20.2 MB, or state that 32 kbit covers both.
   - Severity minor. Verdict CHANGE.

8. Line 44: "| Hana | 0 | she leads no project and owns no item |".
   - Objection. The fact is fine. `Inbox.md` line 29 contradicts it with "The AI applied 4 changes from your last meeting" on Hana's board.
   - Alternative. Add a column "Applied by AI, seen by this person": Maya 4, Priya 1, Daniel 1, Tomás 1, Lukas 0, Hana 0.
   - Severity minor. Verdict CHANGE.

## What the designer got right

- Every spoken date resolves to the due date in `FACTS.md`. I checked all 6 against Tuesday 1 Dec: "on Thursday" is 3 Dec, "by Friday" 4 Dec, "by Monday" 7 Dec, "by next Tuesday" 8 Dec, "Wednesday next week" 9 Dec and "next Thursday" 10 Dec.
- The quote times are in order and inside 10:00 to 10:42.
- Decision 3 at 10:15 comes one minute before the task it leads to at 10:16.
- The per-person counts follow from who decides each proposal (Maya 3, Daniel 1, Lukas 1).
- The phone memo is "not saved yet", so it changes no count.
- Model names stay as placeholders until the speech test.
