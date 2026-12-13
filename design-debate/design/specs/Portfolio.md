# Projects (the portfolio)

Section F, 2026-12-03, round 2, after the critic and rulings D172 to D216. The page is named "Projects" on screen. Parts are from `design/COMPONENTS.md`, `_cross-E2.md` (C56) and `_cross-F.md` section 6. Facts are from `FACTS.md` and `FACTS-F.md`. Roles follow `_cross-F.md` section 5. The default boards show Hana Kimura (D189). Answers to the critic are in `response/Portfolio.md`.

1. **Who.** Hana opens it on her laptop on Monday, and before she says yes to new client work. Maya and Daniel open it before planning. On an iPad it is read in the Monday meeting. The one decision is "which project needs me first".

2. **First screenful.** The headline names the project that is at risk, as a link (D185). Under it every project is 1 row in rank order: objective, progress, state, due date and lead, and value and ROI for an owner or admin. The 4 sample rows and the foot row end at 493 px at 1440 and at 541 px at 1024, from measured row heights (`FACTS-F.md` section 8). No model writes a word of this page.

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Page header, 56 px | Move between the workspace pages, hold the 1 primary button | C10a, C1, C2 | "Projects", "Objectives", "Insights 3", "New project", More |
| 2 | Headline | Say where the workspace stands and which project needs a look | `--t-h2` with C3 links, 1 line of `--t-small` | "4 projects. 3 on track. Meridian patient portal is at risk." Then "Q4 2026, 28 days left. 3 of 6 key results on track." |
| 3 | Toolbar, 1 row, 5 controls (D184) | Narrow, regroup, pick the period and the layout | C4, C6, C6, C4, C44 | "All projects 4", "Mine", "By objective", "Q4 2026", "List" and "Timeline" |
| 4a | List | 1 row per project | C8, C70 | Headers "Rank", "Project", "Serves", "Progress", "State", "Due", "Lead", "Value", "ROI" |
| 4b | Timeline | Every project on one strip of days | C74 under a 2-line date strip | "Q4 2026", "Q1 2027", months "Oct" to "Mar". At the right end of the date strip: "Month", "Quarter", "Year", "Today" |
| 5 | Foot row, owner and admin | The sum of 1 set, and a way to hide money | C7 with C6 | "2 projects with value and cost: value $300,000, cost $192,000, expected ROI 56%." Switch "Hide amounts". Then "Expected ROI is value minus cost, over cost. Both numbers were typed, so this is a plan." |
| 6 | Panel | Quick look and the fields | C19 with the label "Project" | See below |

**Headline.** It names up to 2 projects at risk as links, in rank order, then "and 3 more at risk". So the decision never sits below the fold, also with 20 projects. It holds no money (D182) and no link to Insights, because the page link "Insights 3" is 60 px above it.

**Rows, for Hana.**

| Rank | Project | Serves | Progress | State | Due | Lead | Value | ROI | Line 2 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Meridian patient portal | Deliver on the promised dates and 1 more | 41 of 76 | At risk | 12 Feb 2027 | MO | $240,000 | 60% | 2 tasks overdue and 1 blocked in M3 Booking flow, and a date change is proposed |
| 2 | Lumen brand refresh | Deliver on the promised dates and 1 more | 20 of 24 | On track | 11 Dec | DR | $60,000 | 43% | 8 days left, 4 tasks open |
| 3 | Hiring | Hire for a fourth project | 2 of 8 | On track | 29 Jan 2027 | HK | Not set | | |
| 4 | Q1 planning | No objective | 1 of 6 | On track | 18 Dec | HK | Not set | | |

Line 2 of Lumen is the plain line of D187. It is not a state, and the badge stays "On track".

**Sort.** Rank is the default order. A tap on "Due", "Progress", "State" or "ROI" sorts by that column, and the header shows an arrow (D59).

**Rank (D181).** Rank is the place among the projects the reader may open. Daniel may not open Hiring (D209), so he reads 1, 2 and 3 for Meridian, Lumen and Q1 planning, and "3 projects". Maya is invited to Hiring and reads all 4. The rank button has 2 entries, "Move up" and "Move down". Each sends 1 move, never the whole order, so 2 admins cannot overwrite each other. The button is drawn only while the list is sorted by rank and "By objective" is off. Otherwise the number is plain text and the header menu says "Sort by rank to move". A new project is last. A done project leaves, and those under it move up 1 place.

