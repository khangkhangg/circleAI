# Critique of `Portfolio.md`

Critic F, 2026-12-03. I read `Portfolio.md`, `_cross-F.md`, `FACTS-F.md`, `FACTS.md`, `Objectives.md`, `Insights.md`, `ProjectHome-F.md`, `ProjectHome.md`, `Shell.md`, `_cross-A.md`, rules 22 to 33 and D69 to D171. Evidence labels: "render" means I rendered the C70 row from `_cross-F.md` in headless Edge (Inter is installed, so widths are real). "Calc" means arithmetic on the spec's own numbers. Locations are quoted, because the spec has no line numbers.

I did not open the Orbit `web-roadmap.webp`. I did open `research\shots\paca-live\home-1440.png`: it shows 4 stat cards, a "Projects" box with name, one client line and a date, and "Waiting tasks". Those rival claims hold. A fetch of linear.app/docs/initiatives failed (rate limit), ClickUp returned 403, and Asana redirected. So I could not check whether Linear or Asana let one project serve several goals. Item 1 does not rest on them.

1. Section 4 "Interactions" and `_cross-F.md` section 1 point 5: "A project serves at most 1 objective per period."
   - Objection: the rule creates a false problem in the designer's own data. `FACTS-F.md` section 5 says Meridian's launch "brings the phase 2 contract", which is income. Yet "Grow client income" reads "No project" (section 4b) and Insights I2 nags "Grow client income has no project". Hana cannot fix I2 with Meridian, because Meridian already serves "Deliver on the promised dates".
   - Evidence: `FACTS-F.md` sections 3 and 5, Insights I2.
   - Alternative: allow many objectives per project. "Serves" shows the first name and "+1". The headline counts distinct projects, so "3 of 4 projects serve an objective" still adds up. In "By objective" a project may stand under 2 headers, and the headline says "4 projects", not the sum of groups.
   - Severity major. Verdict CHANGE.

2. Section 5 and `_cross-F.md` section 5 row 3: an objective "Visible to: Leads and admins" is "in no count and no cell" for a member.
   - Objection: this holds only while no project serves such an objective. Hana's natural fix for I1 is to link Q1 planning to "Grow client income" (the Insights menu lists all 3 objectives). Then Priya's "Serves" cell reads "No objective", Q1 planning sits in her "No objective 1" group, and her Insights still says "Q1 planning serves no objective". Three screens state something false. Showing the name instead would leak the objective.
   - Evidence: scenario above, built from `FACTS-F.md` sections 1 and 3.
   - Alternative: for a reader who cannot see the objective, the cell reads "Not shown to you" in `--text-2`. The project counts as serving. No Insights row 4 for it. The spec must also say what "By objective" draws for it (a header "Other objectives", no name).
   - Severity major. Verdict CHANGE.

3. C70 code: `aria-label="Rank 1 of 4. Change rank"`, and Backend: "`PUT /portfolio/rank` takes the whole order".
   - Objection: rule 19 and `_cross-F.md` section 5 point 2 say a project the reader cannot open is in no row and no count. Ranks are stored for the whole workspace. If Priya cannot open Hiring (D123 lets a maker restrict a project), she sees ranks 1, 2 and 4 and "of 4". The gap and the total show that a project exists.
   - Alternative: the service sends the rank as the place among the projects this reader may open. The stored order stays whole. Two admins who save the whole order overwrite each other, so send one move ("after project X") and not the list.
   - Severity major. Verdict CHANGE.

4. Section 2 "Headline": "Value $300,000 in 2 projects. Cost $204,000 in 3."
   - Objection A (rule 18): the 2 figures cover different sets, so a reader subtracts and gets $96,000, which is wrong. The spec knows it ("No ROI is shown for the sum, because the 2 sets differ") and still puts the 2 sums side by side on one line.
   - Objection B (rule 2): the spec's "Who" says the page is read in the Monday meeting. `ProjectHome-F.md` section 10 rejects money in a first screenful because the page is on show. This headline puts studio money in the first screenful of the page that is opened in the same meeting. Maya and Daniel look at Hana's iPad there.
   - Calc: value 240,000 + 60,000 = 300,000. Cost 150,000 + 42,000 + 12,000 = 204,000. The 2 projects with both numbers cost 192,000.
   - Alternative: drop the money line from the headline. The Value and ROI columns stay for owner and admin. If the owner wants a total, it is a foot row of the list, "Value and cost of the 2 projects with both: $300,000 and $192,000", and a switch "Hide amounts" (a C6, remembered per person) covers the meeting.
   - Severity major. Verdict CHANGE.

