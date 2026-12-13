# Cross-spec problems found while reading Objectives.md (critic F, 2026-12-03)

1. **Click counts in `FACTS-F.md` section 8 assume a sidebar row that `_cross-F.md` section 8 point 1 forbids.** "Type a new value" is counted as 3 clicks starting at "Objectives". From any page it is "Projects" (the only workspace link in Shell), "Objectives", the row, the field, "Save value". Same for "See which projects serve which objective" (2 clicks, "Projects", "By objective": the switch is hidden until an objective exists) and "Link a project" (3 by way of Insights needs "Projects" then "Insights"). All section F counts need +1. Severity major.

2. **Role "lead" is used as a workspace role.** `_cross-F.md` section 5 gives "Project lead" a column and lets leads see "Leads and admins" objectives and make objectives. In `FACTS.md` roles are owner, admin, member, guest, and lead is per project (Daniel is a Member). Define "lead" as "leads any project" or drop it. Severity major.

3. **A lead sees studio income but not project value.** Objective O2 ("Invoiced in Q4 $122,400") is shown to every lead, but `_cross-F.md` section 5 hides Value, Cost and ROI from leads in the list. The same fact leaks one way and is hidden the other (rule 19). Severity major.

4. **Period and filter controls differ across the 3 pages.** Portfolio and Insights: 1 period menu, Portfolio chips "At risk 1" and "Mine 2". Objectives: C44 Quarter and Year, 2 arrows, a menu, and a "Mine" switch. Make one pattern in `_cross-F.md`. Severity minor.

5. **Insights duplicates the Objectives rows.** P2 and P3 are the 2 at-risk typed key results of Objectives, with the same numbers and the same button. The page the owner asked for ("problems or key improvements") could be a chip "At risk" on Projects and Objectives. Keeping Insights is defensible only because it adds P1, I1 to I3. Test it with a 5-person team that has 3 key results: Insights would hold 1 or 2 rows. Severity minor, question for the lead.

6. **The state rule creates problems on day 10 of every period.** `_cross-F.md` section 2 "more than 10 points under the pace" means a key result at 0 is At risk from day 10 of a quarter, and Insights rule 2 turns it into a "problem". `Insights.md` counts those in the "Insights 3" page link, so a number appears in the header every quarter. See Objectives point 5. Severity major.

7. **Counted target semantics are missing in `_cross-F.md` section 2.** Whether a counted target moves with the source count is not said (Objectives point 7). Severity major.

8. **Two links for one relation.** "A project serves an objective" (Portfolio "Serves", Insights I1 and I2, ProjectHome-F "Serves") and "a key result counts from a project" (Objectives). Derive the first from the second or define their difference. Severity major.

9. **Mentions and comments on restricted objectives.** D94, D98 and section 5 do not say what a comment on a "Leads and admins" objective shows to a mentioned member, or whether Activity and the palette name the objective. Severity major.

10. **C71 line 2 span.** `grid-column:1 / 5` is right only for the 6-column template. Use `1 / -1`. Also C72 draws the mark in `--text` over a fill in `--text`, so a mark inside a filled bar is invisible except 4 px stubs. Severity minor.

11. **Rival rows ignore Orbit Cycles.** `research/04-orbit-ui.md` line 179: Cycles have a first and last day and progress counts. All 4 F specs say Orbit has nothing for periods. Severity minor.

12. **Template count.** `_cross-F.md` section 7 leaves Templates at 27 and puts 5 objective presets elsewhere. Rule 29 and D99 say presets are templates, and D136 lets a workspace save its own. Objective presets break both. Question 4 of the designer should be answered "list them" or "state why not". Severity minor.

## What the designer got right
Rules first and AI second with a source on every line. One cause shown once (P1 holds the counted key result). Objectives have no score of their own. Dates and counts (Dec 3 is day 64 of 92, 28 days left, 29 days to 1 Jan, 3 of 6 on track) agree with `FACTS-F.md`. The width templates add up.
