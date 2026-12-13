# Critique of `Shell.md`

Critic for section B, 2026-12-03. Line numbers are those of `design/specs/Shell.md`. I opened `web-home.webp`, `web-palette.webp`, `web-list.webp` and `board-sprint-sidebar-shell.png`. Rulings D6 to D22 are taken as settled, so the Record place, the missing bell and the phone bar are not argued.

1. Line 7: "Sign-in lands on the Inbox when its count is above 0, and on the last project when it is 0."
   - Objection. Priya's inbox is 0 on most days, so she lands on a project. Line 50 rejects a project home as the landing page "because Priya works across projects". The spec does the thing it rejects. The guest's landing page is not stated.
   - Evidence. `FACTS-C.md` line 43: Priya has 0 to decide. `PERSONAS.md` line 8: "Tell me what I owe". `critique/_cross-A.md` item 9 asked for the same change.
   - Alternative. With an inbox of 0 a member lands on "My tasks". A guest lands on the project home (D11).
   - Severity major. Verdict CHANGE.

2. Line 16: "My tasks 8" in the sidebar.
   - Objection. No spec in any section draws the "My tasks" screen. It is Priya's daily screen and 1 of the 3 phone entries in D22. `Tasks.md` is one project with a "Mine 5" chip, which is a different list.
   - Evidence. A search of `design/specs` finds "My tasks" named in 7 files and specified in none.
   - Alternative. Add a short spec: the `Tasks.md` table across projects, grouped by project, with new items from meetings on top.
   - Severity blocker, because a sidebar entry opens an undesigned page. Verdict CHANGE.

3. Line 33 and line 36: at 1024 the sidebar is a 64 px rail.
   - Objection. The spec does not say what the rail holds for the 4 projects. The design system bans colour per project and emoji, so 4 projects are 4 equal icons. The doc tree is not reachable without the overlay.
   - Evidence. `DESIGN-SYSTEM.md` line 155. Rule 9. Switching project on the iPad is 2 taps and a layer, against 1 click on the desktop.
   - Alternative. See `critique/DESIGN-SYSTEM.md` item 3: open sidebar at 224 px until a panel opens. In the rail, 1 "Projects" icon opens the list.
   - Severity major. Verdict CHANGE.

4. Line 46: "It has 7 fixed entries against Paca's 13."
   - Objection. The 7 counts sections and the 13 counts rows. Counted as rows, the CircleAI sidebar has Search, Record, Inbox, My tasks, 4 projects, New project, the privacy line, Settings and the user, which is 12, plus up to 9 tree rows.
   - Evidence. Lines 13 to 18. `board-sprint-sidebar-shell.png` shows 9 Paca rows in a project. `web-home.webp` shows 8 Orbit rows plus search, workspace and user.
   - Alternative. Drop the count. The true claim is that no entry is for developers and none changes per area.
   - Severity major, because rule 21 needs a true claim. Verdict CHANGE.

5. Line 14 and line 36: the palette job is "Find anything, run a command", and its groups are "Go to, Tasks, Notes, Said in meetings".
   - Objection. No group holds a command. Orbit's palette lists commands with their keys beside page results with a snippet and a "Private" mark. The rival row at line 48 concedes only key rebinding.
   - Evidence. `web-palette.webp`: "Go to Tasks", "G T", then pages with snippets.
   - Alternative. Add 3 commands to "Go to": "Record a meeting", "New task", "New note". Say in the rival row that Orbit's palette is better at commands.
   - Severity minor. Verdict CHANGE.

6. Line 52 and `_cross-B.md` line 47: "Find what was said about a date: `Ctrl K`, type, `Enter`."
   - Objection. People say dates in words. Lukas said "the eighteenth". Maya types "18 Dec" and a text search finds nothing. The flow that the cross file counts as a win fails on its own sample.
   - Evidence. `FACTS.md` line 66. `COMPONENTS.md` line 506 bolds "eighteenth". `PROPOSAL.md` ruling 9 says code resolves dates.
   - Alternative. The index stores the resolved date beside each transcript line, and the search matches a typed date against it.
   - Severity major. Verdict CHANGE.