**By objective.** The switch groups the same rows under C9 headers, and this is the alignment view. For Hana in Q4 2026: "Deliver on the promised dates", "2 projects", "1 of 2 key results on track". "Grow client income", "2 projects", "1 of 2". "Hire for a fourth project", "1 project", "1 of 2". Then "No objective", "1 project". A project that serves 2 objectives stands under both (D180), and the headline still says "4 projects". An objective with no project keeps its header. For every other member the second header is absent, and for Daniel the third header reads "No project", because he may not open Hiring. A project that serves only objectives the reader may not see stands under "Not shown to you" (D174).

**Timeline.** Rows keep the rank order and the grouping. Zoom has 3 steps at 16, 5 and 2 px a day. It opens at the widest step where every open project fits: "Quarter" at 1440 and "Year" at 1024. A 1 px `--border-strong` line marks each quarter start. A milestone at risk carries the alert icon above its mark, and a proposed date is drawn 1 row up, so marks never overlap and never rest on colour (D183). When a row opens the panel, the step stays and the strip scrolls so that today stays in view. The timeline is read only in version 1 (D213). Under the date strip a line in `--text-2` says "Dates change in the project." (D44).

**The period menu** lists "Q3 2026", "Q4 2026", "Q1 2027", "2026" and "2027". It sets which objectives "Serves" names and which projects are listed: those whose dates touch the period. "2027" reads "2027 starts on Fri 1 Jan, in 29 days. 2 projects run into it. Meridian patient portal is at risk." and its timeline opens at "Quarter" with Fri 1 Jan at the left edge.

**Panel.** Title, the C12 badge with its reason, the C14 bar, then label rows: "Serves" (a C4 menu with a tick per objective of the period), "Feeds" (the key results counted from this project), "Rank", "Lead", "Dates". For the lead, owner and admin: "Why it matters", "Value", "Cost" and "Expected ROI" with the line "Value minus cost, over cost. Typed by Hana Kimura on Mon 19 Oct." Then the milestones as closed C30 rows and the comment box. "Open project" is a quiet C1 in the panel header.

Left out: charts, a workload view, a status update that a person writes, a health word that a person picks, dependencies between projects, budgets per month, custom columns, colour per project, a sum of unlike numbers, and drag on the timeline.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Page links | C10a | The page | "Projects" |
| New project | Primary button | Opens the page of `Create.md` | Any member (D127) |
| More | C2 in the header | "Set objectives", only for an owner or admin in a workspace with none (D201) | |
| View menu | C4 on the toolbar | "All projects 4", "At risk 1", "No objective 1" | "All projects" |
| Mine | Switch (C6) | Projects I lead or have open tasks in. It works with any view (D184) | Off |
| By objective | Switch (C6) | Groups rows under objectives | Off. Not drawn until 1 objective exists |
| Period | C4 menu | The objectives named and the projects listed | The current quarter |
| List, Timeline | C44 | The layout. Remembered per person | List |
| Zoom, Today | 3 joined buttons and 1 quiet button on the date strip | The step, and scrolls to today | See above |
| Column header | Button | Sort order | Rank |
| Rank button | C4 menu in the row | "Move up", "Move down" | Owner and admin |
| Hide amounts | Switch (C6) in the foot row, which sticks to the bottom of the list | Hides "Value", "ROI" and the sums. Remembered per person | Off |
| Row | Row | Opens the panel | Closed |
| Serves, Why it matters, Value, Cost | Fields in the panel | The links and the value | Empty |

The toolbar is planned at 148, 88, 140, 112 and 160 px with 4 gaps of 8 px. That is 680 px, inside 716 px on 1 row.

5. **Interactions.** A rank move shows a C21 toast, "Lumen brand refresh is now 1 of 4.", with "Undo". A tick in "Serves" updates the headline and the Insights count at once. A new value shows the ROI as soon as both numbers exist. `Enter` on a row opens the panel, and `Shift Enter` opens the project.

Sign-in lands where `Shell.md` says. This page is 1 click away through the word "Projects" in the sidebar. In the rail the "Projects" icon opens it, and a chevron beside the icon opens the project list.

The C70 templates for 1132, 716, 692 and 512 px are in `_cross-F.md` section 6. Below 1132 px "Serves", the lead and the money are in the panel, and line 2 holds only the reason or the "days left" line. At 512 px the count and the due date join line 2.

The timeline template is `44px 280px 1fr`, and `44px 200px 1fr` beside the panel. The tracks are 784, 424, 368 and 244 px (`FACTS-F.md` section 7).

