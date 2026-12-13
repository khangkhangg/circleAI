# Critique of `_cross-B.md`, and problems across section B

Critic for section B, 2026-12-03. Part 1 has objections to the spec `design/specs/_cross-B.md`, by its line numbers. Part 2 has problems that cross specs. R04 and R05 are the research files 04 and 05. Rulings D6 to D22 settle lines 53 to 59 of the spec, so those are not argued.

## Part 1. The spec `_cross-B.md`

1. Line 8: "No B screen opens a record as a full page, except 'Open note'."
   - Objection. None on the rule. Notion's default for table, board, list and timeline is side peek (https://www.notion.com/help/views-filters-and-sorts), and both rivals replace the list (`web-detail.webp`, `task-detail.png`).
   - Severity none. Verdict KEEP.

2. Line 9: "No B screen has a filter builder, a sort control or a saved view."
   - Objection. One chip at a time cannot join 2 questions, such as "mine and overdue". Rule 7 asks for Notion-like database views, and Notion sorts by any property.
   - Evidence. `critique/Tasks.md` item 2. The Notion page above.
   - Alternative. Keep the chips. Add "Mine" as a switch on Tasks and a "People" menu on Notes. Leave sorting out and test it with a user.
   - Severity major. Verdict CHANGE.

3. Line 13: "Acting needs no confirm when Undo exists."
   - Objection. The rule is right, and the parts do not keep it for a person's accept or decline, where Undo ends after 10 seconds.
   - Evidence. `critique/COMPONENTS.md` item 5. D18.
   - Severity major. Verdict CHANGE.

4. Line 12: "The same 6 states."
   - Objection. The set misses the states that the rulings added: drafts that wait for names (D15), "From a private 1:1" (D12), the notice to members during a recording (D13), no milestones yet (D19), and any state at 768 px or 1280 px.
   - Evidence. D12, D13, D15, D19. `critique/DESIGN-SYSTEM.md` items 2 and 4.
   - Severity major. Verdict CHANGE.

5. Lines 27 to 35: what each role sees.
   - Objection. D11 replaces the guest column. "Audio in proof: only when the note is shared with him" conflicts with "Guests never get transcripts or full audio" unless a 10-second clip is allowed. The lead must say whether a guest may play the clip of a quote he may read.
   - Evidence. D11.
   - Severity major. Verdict CHANGE after a ruling.

6. Lines 41 to 49: click counts.
   - Objection. Two rows are unfair. "See project progress: 1 click" is true on the desktop and 2 taps on the iPad, where the project list is behind the rail. "Find what was said about a date" fails when the date was spoken in words (`critique/Shell.md` item 6).
   - Evidence. D4 says tables state the starting screen. `Shell.md` line 36.
   - Alternative. Give each count for 1440 and for 1024.
   - Severity minor. Verdict CHANGE.

7. Lines 61 to 63: "I opened no web page for this section."
   - Objection. The claims about Notion in the specs then had no source. I checked 4 points today and 3 support the designer (side peek, tabs for panels, a lightness difference as a second signal). The fourth does not: Linear's project health is set by a person, not computed.
   - Evidence. https://linear.app/docs/initiative-and-project-updates
   - Severity minor. Verdict KEEP, with the sources added.

## Part 2. Problems across the specs of section B

8. Fixed column widths fail when the panel opens.
   - Evidence. Notes list: 772 px fixed in a 740 px list at 1440 and 610 px in 560 px at 1024. Project home: 64 px for a milestone name at 1024. Tasks: 166 px for a title at 1024. Timeline: 819 px in 740 px. Laptops at 1280 px get a 580 px list.
   - Alternative. Each spec gives 2 column templates, one with the panel and one without, and the design system adds a 1280 row.
   - Severity blocker. Verdict CHANGE.

9. Three pages are linked and not designed.
   - Evidence. "My tasks" (`Shell.md` line 16), "All activity" (`ProjectHome.md` line 19) and "All projects" (`Shell.md` line 40). Rule 11 asks for one activity feed per project, and it has no screen in any section.
   - Alternative. A short spec for "My tasks". "Activity" becomes a fourth project tab that restyles Orbit's activity list. "All projects" opens the palette.
   - Severity blocker for "My tasks", major for the other 2. Verdict CHANGE.

