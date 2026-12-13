# Critique of `FACTS-A.md`

Critic for section A, 2026-12-03. Line numbers are lines of `design/specs/FACTS-A.md`.

1. Lines 9 to 24, the weekday table, and lines 32 to 36.
   - Objection. None. I checked all 16 weekdays from Thursday 2026-12-03, and each is right. 10:48, 8 open tasks, 15 days, 19 days and 2 days are right.
   - Severity none. Verdict KEEP.

2. Line 67: "Journeys that reach Friday 2026-12-04 keep the Thursday counts (41 of 76 done, 54%)."
   - Objection. `Journeys.md` line 44 raises the M3 count by 1 on Friday. `Journeys.md` line 17 shows Thursday counts on Monday 2026-11-30.
   - Evidence. Rule 18. 42 of 76 is 55%.
   - Alternative. Add 3 facts: which milestone holds tasks 1 to 6, whether the 76 includes the 4 applied tasks, and the Friday counts if any board shows Friday.
   - Severity major. Verdict CHANGE.

3. Line 33: "Speakers Maya had to name | 4... Her own voice came from her microphone".
   - Objection. D2 allows this only when microphone and tab audio arrive as separate channels. With laptop speakers her microphone also hears the other 4.
   - Evidence. D2. `Flows.md` line 303.
   - Alternative. Add "Maya wore headphones". Add the room case: 5 voices to name.
   - Severity minor. Verdict CHANGE.

4. Line 45: "Daniel, can you review the booking form for accessibility by next Thursday?" with due date 2026-12-10.
   - Objection. Said on a Tuesday, "next Thursday" can mean 2026-12-03 or 2026-12-10. The sample picks one and hides the choice.
   - Evidence. Ruling 9: code resolves dates. Rule 5.
   - Alternative. Keep the quote. The proposal row shows "next Thursday: Thu 10 Dec" with "Edit". That is a useful state board.
   - Severity minor. Verdict CHANGE.

5. Line 54 and `FACTS.md` lines 64 to 66: item 7 moves M3 to 2026-12-22, and the quote says "before the twenty-first".
   - Objection. No fact says why the AI chose the 22nd.
   - Evidence. Rule 5.
   - Alternative. Add 1 row: "22 Dec is 1 day after the date Lukas named." `FACTS.md` is the lead's file.
   - Severity major. Verdict CHANGE.

6. Lines 50 to 54, who decides.
   - Objection. None. It matches D3.
   - Severity none. Verdict KEEP.

7. Missing facts.
   - Objection. The file has no clock time for the 2 Thursday visits, no sample 1:1, and no fact for how Lukas learns that task 6 waits.
   - Evidence. Critique of `Journeys.md` items 3 and 12, and `_cross-A.md` item 13. `FACTS.md` line 46 has 4 one-to-ones and no detail.
   - Alternative. Add: Lukas visits at 09:10, Maya decides at 14:00. Add 1 one-to-one, Maya and Priya, with 1 task Priya took for herself.
   - Severity major. Verdict CHANGE.

8. Line 32: "Processing finished | 10:48".
   - Objection. 42 minutes in 6 minutes on a server with local models has no source.
   - Evidence. Ruling 6 starts without a GPU. R03 line 94 found no speed figure.
   - Alternative. Keep 6 minutes as sample data. Add a second sample, "58 minutes on a server with no GPU", for the slow state of `MeetingNote`.
   - Severity minor. Verdict CHANGE. `FACTS.md` is the lead's file.
