# Workload gaps, 26 Dec 2026

Scope: `/workload` (Team load, Objectives), the member panel, Rebalance, Ask for help, My tasks "Your load" card, and the project Work page in list and board view. Pi build 36bf452. Tested with Playwright only, no Neo. Boards are `Workload-gap-*-1440.dc.html` in this folder, added to `canvas.json` on the Screens page at y 70600. Test results are in `docs/build/GAPS.md` under "Workload tests and gaps 26 Dec".

## What a person or lead can do today

- See load per person against capacity for Sprint, Week, Month, Quarter, Year, with overdue and blocked counts, and open one person.
- Set capacity by hand, get Rebalance suggestions, Accept with Undo.
- Ask for help from My tasks, answered with Accept or Decline in the Inbox.
- On the Work page, change owner, due date and status. The list shows the owner and due date. The board shows title, date and status chips only.

## Competitor evidence (public pages only, read 26 Dec 2026)

| Product | What the public page says, in my words | Source |
| --- | --- | --- |
| Asana Workload | Bars per person across projects, capacity by task count, hours or points with a weekly maximum, bar turns red when over, drag a task to another owner or date. Time off is not mentioned on that page. | https://asana.com/features/resource-management/workload.md |
| monday.com | Workload view shows who is over and who has room, drag to rebalance. Admins set a work schedule, a holiday schedule and personal time off, and on Enterprise members log their own time off. A separate AI agent recommends who to reassign to with a reason. A community request says time off is not fully native in the view, so check before relying on it. | https://support.monday.com/hc/en-us/articles/36305176145682-Managing-resource-schedules-and-time-off, https://monday.com/w/ai-templates/ai-agents/team-scheduler (search snippet only) |
| Motion | Workload view per team or personal, 7 to 90 days. Capacity is work hours minus meetings minus unfinished scheduled tasks. Expand a person to see tasks, events and overdue. Fix overload by hand. A toggle shows out-of-office events. No automatic overload alert described. | https://www.usemotion.com/help/project-management/capacity-planning.md |
| Float | Time off and public holidays reduce capacity, people can be part time with hours per day, live over-capacity warnings and overtime indicator. | https://www.float.com/planning, https://support.float.com/en/articles/13847946-capacity-planning-and-resource-scheduling (search snippets only) |
| Tempo Planner (Jira) | Resource and team views colour over and under capacity, holiday and workload schemes, people plan their own time off, optional calendar sync. | https://help.tempo.io/planner/latest/overview-of-resource-planner, https://www.tempo.io/blog/intelligent-capacity-planning (search snippets only) |
| Linear | Triage rotation assigns incoming issues and skips people who are inactive or out of office, but the page says it does not balance existing workload. Triage Intelligence suggests assignees and labels. No workload or capacity page found. | https://linear.app/docs/triage |
| Notion | No built-in workload view. Manager guide suggests a board grouped by owner and a timeline for overlap. | https://www.notion.com/help/guides/managers-view-what-everyones-working-on (search snippet only) |
| ClickUp | Per-person capacity limits in Workload view. Page itself returned 403, so details beyond the search snippet are **not verified**. | https://help.clickup.com/hc/en-us/articles/30799771936279-Set-capacity-limits-in-Workload-view |
| Jira (native) | Page returned 404. **Not verified.** | |

Nobody in the pages I could read shows a burnout streak, a no-rest count or a link from load to key results. That is the room for CircleAI to be different.

## Ranked gap list

Who: M member, L lead or admin, T team. Effort: S under 3 days, M under 2 weeks, L over 2 weeks.