10. The guest sees 3 different amounts on 3 screens.
    - Evidence. Project home shows every decision and the overdue count. The note panel shows all 7 tasks. Tasks shows only his own. C15 links to the transcript. D11 allows less than all of them.
    - Alternative. One rule in the cross file, used by all 4 specs: a guest sees an item when it lands on him, when he said it, or when a member shared it. No guest screen links to a note page.
    - Severity blocker. Verdict CHANGE.

11. The backend sections read as a rewrite of Orbit's server.
    - Evidence. The specs ask for scope records, decision records, date history, source fields, a reader list, counts and transcript search. R04 line 231 rates new server tables hard, and `PROPOSAL.md` rulings 4 and 5 keep the AI in a separate service and the base's tables unchanged.
    - Alternative. Each backend section gets 2 lists, "From the base app" and "From the CircleAI service". Tasks, milestones, statuses, docs, comments and members come from Orbit. Notes, transcripts, proof, proposals, scope, decisions and search over speech come from the service.
    - Severity major. Verdict CHANGE.

12. Collaboration (rule 11) is thin in section B.
    - Evidence. The only shared acts are a comment and a mention in the task panel. A milestone, a decision and a scope line take no comment. Nothing shows that another person is looking at the same task.
    - Alternative. The panel of a milestone and of a proposal gets the same comment box. Presence is left to the doc editor, which the base already has (R04 line 146).
    - Severity major. Verdict CHANGE.

13. Is the AI in the middle (rule 3)?
    - Finding. Yes on Tasks, Notes and the palette. On the project home the AI proposes 1 date change and the rest is counting, which I accept (see `critique/ProjectHome.md` item 12). "Follows up" from rule 3 is version 2 in `PROPOSAL.md`, and the "Slipping" rows have room for a "Ask for a new date" button then.
    - Severity none. Verdict KEEP.

14. Rival claims that the evidence does not carry.
    - Evidence. "7 fixed entries against Paca's 13" (`critique/Shell.md` item 4). "Orbit has no visible type" (`critique/NotesList.md` item 8). Paca's revert of any change is not listed (`critique/Tasks.md` item 10, D20).
    - Where the rival is better. Orbit's timeline, row status control, palette commands and database sorting. Paca's diff and revert on every change, and its "Waiting tasks" list.
    - Where CircleAI's claim holds. A project page, proof on a task, the "Result" column, the privacy line, search over speech and 44 px touch targets exist in neither rival.
    - Severity major. Verdict CHANGE.

15. D5 and D15: tasks before names.
    - Finding. D15 is settled, and I agree with it under rule 3. Section B has not caught up: no badge, no row state and no count rule for drafts. My proposal is that drafts show on the note row, the note panel and the Inbox, and stay out of the Tasks table and every count until names are confirmed.
    - Severity blocker, listed in `critique/NotesList.md` item 2. Verdict CHANGE.

16. The phone boards.
    - Evidence. D22 gives the phone 3 entries: Inbox, Record, My tasks. `ProjectHome.md` and `NotesList.md` each list a 390 board, and the phone has no path to either page.
    - Alternative. Cut `home-phone-390` and `notes-phone-390`, or say that they open only from a link in an email or in the Inbox.
    - Severity minor. Verdict CUT.

## Could a first-time user use these screens with no help?

- Shell on the desktop, project home for Maya, and reading the task table: yes.
- Shell on the iPad: partly, because the rail has icons and a dot.
- Tasks, acting: partly, because status is in the panel and "Undo" is unclear.
- Notes list after the first recording: no, until the "waiting for names" state exists.
- Project home on a new project: no, until D19's milestone step is drawn.

## What the designer got right

- One frame, one row part and one panel part for all 4 screens.
- Proof in 2 sizes, the chip in a row and the full block in the panel.
- Numbers are counts of records, and no model writes a number.
- All contrast ratios and all derived facts are correct.
- No hover-only control, and no card.
- Each spec lists where the rivals are better and what was not verified.
- The cross file found 7 conflicts with sections A and C, and the lead ruled on all of them in D6 to D16.
