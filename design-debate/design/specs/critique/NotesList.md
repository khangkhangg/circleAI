# Critique of `NotesList.md`

Critic for section B, 2026-12-03. Line numbers are those of `design/specs/NotesList.md`. I opened `web-home.webp`, `web-palette.webp` and `docs-page-with-ai-chat.png`, which the designer did not open. Rulings D6 to D22 are taken as settled.

1. Line 15: the table uses `130px 1fr 190px 150px 230px`.
   - Objection. The fixed columns, gaps and padding add up to 772 px. With the panel open the list is 740 px at 1440, so the "Note" column has less than 0 px. At 1024 without "People" the fixed part is 610 px in a 560 px list. The boards `notes-panel-meeting-1440` and `notes-panel-1024` cannot be drawn as written.
   - Evidence. 130 plus 190 plus 150 plus 230 is 700, plus 4 gaps of 12 px and 24 px of padding. `DESIGN-SYSTEM.md` lines 184 and 185. Line 38 says the text fits "because 'Note' takes the free width".
   - Alternative. With the panel open the row has 3 columns: type icon, title with "When" under it, and "Result". Without the panel, "Type" is the icon plus word at 110 px and "Result" is 180 px.
   - Severity blocker. Verdict CHANGE.

2. Lines 18 and 36: the "Result" cell and the state list.
   - Objection. D15 is missing. A recording whose speakers are not named has items as "Draft, waiting for names", and any member who spoke can tap "This is me". No row state, panel state or board shows that. The row jumps from "Processing" to final counts.
   - Evidence. D15. `FACTS-A.md` line 36: "7 items show as 'Draft, waiting for names'".
   - Alternative. Add the board `notes-waiting-names`. The cell reads "7 drafts, 4 voices to name", and the panel lists the voices with "Play sample" and "This is me".
   - Severity blocker, because it is the first thing a user sees after the first recording. Verdict CHANGE.

3. Lines 20 and 36: the guest's rows and panel.
   - Objection. For Lukas the panel shows "Tasks 7", which includes 4 internal tasks, while `Tasks.md` line 57 shows him only tasks he owns or that are shared. "Open note" leads to the transcript, which D11 forbids. The 2 screens give 2 answers to "what may a guest see".
   - Evidence. D11. `_cross-B.md` lines 31 to 33.
   - Alternative. The guest's panel shows the summary, the decisions, and the tasks that land on him or are shared. It has no "Open note". The lead rules whether the summary itself is shared by default.
   - Severity blocker. Verdict CHANGE.

4. Line 32 and line 34: "More" has "Delete", with a confirm.
   - Objection. The spec does not say who may delete or what happens to the 7 tasks and their proof. Rule 5 needs the quote on every AI task. A 1:1 has 2 owners, and either could remove the other's record.
   - Evidence. Rule 5, rule 19. `COMPONENTS.md` line 411 covers deleting the recording only.
   - Alternative. The recorder, the lead and an admin may delete a note. For a 1:1 only its 2 people may. Tasks stay, and their proof reads "The note was deleted on 3 Dec by Maya Okafor". The dialog says how many tasks keep their words and lose their audio.
   - Severity major. Verdict CHANGE.

5. Line 14 and `FACTS-B.md` line 91: all 6 voice memos show to every member.
   - Objection. No rule or ruling says who sees a voice memo. `PROPOSAL.md` calls it "One person's tasks and ideas". Shown to all 9 members by default, it is private data going to more roles.
   - Evidence. Rule 19. `PROPOSAL.md` line 79.
   - Alternative. A voice memo is private to its author until the author shares it, like a 1:1. Then Maya's count changes, so the lead must rule before the boards are drawn.
   - Severity major. Verdict CHANGE, and a ruling is needed.

6. Line 34: a processing row's panel says "About 6 minutes".
   - Objection. 6 minutes is the sample's number. `PROPOSAL.md` line 15 says all processing times are estimates, and ruling 6 allows the CPU "with slow results". A 42-minute meeting on a CPU can take much longer, and the screen would be wrong on the first day of a self-host buyer.
   - Evidence. `PROPOSAL.md` lines 15 and 27.
   - Alternative. The line shows the step name and the time this server needed for its last recording of similar length. With no history it shows the step name only.
   - Severity major. Verdict CHANGE.