5. Section 4 "First screenful": "The 4 sample rows end at 432 px at 1440 and at 472 px at 1024."
   - Objection: the C70 code gives 56 px and 77 px rows, not 40 and 60. The rank button has `height:var(--row-h)` inside a row with 8 px of padding top and bottom.
   - Evidence: render. A one-line row is 56 px and the Meridian row is 77 px (1440). At 1024 the same code gives 64 and 85 px. The 4 rows then end at about 497 px (1440) and 537 px (1024), still inside the screen. The prose and the code disagree, and a builder copies the code.
   - Alternative: the rank button gets `height:100%` with `margin-block:calc(-1 * var(--s-2))`, or the row drops its vertical padding as C30 does. Then the numbers stand.
   - Severity minor. Verdict CHANGE.

6. Section 5 width table, 716 (1024, panel closed): "Serves moves to line 2", and the Meridian reason is also line 2.
   - Objection: line 2 of the Meridian row must hold the reason and "Deliver on the promised dates". Render: the reason is 473 px at 13 px and the Serves text is 186 px at 14 px. With a 12 px gap that is 671 px. The row has 716 - 24 padding - 44 rank = 648 px. It does not fit on 1 line, so the row grows to 3 lines (about 105 px at 1024), and the 472 px sum is wrong. At 512 (rail and panel) "Due" also moves to line 2 and it is worse.
   - Alternative: at 716 and below, line 2 holds the reason only for an at-risk row, and "Serves" goes to the panel with the lead. Or the reason is cut to 1 line and whole in the panel. The spec must pick one.
   - Severity major. Verdict CHANGE.

7. Section 5, the timeline template and `FACTS-F.md` section 7 (track 784 at 1440 and 448 at 1024).
   - Objection: the track depends on the name column. With the panel closed the spec uses 280 px, which gives 716 - 44 - 280 - 24 = 368 px at 1024, not 448. 448 is the 200 px case. The 2 files disagree (rule 18). Worse, a click on a row opens the panel, and the track shrinks: 692 - 44 - 200 - 24 = 424 px at 1440, and 244 px at 1024 with the rail. The Quarter bar of Meridian needs 16 + 585 = 601 px and the Year bar needs 16 + 234 + 12 + the 56 px count = 318 px. So after the click the bar is clipped or the zoom must jump under the reader's hand. The spec says neither, and the board list has no `portfolio-timeline-panel-1440` or `-1024`.
   - Alternative: add both boards. Rule: opening the panel keeps the zoom step and the strip scrolls so the clicked bar stays in view (C45 already scrolls sideways under a sticky date line). Fix `FACTS-F.md` section 7 to 368 px.
   - Severity major. Verdict CHANGE.

8. Section 4 "Timeline" and `FACTS-F.md` section 7: milestone diamonds are `--s-3` (12 px).
   - Objection: at the Year step (2 px a day, the default at 1024) M3 is on Fri 18 Dec and the hollow "Proposed" diamond on Tue 22 Dec. That is 4 days, 8 px, so 12 px diamonds overlap by 4 px. The one thing that makes Meridian "At risk" (the proposed date) cannot be told apart on the iPad default.
   - Calc: 4 days x 2 px = 8 px. At 5 px it is 20 px, which is fine, so the 1440 board hides the fault.
   - Alternative: the proposed mark draws above the bar (a 1 px stem and the hollow diamond one row up) at the Year step, or the diamonds shrink to 8 px at 2 px a day.
   - Severity major. Verdict CHANGE.

