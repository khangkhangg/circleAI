# Critique of `FACTS-B.md`

Critic for section B, 2026-12-03. Line numbers are those of `design/specs/FACTS-B.md`. I recomputed each derived row with a script.

1. Line 26: "The boards keep that state", which is "Not started" for M4.
   - Objection. D10 changed it. M4 is "Started", and `FACTS.md` line 35 now says so.
   - Evidence. D10.
   - Alternative. Delete the paragraph. Add "Started" and "Not started" to the C12 badge table, which has neither.
   - Severity major. Verdict CHANGE.

2. Lines 103 to 104, section 8: the quote times.
   - Objection. The section is out of date, and the files still disagree. D9 says item 1 is at 10:06 and that section C's times win. `FACTS-C.md` line 20 on disk says 10:14. Line 104 says `FACTS-C.md` has 10:22, 10:24 and 10:31 for decision 1, and the file on disk has 10:19, 10:31 and 10:35.
   - Evidence. `FACTS-C.md` lines 20, 22, 24 and 30. `FACTS-A.md` line 62 already follows D9.
   - Alternative. The lead fixes `FACTS-C.md` line 20 to 10:06, or changes D9. Then section 8 is deleted.
   - Severity blocker, because rule 18 fails on the proof block, which is the product's main claim. Verdict CHANGE.

3. `ProjectHome.md` lines 18 and 42: decision 1 has the chip "Lukas, 10:31", cited to `FACTS-C.md`.
   - Objection. `FACTS-C.md` line 30 puts decision 1 at 10:35. 10:31 is Maya's question to Lukas for item 6.
   - Evidence. `FACTS-C.md` lines 24 and 30.
   - Alternative. The chip reads "Lukas, 10:35".
   - Severity major. Verdict CHANGE.

4. Lines 82 to 84: Maya sees 33 notes, including all 6 voice memos.
   - Objection. The count rests on voice memos being open to all members, which no ruling says. See `critique/NotesList.md` item 5.
   - Severity major. Verdict CHANGE after a ruling.

5. Line 84: Lukas sees 4 meeting notes and 2 docs.
   - Objection. D11 now settles what a guest sees, and it says no transcripts. The line should say that his 4 rows open a panel and no note page.
   - Evidence. D11.
   - Severity minor. Verdict CHANGE.

6. Line 93: the 1:1 "Maya and Priya" produced "2 tasks".
   - Objection. The 2 tasks are not named, and no board shows what Tomás sees for them. D12 needs that case drawn.
   - Evidence. D12. `FACTS-A.md` line 99.
   - Alternative. Name the 2 tasks and put 1 of them in M4, so that `tasks-proof-private` has a real row.
   - Severity major. Verdict CHANGE.

7. Line 94: "1 guest speaker".
   - Objection. See `critique/NotesList.md` item 11.
   - Severity minor. Verdict CHANGE.

8. Lines 9 to 15, 21 to 24, 32 to 39, 49 to 53 and 72 to 78.
   - Objection. None. 35 open, 8 plus 18 plus 9, 71 days, 15 days, 117 days, "overdue 3 days" and "overdue 2 days", the weekdays, the 5 slipping tasks, the 33 notes and the bar dates all check out. The split at lines 21 to 24 matches D10.
   - Severity none. Verdict KEEP.

## What the designer got right

- Each row is marked derived or new, with its arithmetic.
- The file found the M4 state conflict and the quote-time conflict before the lead ruled on them.
- The processing row is kept out of every count.
