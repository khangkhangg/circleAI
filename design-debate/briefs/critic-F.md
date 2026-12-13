# Critic brief addition, section F: objectives and the portfolio

First read `briefs\critic.md` and follow it in full. This file adds what that brief does not list. The task that started you names your SPEC group. Write only to `design\specs\critique\` and use the file names the task gives you, so critics do not overwrite each other.

## Read as well

- `briefs\designer-F.md` (the owner's words and the rules for this section).
- Rules 22 to 33 in `design\RULES.md` (rule 33 is the owner's OKR request) and rulings D69 to D171 in `design\RULINGS.md`. Do not re-argue them.
- `design\specs\_cross-F.md` and `FACTS-F.md`, and every F spec for context.
- `design\specs\Shell.md`, `ProjectHome.md`, `ProjectHome-D.md` and `_cross-A.md` section 4 for what this section changes.

## The owner's words to test

"Regarding Projects list, we should have something like OKR, so that user can track their ROI, objective, value, and measure key metrics for each quarter and annually. So user should find lot of value in using this app to manage their goals and company's objectives, alignment, and timeline for all projects, prioritize projects, and see what is the problems or key improvement they see to see."

## Attack first

1. Does the owner get all of it: ROI, objective, value, key metrics per quarter and per year, alignment, one timeline across projects, prioritising projects, and problems and key improvements?
2. Privacy and roles (rules 2, 19, 28): money, ROI, ranks and objectives. Walk Hana, Maya, Priya, Tomás and Lukas through every screen. Can a count, a rank, a sum or an "At risk" line reveal money or a private item to someone who may not see it?
3. Arithmetic (rule 18): do all counts, percentages and states agree with `FACTS.md` and the other facts files and with the project home? Is the pace rule sound? Is "no percent on an objective" better or worse for the reader than Google's score or Linear's progress?
4. The AI-off state (D76) and the 5-person team that wants no OKRs: is anything drawn, counted or nagged that should not be?
5. Simplicity (rule 8): too many controls, columns or concepts? Compare with Linear initiatives and Asana goals (cite pages you fetched).
6. Touch and width (rules 9, 10): 1440 and 1024 fits, 44-point targets, no hover-only control. Show the sums.
7. Whether the objects fit the base (Orbit stores no rank, value or objective; what lives in the CircleAI service and what the fork must change).

## Give a verdict with evidence on the designer's 7 questions

(1) More than 1 objective per project in a period. (2) Whether a lead sees money for every project in the list or only their own. (3) "ROI" on screen under rule 15 with a formula line under it. (4) Listing the 5 objective presets on the Templates page (32 templates against 27 in `FACTS-E2.md`). (5) A pace rule for projects, since Lumen is "On track" with 4 tasks open and 8 days left under D33. (6) Whether the 3 new pages default to Hana or to Maya (D1). (7) Whether objectives and money need their own row in the data map.