7. Line 38: `shell-error` says "Your last changes are saved here and will be sent."
   - Objection. That promises an offline queue. R04 line 248 says Orbit's offline behaviour is unknown. A lost comment after this sentence costs trust.
   - Evidence. Rule 2 asks that claims show in the product, and ruling 16 says "provable, not promised".
   - Alternative. "CircleAI cannot reach your server. Changes are paused until it is back." Keep the first text only after a test proves the queue.
   - Severity major. Verdict CHANGE.

8. Line 54: a guest sees sections 2, 4, 5 and the user row.
   - Objection. The guest loses the privacy line. Lukas is the client whose voice is recorded, and rule 2 sells on showing where data goes.
   - Evidence. Rule 2. `PERSONAS.md` line 10.
   - Alternative. A guest sees the privacy line as text with no link to settings.
   - Severity major. Verdict CHANGE.

9. Line 16: "Inbox 3".
   - Objection. D16 puts mentions and comments in the Inbox as a second tab. The spec does not say whether an unread mention adds to the number.
   - Evidence. D16. `critique/_cross-A.md` item 7 found the same double meaning.
   - Alternative. The number counts items to decide. Unread mentions show as "Inbox 3" plus a second number in `--text-2`, or the lead picks one sum.
   - Severity minor. Verdict CHANGE.

10. Line 38: the state list.
    - Objection. Two states from the rulings are missing: the notice "Maya is recording" for other members (D13), and a state at 768 px.
    - Evidence. D13. `critique/DESIGN-SYSTEM.md` item 4.
    - Alternative. Add `shell-notice-recording-1440` and `shell-768`.
    - Severity major. Verdict CHANGE.

11. Line 38: `shell-phone-390` has "Record, Inbox, Tasks".
    - Objection. D22 names the entries "Inbox, Record, My tasks".
    - Severity minor. Verdict CHANGE.

12. Line 21: the open project shows its doc tree, and meeting notes are not in it.
    - Objection. Small. The 9 docs then live in 2 places, the tree and the Notes tab. The spec does not say which tab is marked when a doc opens from the tree.
    - Alternative. A doc opened from the tree marks "Notes".
    - Severity minor. Verdict KEEP the tree, CHANGE the missing line.

13. Line 40: with 500 projects the list shows the 7 last opened and "All projects".
    - Objection. No spec draws the "All projects" page.
    - Alternative. "All projects" opens the palette with the "Go to" group filtered to projects. That needs no new screen.
    - Severity minor. Verdict CHANGE.

14. Line 7: no home page between sign-in and work.
    - Objection. None. `web-home.webp` shows a greeting and 3 lists that repeat the counts.
    - Severity none. Verdict KEEP.

15. Line 21: "The sidebar keeps one shape on every page."
    - Objection. None. Orbit's per-area sidebar hides the unread counts while you work in Tasks (`web-list.webp` shows no Inbox entry).
    - Severity none. Verdict KEEP.

## Could a first-time user use it with no help?

Yes on the desktop. On the iPad the rail gives 5 unlabelled icons and a dot, so a first-time user must open the layer to learn what they are.

## Backend

`GET /search` over transcript lines is a second index outside Orbit, because `PROPOSAL.md` ruling 4 keeps the meeting AI in a separate service. The spec should say that the palette asks 2 services and merges the result, and that each filters by the reader.

## What the designer got right

- One Inbox and no bell, which D16 confirmed.
- The privacy line at the foot of every page for members.
- "Said in meetings" as a search group, which neither rival has.
- 44 px controls on touch, against 32 to 40 px in Orbit and 32 px in Paca.
- The rival row names 2 ways Orbit is better.