9. Section 4b "Toolbar": chips "All 4", "At risk 1", "No objective 1", "Mine 2", a switch "By objective", a period menu and "List, Timeline"; in the timeline also Month, Quarter, Year and "Today".
   - Objection 1: `COMPONENTS.md` C10b says one chip is on at a time, and "a second question is asked with a C6 switch beside the chips, such as 'Mine'". Here "Mine" is a chip, so Hana cannot see "my projects that are at risk". `Objectives.md` uses a switch for "Mine", so the 2 sibling pages differ.
   - Objection 2: D117 says the toolbar has at most 5 controls and fits 716 px on 1 row. This one has 8 (chips counted one by one) and 12 in the timeline. My estimate of the width at 14 px is about 750 px for the 4 chips, the switch, the menu and the view switch alone, which is over 716. The spec never says what wraps or hides.
   - Objection 3: "Mine" for Priya, who leads nothing, is undefined (`portfolio-member-1440`).
   - Alternative: chips "All 4", "At risk 1", "No objective 1" only. "Mine" becomes a C6 switch (for a member: projects where I have open tasks). The zoom buttons and "Today" sit at the right end of the timeline's own date line, as in Orbit's timeline, so the toolbar keeps 5 controls.
   - Severity major. Verdict CHANGE.

10. Section 1 and section 4 "List": default order is the owner's rank, and the headline says "3 on track, 1 at risk" without a name.
    - Objection: the decision is "which project needs me first" (rule 20). Today the at-risk project is rank 1, so its reason is visible. That is luck. At 20 projects with the at-risk one at rank 15 (at 56 px rows the first screenful holds about 11), the reason is below the fold and the headline names nothing. The spec's own edge case for 500 projects adds "At risk" only as a chip.
    - Alternative: the headline names up to 2 at-risk projects as links: "Meridian patient portal is at risk." The order stays by rank, because the owner asked for ranking. No new block.
    - Severity major. Verdict CHANGE.

11. Section 3 and `_cross-F.md` section 6 C74: a milestone is `--warn`, `--danger` or `--text`; all are the same diamond.
    - Objection: rule 17. The spec says the screen-reader label covers it, but sighted people with colour-blindness get nothing. The project's C12 badge says "At risk" for the project, not for the milestone.
    - Alternative: a late milestone is a filled diamond with a 2 px `--danger` ring, an at-risk one a diamond with a dot. Or only the proposed (hollow) one is marked, since the reason line already names M3.
    - Severity minor. Verdict CHANGE.

12. Section 5 and Rival row: the timeline is read only ("No bar and no diamond can be dragged").
    - Objection: D75 and rule 27 say the timeline follows Orbit's behaviour as closely as possible, and the designer's own rival row says Orbit's timeline can be dragged. The reason (D44, a date is a field) is fair, but the spec does not cite a ruling that overrides D75 for this page.
    - Alternative: keep it read only, and add the line "Dates change in the project (D44), so this timeline differs from Orbit's on purpose", and the question to the owner.
    - Severity minor. Verdict KEEP, with that line.

13. Section 4 "Controls", "Rank" rows: the rank button and "Move up, Move down, Move to top, Move to bottom".
    - Objection: undefined when the list is sorted by "Due" or grouped "By objective". Rank is global, and a move in a group jumps over rows in other groups. A new project has no rank: it is not said whether it lands last. A done project leaves the list; its place is not said. With 500 projects, "Move down" is 1 step at a time. The rank cell is a bare number with a transparent background, so a mouse user does not see it is a button.
    - Alternative: rank moves are available only when the sort is "Rank" and the switch is off; otherwise the cell is plain text and the C4 menu says "Sort by rank to move". A new project is last. Add "Move to position..." only if the 500 case matters.
    - Severity minor. Verdict CHANGE.

14. Section 4, "Value", "ROI" column and `_cross-F.md` section 3.
    - Objection: the formula line "Value minus cost, over cost." is promised "wherever it shows", but the list header "ROI" is 56 px wide and has no line. Only the panel has it, and hover is not allowed (rule 10). Also, for Meridian (launch 12 Feb 2027) the "60%" is a plan, but it reads like a result.
    - Answer to question 3: keep "ROI", it is the owner's word (rule 33).
    - Alternative: the header reads "ROI" and the foot of the list says "ROI is value minus cost, over cost. Both typed by the owner." in `--text-2`. Label the panel row "Planned ROI" while the project is open.
    - Severity minor. Verdict CHANGE.

15. Section 3 (Panel) and `_cross-F.md` section 5, "Value, Cost, ROI in the list: Lead No".
    - Objection: a lead (Maya) sees no value of any project in the list, yet in "By objective" she sees "Grow client income" (visible to leads and admins) and one click on its row shows "Invoiced in Q4, $122,400 of $180,000" in Objectives. So money is hidden in 1 place and shown in another to the same role.
    - Alternative: decide one rule. Either leads see money only in objectives they own, or "Leads and admins" objectives may not hold a money unit. Ask the owner.
    - Severity minor. Verdict CHANGE.

