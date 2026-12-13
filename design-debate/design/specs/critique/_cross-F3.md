# Cross-screen problems in section F (critic F3, 2026-12-03)

Scope: `_cross-F.md`, its effect on Shell, ProjectHome, `_cross-A.md` section 4, and the designer's 7 questions.

## Problems

1. C50 means two parts. `_cross-F.md` says "C50 (area E2)" and Insights draws its AI lines with C50 "Suggestion line". `_cross-E1.md` section C50 is the "Display popover" and `WorkViews.md` uses C50 for that. D111 gave C50 to C55 to E1. A builder copying "C50" gets the wrong one. Fix: renumber E2's suggestion line (lead's call) or write "C50 Suggestion line, `_cross-E2.md` section 3" at each use. Major.
2. C70 has one grid that cannot fit 1024 px. It is 808 px of fixed columns plus gaps, and 716 px is the usable width. `Portfolio.md` has the 716 variant but `_cross-F.md` does not, so a builder copying C70 overflows. Put the 1440 and 716 templates in C70. Major.
3. SETTLED by D173. (Money rules disagree with the Objectives rule. The role table says a lead sees money only for their own project, but a money key result in an objective "Visible to: Leads and admins" shows studio revenue to every lead (O2). See `Insights.md` item 5. Fix in the table.) 
4. The "Why it matters" free text is visible to members, so it can hold money. Make it lead, owner and admin only (`ProjectHome-F.md` item 2). Major.
5. Money in the scroll path of the project home (`ProjectHome-F.md` item 1). Blocker. It is the section's most serious problem.
6. `_cross-F.md` section 7 says `Assistant.md` "Rule checks" "Stands". D158 cut them. Fix the row. Minor.
7. State table: "Not started" must beat a counted result's source state before the period begins. Minor.
8. Pace rule on small targets makes noise at day 64 (`Insights.md` item 2). D176/D177 do not cover it. Major.
9. Missing role-table rows: who can type a key result's owner (cross-F section 5 says a member can be an owner of a result and type it, but no row says who picks owners); what a reader sees on a button he may not press ("Waiting for ..."). Minor.
10. `_cross-A.md` section 4 gets the 11 rows of section 5 added, but those rows keep the first table's four columns while rows say "Members of the project" (a condition, not Yes/No). Make every cell Yes, No or "Own project" so the table can be tested. Minor.
11. Shell: sidebar "Projects" label stays a label; the 3 workspace pages are reached only by the page line. A member never opens Projects if their sidebar entries are the 4 project names. Check: Shell says "'Projects' is a label over 4 names; the word is a link to the Projects page". Fine, but a guest keeps a plain label. OK. No fault, but the page line must be present on all 3 pages (it is, C10a).
12. SETTLED by D190 (own rows). Keep only my sentence "No model reads value, cost or ROI". Privacy data map: the lead's question 7. Yes, add 1 row, but not for "where data goes": the row is "Money and objectives: who sees them", with the line "No model reads value, cost or ROI". The AI lines read notes, tasks and docs only (D77). Without that sentence the sensitive-team claim has a hole, because the spec never says whether the assistant can read the money fields. Major.

## Verdicts on the designer's 7 questions (after D172 to D191)
1. One objective per project: SETTLED the other way by D180 (many, counts show distinct projects). Check only that "3 of 4 serve" still adds up.
2. Lead sees money for own project only: SETTLED, D173.
3. "ROI" with a formula line: KEEP. Add the word "expected" (`ProjectHome-F.md` item 8).
4. Presets on the Templates page: SETTLED, D188. I withdraw my KEEP OUT.
5. Pace rule for projects: SETTLED, D187 (plain rule line, no state). Agree.
6. Hana or Maya defaults: SETTLED, D189.
7. Data map rows: SETTLED, D190.

## What the designer got right
The model is small: 3 objects, no team level, no percent on an objective (the 68% / 0% average of money and hiring is a fine argument). Counted key results reuse the project's own state so two pages never disagree. Every row on Insights is rule based so the AI-off page is complete. The guest sees none of it. The designer also lists what it did not verify, which made this critique faster.
