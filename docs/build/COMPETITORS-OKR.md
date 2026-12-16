# Competitors: objectives, success metrics and results tracking

Research date: 2026-12-16. All pages read or searched on that date. Everything is paraphrased. "Verified" means a help or docs page was read or returned by search. "Unverified" means I could not open a primary page, so treat it as a lead.

Question: how do other tools let a team define objectives and success metrics for a project, track them to the end, show met and missed results, and help the team meet them?

## 1. Comparison table

Legend: Y = documented, P = partly or by workaround, N = not found, ? = could not verify.

| Tool | Metric fields (start, current, target, unit) | Auto progress from tasks | Check-ins and reminders | Health values | Roll-up | Close with final result | Missed goal handling | Forecast |
|---|---|---|---|---|---|---|---|---|
| Linear | N (no key result or metric object found) | Y, issue completion per project | Y, admin-set schedule, nudges, "update missing" icon | On track, at risk, off track | Y, initiative to projects and sub-initiatives | P, status Completed or Canceled, no score | N | N (chart of completed issues only) |
| Asana Goals | Y, start/current/target, percent, number, currency | Y, tasks, milestones, approvals in linked projects/portfolios; sub-goal roll-up | Y, owner picks weekly to quarterly reminders | On track, at risk, off track, plus closed statuses | Y, sub-goals average or sum | P, "closed" status options | ? | N |
| ClickUp Goals | Y, targets: number, currency, true/false, task | Y for task targets; number and currency are manual or via automation | ? | Percent color only (not confirmed) | Y, goal folders | ? | ? | N |
| Notion | P, DIY properties and a progress formula | N (rollup of related rows only) | N native | DIY select property | P, relation plus rollup, with a rollup-of-rollup limit | P, retro templates only | N | N |
| monday.com | P, via board columns and templates | Y by automation recipes (vendor claim) | P, automations | Status column; AI "at risk" flags (vendor claim) | P, dashboards | ? | ? | AI risk (vendor claim) |
| Atlassian Home / Goals (Atlas) | P, success measures; scoring 0.0 to 1.0 | N confirmed (community asks for it) | Y, monthly owner reminder | On track, at risk, off track, plus pending, paused, completed | Y, sub-goals and linked projects | P, Completed status; learnings in a separate article | P, learnings page | N (AI draft of updates, beta) |
| Lattice | Y, start and target for quantitative, binary option, Salesforce | P, objective bar from key results | Y, reminders, goals shown in 1:1s | ? | Y, objective from key results | Weak (users report goals cannot be completed) | ? | N |
| Perdoo | Y (KR and KPI types; exact fields unverified) | P via integrations | Y, weekly team, monthly company cadence | On track, needs attention, off track (lead's confidence) | Y, drivers to objective | Y, close form with 1 to 5 stars, status, learnings | Y, clone, move or keep active | N |
| Weekdone | P | P | Y, weekly plans, progress, problems; Friday emails | ? | Y, team and company | ? | ? | N |
| Productboard | Y, KR with start, current, target | N documented for KRs (status-based progress for features) | ? | Y, with auto roll-up rules | Y, health roll-up | ? | ? | N |
| WorkBoard / Ally.io | Y for WorkBoard; connectors to HubSpot, monday, Power BI | P via connectors | Y, confidence rating with narrative | Calculated red/yellow/green plus human confidence | Y | ? | P, AI drafts an action plan | Y, KR prediction |
| Viva Goals (was Ally.io) | Y | Y | Y | Y | Y | Y, score, closing note, reflection meeting | Y | N |
| Orbit | not found as an OKR tool | | | | | | | |

## 2. Per-tool notes

### Linear
- Initiatives group projects under a company goal. Status values: Proposed, Planned, Active, Completed, Canceled. Health comes from the latest update (on track, at risk, off track). https://linear.app/docs/initiatives
- Initiative view colors each project by its last update (green, yellow, red, gray for none) and charts completed issues over time. Same page.
- Updates: the lead or owner writes the first, then any member can post. Admins set a daily, weekly or biweekly schedule. Reminders go only to the lead of in-progress projects, with follow-ups 1 and 2 working days later. A project shows "Update Missing" once overdue by one cycle plus 3 days, and the icon turns gray after longer silence. https://linear.app/docs/initiative-and-project-updates
- Updates can post to Slack and land in the Inbox. Per-project bell sets default, custom or off.
- Gap: no metric, target or key result object found in the pages I read. A third-party blog maps initiatives to objectives and projects to key results (https://www.resumelens.org/blog/linear/linear-initiatives-and-roadmap), which is a reading, not a feature.
- Could not verify: complaints from forums. Fetch of /docs/project-updates returned 404.

### Asana Goals
- Manual goals take current and target values with percentage, number or currency. Automatic goals link projects or portfolios (limit once 10, now reported as 100) and count tasks, milestones and approvals. Sub-goal roll-up averages percent goals and sums number and currency goals. https://help.asana.com/s/article/progress-status-and-connecting-work-to-goals (via search summary)
- Status updates use on track, at risk, off track. Owner picks weekly, biweekly, monthly or quarterly reminders. Closed statuses exist under a "Closed" group when posting a status. https://help.asana.com/s/article/setting-and-tracking-progress-towards-goals (direct fetch returned only navigation, so details come from search summaries)
- Complaints (forum): the "Related work" list does not drive progress. Auto progress cannot pick a project section, only whole tasks. Users want a narrative with highlights from linked projects. One long-time user said they went back to spreadsheets. https://forum.asana.com/t/automate-goal-progress-by-tasks-from-specific-project-sections/1017347 , https://forum.asana.com/t/add-progress-status-tab-to-goals-include-highlights-pulled-from-any-linked-projects/105847 , https://forum.asana.com/t/questions-about-asana-goals-feature-and-feedback/97666
- Could not verify: final-score concept, what happens to missed goals.

### ClickUp Goals
- A goal holds targets of type number, true/false, currency or task. Goal percent updates as targets update. Task targets follow task status. Number and currency targets are manual unless you add an automation. Goal folders support company, team and person cascades. https://help.clickup.com/hc/en-us/articles/6325733579671-Create-a-Goal (via search summary; direct fetch 403) and https://clickup.com/features/goals
- Complaints: only a feedback-board request that the Goals UI is inconsistent with the rest of the product. https://feedback.clickup.com/feature-requests/p/goal-section-make-the-ui-and-flow-consistent-with-the-rest-of-clickup . No goals-specific forum threads found.
- Could not verify: reminders, health labels, closing, plan limits.

### Notion
- No native goal object found. Official guide builds OKRs as linked databases with owners, timelines and a progress formula (current minus start, divided by target minus start). https://www.notion.com/help/guides/how-to-create-okrs
- Third-party walkthrough: relation from key results to objectives, then rollup average. A rollup cannot read another rollup, so a helper formula is needed. https://www.notion.vip/insights/achieve-your-goals-okrs-in-notion (unofficial)
- Retros: post-mortem and sailboat templates, manual. https://www.notion.com/templates/category/retrospective
- Could not verify: any 2026 native goals feature. Project database health is a field you add yourself.

### monday.com
- Marketing pages say goals sit in boards, progress follows status via automation recipes, and AI agents flag at-risk goals from update wording and trends. https://monday.com/blog/project-management/goal-trackers/ . These are vendor claims, not help-center docs.
- Native rule that sets a key result to at risk from board status: not confirmed. Third-party n8n template does it from variance. https://n8n.io/workflows/9831
- Help article "OKR management using monday.com" returned 403, so it is unread. https://support.monday.com/hc/en-us/articles/4402057681298-OKR-management-using-monday-com

### Atlassian (Home goals, formerly Atlas)
- Owner sets on track, at risk or off track in a monthly update, or pending, paused, completed. Admin picks one scoring method for the whole workspace: score 0.0 to 0.3 off track, 0.4 to 0.6 at risk, 0.7 to 1.0 on track. Owners get a monthly reminder. Updates can be deleted only in the week posted, which protects history. https://support.atlassian.com/platform-experiences/docs/use-goal-status-to-track-objectives-and-key-results
- Updates cover status, risks and learnings. Rovo drafts a weekly update from Jira work (open beta per search summary). https://support.atlassian.com/platform-experiences/docs/what-is-a-goal/
- Gaps: a community user asked for goal progress from completed Jira issues and no built-in answer was confirmed. https://community.atlassian.com/forums/Atlassian-Home-questions/Can-I-automate-Goals-progress-based-on-completed-linked-Jira/qaq-p/3043761 . A thread on "Jira native OKR feature gaps" exists but its body could not be read. https://community.atlassian.com/forums/Goals-and-Projects-discussions/Atlassian-Goals-Jira-Native-OKR-Feature-Gaps-and-Limitations/td-p/3224810
- Another community post notes status and score cannot be separated for targets.

### Lattice
- Key results take start and target for numbers, or binary done or not done, with a Salesforce option. Goal cycles group goals by period. https://help.lattice.com/en-us/articles/16542061-create-a-key-result
- Objective progress bar updates from key results. Goals appear in 1:1s and check-ins. https://lattice.com/platform/goals/okrs
- Complaint (Capterra review): cannot mark goals complete, so reminders continue until the goal is deleted. https://capterra.com/p/151676/Lattice/reviews/?page=8 . One review only.
- Could not verify: statuses and closing (help article 16541103 returned 404).

### Perdoo
- Goal types: ultimate goal, strategic pillar, objective, key result, initiative, KPI. https://support.perdoo.com/en/articles/14092782-goals-types-in-perdoo
- Status is the lead's confidence: on track, needs attention, off track. Objective counts as achieved near 70% progress. Every change is logged on the objective timeline. If an on-track OKR is missed, review why the forecast was wrong. https://www.perdoo.com/blog/okr-confidence-levels/
- Cadence: team OKRs weekly, company OKRs monthly. https://support.perdoo.com/articles/2946003-define-okr-updates-check-in-frequency
- Closing: lead opens Close, rates execution 1 to 5 stars, picks closing status (achieved, partially achieved, missed, postponed, cancelled), answers learnings and next steps. Draft save allowed. Closed objective locks its KRs until reopened. Unfinished OKR: clone it, move its timeframe, or keep it active (Perdoo keeps reminding). https://support.perdoo.com/en/articles/2483073-close-okrs
- Could not verify: KR start, target and direction fields; integrations (a monday integration page exists: https://support.perdoo.com/en/articles/12891522-monday-com-integration).

### Weekdone
- Weekly plans, progress, problems form linked to OKRs; reminders; Friday OKR progress emails; Teams app. https://weekdone.com/product , https://weekdone.com/team-alignment
- Complaint (G2): weekly check-ins blur direction setting and task tracking. https://www.g2.com/products/Weekdone/reviews
- Could not verify: health labels, closing.

### Productboard
- Key result has start, current, target, a status, and an optional health update. Progress entry documented as manual. https://support.productboard.com/hc/en-us/articles/29223362626067
- Health roll-up: parent gets a computed health once more than half of children have health, one off-track child makes the parent off track, and a manual parent update wins over later child changes. https://support.productboard.com/hc/en-us/articles/15046240330259
- Could not verify: how objective progress is computed from KRs.

### WorkBoard and Ally.io
- WorkBoard: system computes red, yellow, green from target and current; owner adds a confidence rating with narrative; teammates are notified. Key result predictions project where it will end the quarter. GenAI drafts an action plan. Connectors push progress from HubSpot, monday and Power BI. https://workboard.com/blog/results-confidence-predictions.php , https://help.workboard.com/en/articles/13341532-workboard-product-innovation-blog . Support slide decks, not a single help page.
- Ally.io was bought by Microsoft in Oct 2021 and became Viva Goals. https://blogs.microsoft.com/blog/2021/10/07/microsoft-acquires-ally-io-to-improve-employee-experience-by-aligning-peoples-work-with-team-goals-and-company-mission/
- Viva Goals retired on 2025-12-31 with no migration path (export to API, Excel, PowerPoint). https://learn.microsoft.com/viva/goals/goals-retirement . This leaves a gap for ex-Ally customers.
- Viva Goals closing flow is the clearest published model: final metric, auto-recommended score (0.7 reached equals 0.7), editable, closing note, then a reflection meeting with highlights, lowlights, learnings and a review of OKR quality. Score bands: 0.0 to 0.4 red, 0.5 to 0.6 yellow, 0.7 to 0.9 green, 1.0 flagged as maybe not stretching enough. https://learn.microsoft.com/en-us/viva/goals/viva-goals-healthy-okr-program/close-okrs-overview (dated 2025-08-21)
- WorkBoard complaint (G2 summary): hard for beginners. https://www.g2.com/products/workboard/reviews (search summary only)

### Orbit
- No product named Orbit found in the OKR space in searches. Not covered. If you meant a specific vendor, give the URL.

### Cross-tool complaint themes (all vendor-written, so biased)
- Stale updates because the tool sits apart from daily work. https://www.tability.io/odt/articles/okrfails-why-okrs-suck-according-to-reddit-users-and-what-to-do-about-it
- One estimate: 15 key results over 5 teams means 75 manual updates a week. https://www.waymakeros.com/learn/okrs-fail-in-spreadsheet.md
- Goals forgotten until next quarter, goalposts moved (Reddit quotes inside the Tability piece). I did not open Reddit directly.

## 3. Best in class per capability

| Capability | Best | Why |
|---|---|---|
| Metric definition | Asana, Productboard, Lattice | Start, current, target with unit types |
| Auto progress from work | Asana (tasks, milestones, approvals across projects) | Closest to "work drives the number" |
| Reminders and missed-update signal | Linear | Scheduled, escalating nudges and a visible stale icon on the project |
| Health with judgment | Perdoo, WorkBoard | Human confidence next to a computed value, with a log |
| Health roll-up rules | Productboard | Explicit rule, manual override that sticks |
| Closing and score | Viva Goals (retired), Perdoo | Final value, recommended score, closing note, learnings, stars |
| Carry over of missed work | Perdoo | Clone, move or keep active |
| Forecast | WorkBoard | Predicts end-of-quarter result |
| Audit trail | Atlassian | Updates can only be deleted in the week posted |

## 4. Missing everywhere

1. Objectives tied to meetings. No tool creates or updates a metric from a recorded conversation. This is CircleAI's opening.
2. A deadline change that moves the goal. Task dates and goal health live apart, so a slipped deadline does not flip health on its own.
3. Plain-reason health. Tools show a color, rarely a short computed reason ("3 of 5 tasks due this week are open").
4. Met and missed on the same page as the plan. Results sit in a closed state, not in the project's history next to what was promised.
5. Proof of the number. Few tools link each metric change to the task, meeting line or document that caused it.
6. Learnings that return. Learnings are free text and are not shown when a similar project starts.
7. Direction (lower is better) is not documented in any page I read, so I cannot confirm it exists.

## 5. Ten recommendations for CircleAI, ranked by impact

1. Propose metric changes from meetings. After a recorded meeting, suggest "metric X is now N" or "deadline moved to D" with the source line, and let the owner accept. Reason: nobody else does it, and it removes the manual update that makes tools go stale.
2. Define a metric with start, current, target, unit and direction (up or down is better). Reason: direction is the field most tools leave unclear, and "reduce errors from 40 to 10" breaks without it.
3. Compute progress from tasks by default, with manual override and a visible source. Reason: Asana users complain when only whole tasks count, so allow weights or sections.
4. Show health as on track, at risk, off track, achieved, missed, with a computed value next to the owner's confidence. Reason: Perdoo and WorkBoard show that both are needed, and the gap is where help is needed.
5. Make deadline changes move health. A task or milestone slip should mark the linked metric at risk and say why in one sentence. Reason: this is unique to your meeting-to-deadline flow.
6. Schedule check-ins with escalating nudges and a stale marker on the project card. Reason: Linear's pattern gets updates without nagging the whole team.
7. Add a close step with final value, recommended score, closing status (achieved, partially achieved, missed, postponed, cancelled), and learnings. Reason: Viva Goals and Perdoo prove the shape, and Viva's retirement leaves users to win.
8. Offer clone, move or keep active for missed metrics, with the missed result kept on the old project. Reason: Perdoo's choices stop people hiding misses by editing dates.
9. Roll up to a portfolio with a clear health rule (Productboard style: one off-track child sets the parent unless the owner overrides with a note). Reason: leaders need one number, and a stated rule avoids distrust.
10. Keep an append-only update log and add a forecast line ("at this pace you land at N by the due date"). Reason: Atlassian's delete limit protects history, and a plain linear pace estimate gives WorkBoard's predictions without a model.

Cut-line: templates (OKR, project goals, post-mortem) are cheap and Notion shows demand, but they rank below the ten because they do not change outcomes alone.

## 6. What I could not verify

- Direct reads failed (403 or 404) for ClickUp help, monday help OKR article, Asana goals help article body, Lattice update article, Linear /docs/project-updates, and the Atlassian community gaps thread. Those tools rely on search summaries.
- Orbit: no OKR product found.
- monday.com native at-risk rules, ClickUp reminders and health, Lattice statuses and closing, Weekdone health and closing, Productboard objective math, Perdoo KR fields.
- Real user complaints came mostly from vendor blogs, Asana's forum, one Capterra review and G2 summaries. I did not read Reddit threads directly.
- Forecast and AI features are from vendor pages and may be marketing.
- No pricing or plan gating checked.