16. Section 4 "Sign-in" and `Shell.md` section 2: the page is "1 click from any page".
    - Objection: in the rail (1024 with a panel, or 768 per D42) a tap on "Projects" "lays the full sidebar over the content" (`Shell.md` section 5), so Portfolio is 2 taps, and `_cross-F.md` section 7 changes only the "All projects" line. Also Hana, who "opens it most", signs in on "My tasks 9" (`Shell.md` section 2, an owner with an empty inbox lands there), not on the portfolio.
    - Alternative: in the rail, the "Projects" icon opens the page and the overlay is the chevron. An owner or admin with an empty Inbox lands on Projects on Monday.
    - Severity minor. Verdict CHANGE.

17. Header "Insights 3" and the headline link "3 problems, 3 improvements" on the same screenful.
    - Objection: 2 entries to 1 page, 60 px apart, when rule 8 asks for fewer controls.
    - Alternative: keep the headline link only on the Projects page, and keep "Insights 3" in the page links.
    - Severity minor. Verdict CHANGE.

18. Section 6 board `portfolio-2027-1440`: no headline, no state rule, no zoom for a period that has not begun.
    - Objection: does "4 projects. 3 on track, 1 at risk" become "2 projects"? Does the timeline open at Month or Quarter when 2027 starts in 29 days? `FACTS-F.md` section 4 has the numbers for objectives and none for this page.
    - Alternative: add 2 lines to the spec: "2027: 2 projects. 1 at risk." and the opening zoom.
    - Severity minor. Verdict CHANGE.

19. Section 10 Rival row: "CircleAI is better in 3 ways."
    - Objection: the first 2 hold (progress with its count on the row, checked in `paca-live/home-1440.png`: a "Projects" box has name, client line and date, and no progress). "Money is shown by role" is true but is no gain for a team that tracks no money, and rival "no value field" is not backed by a page I could open (`_cross-F.md` section 10 says the same). The rivals-better list omits that Asana lets teams add a custom priority field (search result only, not checked) and omits Paca's "Waiting tasks", which is there.
    - Severity minor. Verdict CHANGE: reword claim 3 to "Value and ROI exist, with the formula shown", and mark the rival value-field claim as unchecked.

20. Section 4 Lumen "On track" (designer's question 5).
    - Objection: 4 of 24 tasks open, 8 days left, and the page says "On track" because D33 sees only overdue, blocked and a proposal. The headline "3 on track" is soft, and this is the row the owner asks about.
    - Alternative: a pace rule in code, for example "due in 14 days or less and more than 10% of tasks open" gives "At risk, 4 tasks open and 8 days left". It changes `FACTS-F.md` and D33, so it needs a ruling. As written the screen is consistent but weak.
    - Severity minor. Verdict CHANGE, lead to rule.

## Answers to the designer's 7 questions

1. More than 1 objective per project: yes (item 1). The count adds up if it counts distinct projects.
2. Money in the list for leads: no, owner and admin only. But fix item 15 first.
3. "ROI" on screen: yes, with the formula line where it shows (item 14).
4. 5 presets on the Templates page: Not a Portfolio matter. See `_cross-F1.md`.
5. Pace rule for a project: yes, a ruling is needed (item 20).
6. Default boards show Hana or Maya: Hana is right for Portfolio, which she opens most. `portfolio-lead-1440` covers Maya. D1 stays for project homes.
7. Data map rows: yes (see `_cross-F1.md`).

## What the designer got right

- One row per project with objective, progress, state, due, lead, value and ROI, and the reason under the state on line 2. This answers the owner's list in 1 screenful at 1440, and neither rival has it.
- "By objective" as a grouping of the same rows, and a project with no objective keeps its header. It reuses the C9 group and invents no tree.
- The state of a project is a rule with its reason (D33), not a word a person picks.
- Per-reader counts (Priya "2 of 4") and the guest rule (no page, no project name, no-access state) are stated and the numbers match `FACTS-F.md` (3 of 6, 41 of 76, 43%, $240,000, 60%).
- The width table is built from tokens and the 1132, 716, 692 and 512 widths and the name columns check out (204, 312, 288, 224).
