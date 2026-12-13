# Cross-check of section F, critic F1

2026-12-03. Problems that sit between specs, or in `_cross-F.md` and `FACTS-F.md`, so they have no single spec. Spec-level items are in `critique\Portfolio.md`. I read `_cross-F.md`, `FACTS-F.md`, `Objectives.md`, `Insights.md`, `ProjectHome-F.md`, `Shell.md`, `_cross-A.md` and `COMPONENTS.md`. Cross-file items that Objectives, Insights and ProjectHome-F need are listed here once. I did not critique those 3 specs line by line.

1. `_cross-F.md` section 1 point 5 and `FACTS-F.md` section 3: "a project serves at most 1 objective per period".
   - Problem: Meridian's own "Why it matters" is income, yet O2 "Grow client income" has no project, which makes Insights I2 a false problem. See `Portfolio.md` item 1.
   - Severity major. Verdict CHANGE. Edit `_cross-F.md` point 5, `Insights.md` rule 5 and `ProjectHome-F.md` ("A project that serves 1 objective in the quarter and 1 in the year") to allow many.

2. `_cross-F.md` section 5 row 3 and `Insights.md` rule 4.
   - Problem: the hidden-objective case (a project that serves a "Leads and admins" objective) is not handled. Priya sees "No objective" and a false improvement row. See `Portfolio.md` item 2.
   - Fix: a "Not shown to you" cell, a project that serves a hidden objective counts as serving, and Insights rule 4 skips it.
   - Severity major. Verdict CHANGE.

3. `_cross-F.md` section 5 point 2 against section 5 row "Rank".
   - Problem: rank numbers and "of 4" show that a hidden project exists. Rank must be the place among the projects the reader may open. See `Portfolio.md` item 3.
   - Severity major. Verdict CHANGE.

4. `_cross-F.md` section 5, "Value, Cost, ROI" (lead: No) against "Leads and admins" objectives.
   - Problem: Maya cannot see project value in the list, but she reads studio revenue ($122,400 of $180,000) in a leads-only objective. The 2 rules are not one rule. The same gap is in `Objectives.md` `objectives-lead-1440`, which shows O2 to Maya with the money key result.
   - Fix: the owner decides one of: leads see money of objectives they own, or "Leads and admins" objectives cannot hold a money unit.
   - Severity minor. Verdict CHANGE.

5. `_cross-F.md` section 6, C70.
   - Problem: render gives 56 px and 77 px rows, not 40 and 60, because the rank button is `height:var(--row-h)` inside 8 px padding. Every sum in `Portfolio.md` that uses row heights is off by 16 px per row, and the code, which the builder copies, wins. Insights C73 uses a 44 px avatar cell in a `min-height:var(--row-h)` row with the same padding, so check it too.
   - Fix: `height:100%; margin-block:calc(-1 * var(--s-2))` on the button, or no vertical padding on C70.
   - Severity minor. Verdict CHANGE.

6. `_cross-F.md` section 6, C74, and `FACTS-F.md` section 7.
   - Problem: at 2 px a day the hollow proposed diamond (Tue 22 Dec) overlaps M3 (Fri 18 Dec): 8 px apart, 12 px wide. The track widths in `FACTS-F.md` (784 and 448) assume a 200 px name column at 1024, while `Portfolio.md` uses 280 px with the panel closed, so 368 px. Colour alone marks a late or at-risk milestone (rule 17).
   - Severity major. Verdict CHANGE. See `Portfolio.md` items 7, 8 and 11.

7. `_cross-F.md` section 6, "Changes to existing parts": C10b is not listed, but Portfolio uses "Mine" as a chip.
   - Problem: C10b says one chip at a time and "Mine" is a C6 switch. `Objectives.md` follows C10b. Portfolio does not. Also D117 caps a toolbar at 5 controls.
   - Severity major. Verdict CHANGE. See `Portfolio.md` item 9.

8. `_cross-F.md` section 7, `Shell.md` section 5 and the rail.
   - Problem: the section changes the "Projects" label and the "All projects" line but not the rail, where a tap on "Projects" opens the overlay. Owner and admin landing (`Shell.md` section 2) is not changed, so Hana lands on "My tasks 9".
   - Severity minor. Verdict CHANGE.

9. `_cross-F.md` section 7 last row and question 4: 5 objective presets and `FACTS-E2.md` (27 templates).
   - Problem: D99 and D131 say templates are a table of kinds that a workspace can save. 5 presets that live only in a row and are not listed break "every template can be edited" (D136) and the owner's rule 29 ("preset templates"). The count of 27 stays true only because the presets are hidden.
   - Answer to question 4: list them. A short answer: add a kind "Objective", which makes 32, and change `FACTS-E2.md`.
   - Severity minor. Verdict CHANGE.

10. Question 7, data map of `PrivacySettings.md` (9 rows).
    - Answer: yes. Objectives, key results, check-ins and money values are new sensitive data kept in the CircleAI service, and D155 already treats derived data as sensitive. Add 2 rows: "Objectives and check-ins" and "Project value and cost", each with who reads and where it is stored.
    - Severity minor. Verdict CHANGE.

11. `Insights.md` and `Portfolio.md` headline both show the problem count and the page link.
    - Problem: 3 entries to Insights between the page links, the headline and the sidebar palette "Go to". Insights rows 1 and 2 repeat what the Projects row reason and the Objectives state already say, so a 5-person team that wants no OKRs gets a third page that repeats the first. `_cross-F.md` section 8 keeps rules 1, 3 and 8 for them.
    - Fix: keep Insights, but show "Insights" in the page links only when the reader has a row that is not already on the Projects page, or fold rows 1, 3 and 8 into the Projects chip "At risk". This needs the lead to rule.
    - Severity minor. Verdict CHANGE.

12. `Insights.md` Backend and `Portfolio.md` Backend: "run when the page loads".
    - Problem: 8 rules over every project and key result on each load, filtered by reader. At 500 projects `GET /portfolio` and `GET /insights` both read all rows. Not a design flaw today, but no spec says that the count in "Insights 3" is cached, and it is in every page header.
    - Severity minor. Verdict CHANGE: say the count is stored and refreshed when a source changes.

13. Pace rule for projects (question 5) and D33.
    - Problem: Lumen is "On track" with 4 of 24 tasks open and 8 days left. The answer in `Portfolio.md` item 20 needs a ruling that changes D33 and `FACTS-F.md` section 1.
    - Severity minor. Verdict CHANGE, for the lead.

## Not checked

- Linear initiatives, Asana portfolios and ClickUp goals: my fetches failed (rate limit, a redirect, 403). I could not confirm whether a rival lets 1 project serve several goals.
- The Orbit `web-roadmap.webp` image was not opened.
- No board exists, so every width is arithmetic. Text widths come from a render in Inter at 13 and 14 px.

## What the designer got right

- `_cross-F.md` makes the key result the metric and does not add a second record. It averages nothing across key results, which keeps rule 18.
- Counted key results take the state of their source, so the Objectives page cannot say "On track" while the project home says "At risk".
- Every screen works with the AI off, and memory stays in 1 project per AI line (D76, D77).
- Section 8 of `_cross-F.md` removes everything for a team that wants no OKRs: no sidebar row, no "Serves" column, no onboarding step.
- The numbers I checked agree with `FACTS.md`: 3 of 6 key results, 14 of 22 and 41 of 76, 83%, 68%, $300,000 and $204,000, and the 64 over 92 pace of 70%.