6. **State boards.** `portfolio-default-1440` (Hana), `portfolio-default-1024`, `portfolio-lead-1440` (Maya: 4 projects, no money columns, no foot row, no rank button, "2 of 4 key results on track"), `portfolio-member-1440` (Priya: the same 4 rows), `portfolio-daniel-1440` (3 projects, ranks 1 to 3, no Hiring, D209), `portfolio-hide-amounts-1440` (Hana, the switch on), `portfolio-by-objective-1440`, `portfolio-timeline-1440`, `portfolio-timeline-1024` ("Year" step, the proposed mark 1 row up), `portfolio-timeline-panel-1440` and `portfolio-timeline-panel-1024` (the strip scrolled, D183), `portfolio-panel-1440` (Meridian open), `portfolio-panel-1024` (rail, D31), `portfolio-panel-lead-1440` (Maya sees money for Meridian only), `portfolio-2027-1440`, `portfolio-rank-menu-1024`, `portfolio-sorted-1440` (sorted by "Due": plain rank numbers), `portfolio-hidden-objective-1440` (what-if for Priya: Q1 planning serves only "Grow client income" and reads "Not shown to you"), `portfolio-no-objectives-1440` (a workspace with none: 1 page link, no "Serves", no switch), `portfolio-no-money-1440` (no value typed anywhere: no money columns and no foot row), `portfolio-ai-off-1440` (the same as the default, D76), `portfolio-empty` (C24: "No projects yet", "A project holds the notes, tasks and dates of one piece of work.", "New project"), `portfolio-loading`, `portfolio-error`, `portfolio-no-access` (guest: "You cannot see this page.").

7. **Edge cases.** With 1 project the headline reads "1 project. On track." and the rank column hides. With 20 projects and the 1 at risk at rank 15, the headline still names it. With 500 projects the list loads 50 at a time, and the palette finds a project by name. A name of 60 letters is cut on 1 line and whole in the panel. With text 40 percent longer the headline wraps to 2 lines. A project with no due date reads "No due date" and its bar ends at its last task's date with an open end. Done projects sit in a closed group at the foot, "Done 2". A project the reader cannot open is in no row, no count and no rank.

8. **Data.** Projects, leads, dates, counts, ranks per reader and "8 days left, 4 tasks open" are in `FACTS-F.md` section 1. Objectives and "3 of 6" are in section 3, money and the foot row in section 5, the pixels in section 7 and the row heights in section 8. Meridian's numbers are in `FACTS.md`.

9. **Rival row.** Orbit: none, the app has no such screen. Projects are a sidebar list (study 04, line 258). The nearest file is `web-roadmap.webp`. Paca: `paca-live/home-1440.png`.

Orbit's "All projects" timeline draws every task of every project, grouped by status, with "0/8" per group. It has Cycles, which are time boxes of tasks with a first and last day (study 04, line 179). Paca's home has 4 stat cards, a "Projects" box that shows a name, 1 line of text and a date for each project, and a "Waiting tasks" list.

CircleAI is better in 3 ways. Each project is 1 row with its count, its state and the reason, where Paca's box shows no progress (`paca-live/home-1440.png`). The row names the objectives the project serves, and neither rival has objectives, key results or value (D191). Value and expected ROI exist, with the formula on screen.

The rivals are better in 3 ways. Orbit's timeline can be dragged and shows every task across projects in 1 view. Paca's "Waiting tasks" finds stale work that the D33 rule misses. A team with no money to track gains nothing from the role rules.

Beyond the 2 rivals, from search results that I did not read as pages: Asana lets a team add its own priority field to a portfolio, and Linear and Asana let a person write a status update per project.

10. **Rejected.** The list and the timeline stacked on 1 page, because at 20 projects the timeline falls below the first screenful and the page then has 2 scrolling tables. A dashboard of tiles with totals, because a sum of tasks across unlike projects answers no question (rule 13, D182).

11. **Backend.**

From the base app: projects, members, milestones with dates, task counts and statuses.

From the CircleAI service: the lead, start and due date of a project where the base has none, the rank, "Why it matters", value and cost, the "Serves" links, the state rule of D33 per project, and the reader filter. `GET /portfolio?period=2026-Q4` answers with the rows the reader may open, their rank among those rows, and money only for the roles of `_cross-F.md` section 5. `POST /projects/{id}/rank-move` takes "up" or "down" (D181). `PATCH /projects/{id}/value` writes 1 audit row. The count in the "Insights" link is stored and counted again when a source changes.

**Guest.** Lukas has no link to this page, and the address shows the no-access state with no project name.
