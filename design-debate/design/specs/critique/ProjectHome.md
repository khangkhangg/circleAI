# Critique of `ProjectHome.md`

Critic for section B, 2026-12-03. Line numbers are those of `design/specs/ProjectHome.md`. I opened `web-home.webp` and `home-dashboard-project-list.png`. Both confirm that neither rival has a project page. Rulings D6 to D22 are taken as settled.

1. Line 13: the badge "At risk" and the sentence "M3 Booking flow has 2 tasks overdue and 1 blocked".
   - Objection. No rule says when a project is "At risk" or "On track". `_cross-B.md` line 14 says no model writes a status sentence, so code must. Without a stated rule the headline of the page is made up, and line 36 "the badge is computed again" has nothing to compute.
   - Evidence. Rule 12 and rule 18. Linear lets a person pick it: "Select a health indicator—On track, At risk, or Off track" (https://linear.app/docs/initiative-and-project-updates).
   - Alternative. Write the rule in the spec. For example, a milestone is "At risk" when it has an overdue or blocked task, or when open tasks exceed the working days left. The project takes the worst state of its open milestones. The lead may set the badge by hand, and then it reads "Set by Maya, 3 Dec".
   - Severity blocker. Verdict CHANGE.

2. Lines 13 to 19: 7 sections.
   - Objection. The same fact shows up to 4 times. The M3 date change is in the M3 row, in section 3 and in section 7. Overdue work is in sections 1, 4 and 7. Decisions are section 6 and a line in section 7. Scope changes are in sections 5 and 7.
   - Evidence. Rule 8. `FACTS-B.md` lines 59 to 66 list section 7, and 5 of its 6 lines repeat a section above.
   - Alternative. Cut section 6 as its own block and cut the counts from section 7. Section 7 becomes "Since the last meeting" with the 3 decisions and the 1 scope change as rows with quote chips. That leaves 6 sections and each fact once below the status line.
   - Severity major. Verdict CHANGE.

3. Line 17: scope is section 5.
   - Objection. Rule 12 names scope beside progress, and Lukas's job is "Show me scope and progress". Scope is below the first screenful for both readers.
   - Evidence. Rule 12. `PERSONAS.md` line 10. My sum of the heights puts section 5 at about 900 px down at 1440.
   - Alternative. Add a third line to the status block: "Scope: 6 in, 3 out, 2 changed", which jumps to the section.
   - Severity major. Verdict CHANGE.

4. Line 7: sections 1 to 3 "fit in 768 px at 1024".
   - Objection. My sum with 48 px rows and 44 px buttons is about 680 px. Safari's bars take part of the 768, and the recording bar takes 56 more. Maya records on that iPad, so the waiting change drops under the fold in the one moment the persona table names.
   - Evidence. D7. `PERSONAS.md` line 7. I did not measure Safari's bars.
   - Alternative. On the iPad the M1 and M2 rows fold into 1 row, "2 done", which saves 96 px. Add the board `home-recording-1024`.
   - Severity major. Verdict CHANGE.

5. Line 36: "A click on any row opens the 440 px panel on the right."
   - Objection. At 1024 the page column is then 560 px. The C30 row fixes 496 px in columns, gaps and padding, so a milestone name gets 64 px. "M4 Records and messaging" cannot fit in 2 lines there. The 3 scope lists side by side get about 170 px each.
   - Evidence. `COMPONENTS.md` line 531. 96 plus 200 plus 140 plus 36 plus 24 is 496.
   - Alternative. Under 700 px of column the bar column drops and the count stays, and the scope lists stack. Add the board `home-panel-1024`.
   - Severity major. Verdict CHANGE.

6. Line 54 and line 15: what Lukas sees.
   - Objection. Three leaks against D11. The status line tells the client "2 tasks overdue and 1 blocked", while section 4 is hidden "because they name internal work". Section 6 lists every decision, and D11 keeps a meeting with no guest speaker internal. Each quote chip opens C15, whose note link opens the transcript.
   - Evidence. D11: "A meeting with no guest speaker stays internal until a member shares an item" and "Guests never get transcripts".
   - Alternative. For a guest the status line shows the counts and the launch date, and the second sentence is cut. Sections 5 and 6 show items from meetings he spoke in or items shared with him. The note name in C15 is plain text. Maya gets "View as guest" in the "More" menu.
   - Severity blocker. Verdict CHANGE.

7. Line 38: `home-empty` says "Record a meeting or add a task, and this page fills in."
   - Objection. D19 says a new project asks for milestones and the AI proposes scope lines from the first meeting. The spec has no state with tasks and no milestones, and no place for a proposed scope line. "Edit milestones" hides behind an icon button (line 34).
   - Evidence. D19. `critique/_cross-A.md` item 11 made the same point.
   - Alternative. Add `home-no-milestones` with the button "Add milestones" in section 2. A proposed scope line is a C16 row in section 3, "Add to scope: SMS reminders".
   - Severity major. Verdict CHANGE.

8. Line 36: after "Accept change" the row shows for 10 seconds.
   - Objection. See `critique/COMPONENTS.md` item 5. After 10 seconds Maya cannot undo a moved milestone from this page.
   - Alternative. The row stays until she leaves, and the milestone panel's history has "Undo change".
   - Severity major. Verdict CHANGE.

9. Line 18: section 6 has "3 rows".
   - Objection. The spec does not say which decisions show in month 4, when the project has 60.
   - Evidence. Brief: 500 rows. Line 40 covers 500 slipping tasks only.
   - Alternative. Moot if item 2 is taken. If not, show the 3 newest and "All decisions", which opens the palette group.
   - Severity minor. Verdict CHANGE.

10. Line 19: the link "All activity".
    - Objection. No spec draws the activity page, and rule 11 asks for one feed per project.
    - Evidence. A search of `design/specs` finds no activity screen.
    - Alternative. See `critique/_cross-B.md` item 9.
    - Severity major. Verdict CHANGE.

11. Line 15: section 3 is third.
    - Objection. Rule 20 says the first screenful is the one decision. It is, at 1440. I looked for a reason to move it to the top and found none: the status line gives the reason to accept or decline.
    - Severity none. Verdict KEEP.

12. Line 7 and line 50: counts first, and no model-written status paragraph.
    - Objection. I tested this against rule 3. The AI is still in the middle: 4 of the 8 open M3 tasks and the waiting change came from it. A sentence that nobody can check would add risk and no fact.
    - Severity none. Verdict KEEP.

13. Line 21 and line 46: rows replace Paca's 4 stat cards, and "The page exists".
    - Objection. None. `home-dashboard-project-list.png` shows 4 cards with 1 number each. `web-home.webp` is a personal page.
    - Severity none. Verdict KEEP.

## Could a first-time user use it with no help?

Maya, yes. Hana on a new project, no: the empty page does not say how to add a milestone. Lukas, yes after item 6.

## Backend

Line 52 asks Orbit's server for scope items, decisions and date history. R04 line 231 rates new server tables as hard (Rust, 233 migrations, 2 databases). `PROPOSAL.md` ruling 5 says to add tables without changing the base. So these 3 records belong in the CircleAI service, and the page joins them with Orbit's milestone counts, which the API already returns (R04 line 232). The spec should say that.

## What the designer got right

- The page answers rule 12 with arithmetic that a reader can check.
- Milestones are on the page, where Orbit hides them in project settings.
- The waiting change can be settled on the page, with the quote beside it.
- The rival row says Paca's "Waiting tasks" list is better at stale work.
- Section 3 changes to "Waiting on you" for the guest.
