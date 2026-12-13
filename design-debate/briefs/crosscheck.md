# Cross-check brief

You check boards ACROSS families, which the per-family reviewers could not do, and you fix what you find in place. Today is 2026-12-03. The task that started you names your CHECK and the boards you own. Two checks run in parallel, so edit only the files your task names.

WORKSPACE = `C:\Projects\CircleAI\design-debate`. Boards are in `WORKSPACE\project\` (flat, `*.dc.html`). Do not edit `canvas.json`, do not publish, and do not edit the design specs.

## Read first

- `design\RULINGS.md` (D1 to D231, later wins), `design\RULES.md` (33 rules), `design\FACTS.md` and every `design\specs\FACTS-*.md`.
- `design\DESIGN-SYSTEM.md` and `design\COMPONENTS.md`.
- `briefs\reviewer.md` for how to render a board with headless Edge into your own scratchpad folder. Look at what you fix.

## Check A: numbers, names, dates and times

Take every figure, name, role, date, time, count and money amount that appears on more than one family's boards and make them agree with the facts files and with each other. Do it by searching the boards with a script, not by reading them one by one: build a list of the facts that repeat (for example: 76 tasks, 41 done, 54%, 14 of 22, M3 due Fri 18 Dec and proposed Tue 22 Dec, the meeting Tue 1 Dec 10:00 to 10:42, the quote times 10:14, 10:19, 10:27, 10:31, 10:35, Inbox and My tasks counts per person on Thu 3 Dec, "Open 35 / Overdue 2 / Blocked 3 / Done 41", the key result figures, Hiring's invited members, Daniel's "My tasks 3" and "Inbox 1" (D229), and the people's roles), then search for variants and contradictions. Fix a board only to make it agree with the facts files. If two facts files disagree, do not choose: list it. Also apply D229 (Daniel's counts on every Daniel board) and D230 (in the close-quarter dialog on `Objectives-close-quarter-1440.dc.html` a counted key result is plain text, only typed key results have a field).

## Check B: shell and tokens

Every app board must share the same shell. The reference boards are `Shell-default-1440`, `Shell-default-1024`, `Shell-rail-panel-1024`, `Shell-guest-1024` and `Shell-phone-390`. For each other app board: the sidebar or rail, the header, the project links (members read "Home", "Work", "Notes", "Activity"; guests read "Home", "Tasks"; the new pages read "Projects", "Objectives", "Insights"), icon stroke 1.75 px, sidebar width, row heights, order of entries, the privacy line, the counts per person, the Hiring row (only for Maya, Priya and Hana, D209), the person in the footer, colours, radii, type sizes and spacing from the design system, dates in the form "Fri 18 Dec" outside tight columns (D63), the proof and "Undo ended" wording (D18, D224), one primary button per page header, and 44-point targets on every 1024, 768 and 390 board. Also: every New project board shows Hana in the sidebar footer (D228). Fix drift by copying the reference markup, never by inventing.

## Report

Plain short words: a table of what you changed (board, fault, fix), anything you changed in size (new width and height in px), contradictions between facts files that you could not settle, and the boards you did not look at. Do not report what you did not verify as done.