7. Line 50: the backend.
   - Objection. The spec leans on an Orbit docs database for the type and says it is "not verified" whether that can hide a row from an admin. Rule 19 depends on that one point. A reader list on the server is new Rust code in a fork, which R04 line 231 rates hard.
   - Evidence. Rule 19. D12. `PROPOSAL.md` ruling 5.
   - Alternative. Recordings, transcripts and 1:1 notes live in the CircleAI service, which checks the reader. Only docs live in Orbit. The list merges the 2 sources. Then no Orbit admin setting can open a 1:1.
   - Severity major. Verdict CHANGE.

8. Line 44: "Type is a field that filters, where Orbit has no visible type."
   - Objection. True for Orbit pages. An Orbit docs database with a "Type" property gives typed rows that sort and filter, with 8 views. R04 line 221 suggests exactly that. So the edge is not the type field.
   - Evidence. R04 lines 65 and 221. `web-home.webp` shows Orbit faking type in titles, "Interview: Tidal Studio".
   - Alternative. Claim the 2 things that hold: the "Result" column, and a 1:1 that is closed on the server. Concede that Orbit's database sorts and has more views.
   - Severity major, because rule 21 needs a true claim. Verdict CHANGE.

9. Line 14: the chips.
   - Objection. Rule 6 names 6 types, and "Standups" is missing. C10b says a chip with 0 stays ("Overdue 0"). 6 or 7 chips wrap to 2 lines at 1024 (line 38), which is 96 px of filter on touch.
   - Evidence. Rule 6. `COMPONENTS.md` line 223.
   - Alternative. Show the types that have notes, and fold the rest into "More types". Or the lead drops the "0 stays" rule for type chips.
   - Severity minor. Verdict CHANGE.

10. Line 22: no sorting and no search box, and docs sort by edit date.
    - Objection. A doc jumps to the top on every edit (`FACTS-B.md` line 90), so the list reshuffles and Tuesday's meeting moves down. Maya's second job, "what was said last time" with one person, has no people filter.
    - Evidence. Line 5. Notion sorts a table by any property (https://www.notion.com/help/views-filters-and-sorts).
    - Alternative. Recordings and docs sort by their created date. The "People" header opens a menu of members as the one extra filter.
    - Severity minor. Verdict CHANGE.

11. `FACTS-B.md` line 94, shown at line 15: "Daniel, 1 guest speaker".
    - Objection. "Guest" is a role in the product. An interviewee is not a guest of the project.
    - Alternative. "1 outside speaker".
    - Severity minor. Verdict CHANGE.

12. Line 18: "3 decisions, 7 tasks, 3 waiting".
    - Objection. "3 waiting" does not say for whom. Priya reads it and none are hers.
    - Alternative. "3 to decide", and "1 for you" when one waits for the reader.
    - Severity minor. Verdict CHANGE.

13. Line 34: "`Enter` on the marked row opens the note page."
    - Objection. In `Tasks.md` a click opens the panel and no key opens a page. The keyboard way to open the panel here is not stated.
    - Alternative. In every list `Enter` opens the panel and `Shift Enter` opens the page.
    - Severity minor. Verdict CHANGE.

14. Lines 7 and 48: a typed table, and notes kept out of the sidebar tree.
    - Objection. None. `docs-page-with-ai-chat.png` shows Paca's docs as a folder tree with no type and an AI chat layer over the text. Orbit's tree would bury 9 docs under 25 recordings.
    - Severity none. Verdict KEEP.

15. Line 18: a 1:1 row is sent to its 2 people only, and the chip counts follow the reader.
    - Objection. None. Maya's "1:1s 3" and Hana's 0 match D12.
    - Severity none. Verdict KEEP.

## Could a first-time user use it with no help?

After the first recording, no. The user waits for tasks and sees "Processing", then nothing that says names are needed. Item 2 fixes it.

## What the designer got right

- The "Result" cell answers "did the recording turn into tasks yet" in the row.
- Type shows as an icon and a word.
- The failed state says "The recording is safe."
- The panel shows the outcome without leaving the list.
- The rival row names 2 ways the rivals are better and says which screenshot was not opened.