| ID | Gap | Helps | Competitor evidence | Effort | Backend needed | Board |
| --- | --- | --- | --- | --- | --- | --- |
| G01 | No strain signals. Today a person is red or not for one week. Add over-capacity streak, weeks with no day off, overdue pile, and an optional after-hours count the member turns on. Chips with a reason, never a score. | L, M | Red bar only (Asana, Tempo, Float). Streaks not described anywhere I could read. | M | Weekly load history per member (the quarter trend already stores periods), `GET /workload/members/{id}/strain`, opt-in flag for after-hours | `Workload-gap-strain-1440` |
| G02 | Capacity is one number per person per week, typed by hand. No leave, holidays or part-time days, so a short week looks red. | L, M, T | Float, monday, Tempo all build capacity from schedule, holidays and leave. Linear skips out-of-office people. | L | `time_off`, workspace holiday list, per-person working days and hours, capacity computed per day | `Workload-gap-timeoff-1440` |
| G03 | Owner pickers (list, card, task panel) are a plain people list. No load, no suggestion, no handoff note, no record of why. | L, M | monday AI agent suggests with a reason. Linear suggests assignees but ignores workload. | M | `GET /workload/suggest-assignee?task=`, `note` on the assign event and shown in task history and the new owner's Inbox | `Workload-gap-assign-1440` |
| G04 | Board cards and list rows show no points and no load. No group by owner, so no dragging a task from one person to another. | L, T | Asana drags tasks between owners in Workload. Notion manager guide groups a board by owner. | M | None for points (estimates exist). Group by owner is client side. Drop preview uses the existing workload read | `Workload-gap-board-1440`, `Workload-gap-assign-1440` (Pts column) |
| G05 | No personal plan. "Your load" is one bar and a help button. | M | Motion personal workload view. | M | Reuse member endpoint. "Move to next week" is a due date change | `Workload-gap-myweek-1440` |
| G06 | No bulk reassign. Select exists on Work but only some actions. | L | Asana and monday drag many. | S | Reuse `rebalance/apply` shape (task ids, to user, undo) as a general `POST /tasks/move` | `Workload-gap-assign-1440` |
| G07 | No weekly digest for members or managers. Notices exist only in Inbox for help requests. | M, L | Not described by competitors I could read. | S | Weekly job, Resend already used for mail | `Workload-gap-myweek-1440` |
| G08 | Load is not linked to key results. A key result owned by someone over capacity looks the same as any other. | L | Not described by competitors I could read. | S | Join member load to key result owner. Show "owner over capacity 3 weeks" on the key result and Objectives matrix | Chips in `Workload-gap-myweek-1440` and strain panel |
| G09 | Transparency is thin: no "why is this on me" (who assigned, when, why), and a member cannot see what their lead sees about them. | M | Motion has Team and Personal views, which separate the two. | S | Activity row already exists for moves. Add a read-only "Visible to you and managers" line and the activity link on the task | Panel in `Workload-gap-strain-1440` |
| G10 | Fix the plain bugs in the test list in `docs/build/GAPS.md`: unit and number disagreements, legend, over-capacity colour. | All | n/a | S | See bugs | |

## Questions for the owner

1. Is after-hours work an acceptable signal if the member turns it on, or should the product never measure it?
2. Should a member see the same strain chips a lead sees about them (boards assume yes, with the line "Visible to Priya and managers")?
3. Is "no day off" counted on weekends only or any day with no work due? Boards use any day without due work.
4. Should an assignment with a handoff note ask the new owner to accept, or just happen with Undo (today: just happens)?
5. Which country list for holidays at first: Vietnam only, or any?

## Not verified

Float, Tempo, monday AI agent and Notion pages were read from search summaries only. ClickUp and Jira pages could not be read. No competitor product was used, only public documentation.

## Bugs found on build 36bf452 (details in docs/build/GAPS.md, "Workload tests and gaps 26 Dec")

1. My tasks shows two overdue numbers on one page (20 or 101 in the header, 9 or 10 in the load card and in Workload).
2. Sidebar My tasks badge and page header open count differ (220 and 213).
3. Board owner chips use initials, so Member One and Member Two are both "RM". The overdue chip is cut and hides the owner chip.
4. Names truncate to "Role Memb..." in the Workload table and "Role ..." in the Work list when a panel is open.
5. Over-capacity bars are blue, the Blocked legend has no swatch (coordinator says fixed on b18c832).
