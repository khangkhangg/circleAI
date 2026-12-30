# Owner decisions, 30 Dec 2026

Docs only. No code or other doc was edited, nothing was committed, the Pi was not touched.

Sources: the 35 NEEDS-OWNER rows of `GAPS-TRIAGE-30-Dec.md`, the matching rows in `GAPS.md`, the 16 owner questions in `GAPS-STATUS-28-Dec.md`, the section "Neo firm workflow (30 Dec)" of `GAPS.md`, and the owner's standing decisions. `GAPS-TRIAGE-30-Dec-2.md` did not exist when this was written.

Already decided, so not asked again: mail provider is Resend and works (28 Dec), owners and admins see private projects in full (28 Dec), Projects header counts cover every project (28 Dec), Docs template chips stay visible (29 Dec, row N5-23).

Of the 35 NEEDS-OWNER rows, 15 need a ruling and are below. The other 20 need a live check, a device, a key or a second member. They are in the last section.

How to read it: size S is under 30 lines, M is one feature on one screen, L touches the service and several screens. "Not verified" means I did not check how Linear or Notion do it.

Six Workload rows (G01, G02, G03, G05, G07, G08) share one scope ruling, so question 1 covers all six with one answer each.

## Top 8, they unblock the most rows

### 1. Workload extras (rows G01, G02, G03, G05, G07, G08)

Question: which of the six extra Workload features do you want built now?

Options:
- Build none, keep Workload as it is.
- Build only G03 (suggest an assignee).
- Build all six, one after the other.

Recommended: build only G03. The 27 Dec note says wait on G01, G02, G05, G07 and G08 and yes on G03 because it saves a click in Rebalance. Linear and Notion have no matching view (not verified).

Built once answered, per row:

| Row | Feature | Size |
| --- | --- | --- |
| G01 | Strain streaks | M |
| G02 | Time off and holidays | L |
| G03 | Suggest assignee | M |
| G05 | My week plan | M |
| G07 | Weekly digest (mail through Resend) | L |
| G08 | Key result owner load | M |

### 2. Server paging for the Projects and Workload lists (rows WG01, N8-04, N9-01, N10-11, UF20, R4-10)

Question: may the service page and cache the Projects and Workload lists, even if it changes which projects show first?

Options:
- Page by 50 with a cached task count per project (the Workload scan today stops at 50 shown and 200 scanned, `workload.py:21-22`).
- Keep the cap and add a clear "showing 50 of N" line with a search that reaches all.
- Leave it and accept the slow first load.

Recommended: page with a cached count. It is the only one that fixes the 108 against 6 mismatch and the slow first load, and Linear loads lists by cursor pages (not verified).

Built: service paging and cache, picker search over all projects. Size L.

### 3. Rebalance look-past (row UF03)

Question: should Rebalance move tasks that fall outside the visible date range?

Options:
- Yes, look at all open tasks of the person.
- Only the visible range, as now, and say so.
- Ask in the dialog with a switch.

Recommended: yes. The 28 Dec dialog said "Nobody is over capacity" while the page showed 1 over, which is the worst mismatch. Linear does not rebalance load (not verified).

Built: remove the 1 day skip in `workload.py` and show the range used. Size M.

### 4. Which date is launch (row UF24)

Question: is the launch date the Release page date or the last milestone date on Home?

Options:
- The Release page date, Home reads it.
- The last milestone date, the Release page reads it.
- Show both and label each.

Recommended: the Release page date, and Home says "No launch date" until one is set. One source stops two dates for one project. Linear uses the project target date (not verified).

Built: Home header reads the release date. Size S.

### 5. Who may delete a task (row UG21)

Question: may a plain member delete a task made by someone else?

Options:
- Creator, admin and owner only.
- Any member.
- Admin and owner only.

Recommended: creator, admin and owner. A creator can still clean up and others cannot remove work by accident. Linear lets members delete issues in most plans (not verified).

Built: hide Delete in the menu and refuse in the service for others. Size M.

### 6. Empty quality fields (row UG20)

Question: what should a bug page show when the project has no quality fields set up?

Options:
- A one line hint with a "Set up quality tracking" link, no empty fields.
- Show the empty fields (Severity, Found in build, Environment) with a banner.
- Create the quality fields the first time a Bug label is used.

Recommended: the one line hint with the link, which is what the page shows today. It adds nothing new. Notion shows only the properties you added (not verified).

Built: nothing new if you agree, only close the row. Size S.

### 7. Key result roll-up when no value is set (row OKR-5)

Question: when a key result has no value yet, does it count as 0 percent or is it left out of the objective?

Options:
- Count as 0, so progress starts low and goes up.
- Leave it out, so progress shows only what is measured.
- Count as 0 but show "Not counted yet" next to the number.

Recommended: leave it out and show "Not counted yet", which the Pi already shows in the pill, lane header and Who row. Counting 0 makes a new objective look late. Linear initiatives only roll up issues that exist (not verified).

Built: one rule in `objectives.py` and its tests. Size S.

### 8. Thread pane header (row UK12)

Question: should the chat thread pane use the shared panel shell like other panels?

Options:
- Keep its own `ThreadHeader`, as built.
- Move it into `PanelShell` so it gets the border on scroll and the same close button.
- Keep it and copy only the scroll border.

Recommended: keep it and copy only the scroll border. The thread fits its pane even at 420 px height, so the header cannot scroll. Notion's comments pane has its own header (not verified).

Built: one border rule. Size S.

## Workload and capacity

### 9. Judge the Rebalance dialog against its board (row UF07)

Question: does the Rebalance dialog look right next to its board in `design-debate/project/`?

Options:
- Accept as built.
- Send a list of changes.

Recommended: accept as built. I cannot judge taste from code, so look once at `ux-F-rebalance-dialog-1440.png`. Built after the answer: your list, size S per item.

### 10. Judge the Workload team view against its board (row UF11)

Question: does the Workload team view match its board?

Options:
- Accept as built.
- Send a list of changes.

Recommended: accept as built, same reason as question 9. Built after the answer: your list, size S per item.

### 11. Board lane for a person with no cards (row "Who with no cards")

Question: should the board show an empty lane for a Who person with no cards?

Options:
- No empty lane.
- Show every member as a lane.
- Show empty lanes only when the board is filtered to one team.

Recommended: no. Group by Owner already shows every member. Linear hides empty groups by default (not verified). Built: nothing, close the row. Size S.

## Check-ins and display

### 12. Toast style (row UI08)

Question: should "Key result deleted" use the one global toast or the dark pill from the board?

Options:
- One global white card toast (`ui/sonner.tsx`), as built.
- The dark pill from the board, for the whole app.
- The dark pill only for delete messages with Undo.

Recommended: the dark pill for the whole app. One style is easier to keep right. Notion uses a dark toast at the bottom (not verified). Built: restyle `ui/sonner.tsx`. Size S.

### 13. Comma as decimal mark (row UI11)

Question: should check-in values accept "1,5" as one and a half in English?

Options:
- Accept a comma and a dot in both languages.
- Accept a comma only in Vietnamese.
- Refuse a comma in English, as now.

Recommended: accept both. The app is global and many keyboards use a comma, so "Enter a number." for "1,5" feels broken. Linear and Notion follow the browser locale (not verified). Built: one parse step in the check-in value. Size S.

## From the firm workflow test

Findings are in `GAPS.md`, section "Neo firm workflow (30 Dec)". No triage row id exists for these, so the finding number is used.

### 14. Complete project action (finding F14)

Question: should a project have a Complete action next to Archive, and what does it do to open tasks and objectives?

Options:
- Complete only when every task is done and every objective is closed, otherwise the action is disabled with the reason.
- Complete at any time and ask what to do with open items (move to another project, mark Canceled, or leave open).
- No Complete action, the owner archives and the status stays free.

Recommended: the first, with a "Complete anyway" choice that asks about open items. The firm test finished 12 of 12 tasks and the project still could not read as complete (empty milestone "Design", key result "Not started", no menu action). Linear marks a project Completed by hand and keeps open issues as they are (not verified).

Built: Complete in the project menu, a status value, a check of open tasks and objectives in the service, and a Completed filter and badge. Size M.

### 15. Ticket Type field (finding F1)

Question: should a task have a Type field (Task, Story, Bug, Test, Epic, Decision) apart from labels and the description Template?

Options:
- A real Type field with an icon in the row, seeded values, and the Template menu only fills the description.
- Keep labels as the type and drop Template naming confusion.
- A Type field that is optional per project, off by default.

Recommended: a real Type field with an icon in the row. The firm test faked types with a title prefix and the Template menu offers Bug, Review and Client request, which are not types. Linear uses labels and issue templates, with no type field (not verified). Notion uses a Type select property (not verified).

Built: Type field in the service and task panel, row icon, filter and group by, seed values per project. Size L.

### 16. Teams object and chat channel link (findings F3 and the "All teams" filter)

Question: should there be a Teams object that owns projects and members, and should a chat channel belong to a project?

Options:
- Teams are real: members, projects and a default channel, with a Teams page and a team filter that lists real teams.
- Keep only the "All teams" filter as a label on members.
- Teams as real objects, and channels link to a project but a project may have no channel.

Recommended: the third. The firm test had 3 projects with no channel, 34 channels in one flat list, and no project field on New channel. A real Teams object serves the "firm with many teams" case you described. Linear has Teams as the top level (not verified). Slack-style channels with a project link is the common pattern.

Built: Teams table and page, project to team link, channel project field, grouped channel list. Size L. If you pick the second option only the project field on channels is built, size M.

### 17. Target required on a key result (findings F15 and F18)

Question: must a key result have a Target when it is created?

Options:
- Required at creation, with Start defaulting to 0.
- Optional, but the first check-in asks for a Target.
- Optional, and a missing Target shows "No target" instead of Done.

Recommended: required at creation. Without a Target a check-in of 100 showed an empty state chip, and adding Target 100 afterwards flipped the key result to Done 100% at once, and Target 1000 set after a check-in showed a red "Missed". Linear's project progress needs a set scope and Notion has no key results (not verified).

Built: required Target in the key result form and service, the same-as-Start refusal message kept, a test. Size S.

## Also open from the 28 Dec file, not in the triage rows

| Ask | Recommended | Size |
| --- | --- | --- |
| N2-04, where does Switch workspace live | Top menu plus one More row on a phone | S |
| UH11, Check in as a page or a panel | Page now, as built | S |
| Use the all-statuses endpoint `GET /api/v1/workspaces/{ws}/statuses` (28 Dec question 15) | Yes, if it is stable on the base app (not verified) | S |
| N4-09, N7-11, UE14 to UE17, G09 | Make the three Home header lines one size, drop shadows, 14 px section titles | M |
| Name and logo, Vietnamese wording, audio deletion period, Chat and Docs switch-off | Needs your own words | not sized |

## Needs a device, key or account

`GAPS-TRIAGE-30-Dec-2.md` does not exist yet, so this comes from `GAPS-TRIAGE-30-Dec.md` and `GAPS-STATUS-28-Dec.md`. Add its rows when it appears.

What you provide:

| Need | Rows it unblocks |
| --- | --- |
| A second member login for the Pi workspace and one guest | 2003, member and guest roles, Harbor & Finch checks, about 60 rows of GAPS-REVIEW-1 |
| A test model key (not the real one) | AI rows in GAPS-REVIEW-1, Ask |
| A real model key and a microphone | Real transcripts and speakers |
| An iPad or a real touch phone | 390 touch drag, UH09, UF12 on touch, hover rows UM01 to UM04, UK05 |
| A project with release tracking turned on | RJ16, UF25 to UF29, Q03, RJ05 |
| A blocker ticket in the data | UM09 (all 63 tickets are low) |
| Data with an over-capacity person who has movable tasks | UF04, UF05, UF06, UF22, UF23 |
| Your yes to delete old Pi backups (`circleai.sqlite.before-*` 229 MB, `circleai.sqlite-wal.before-*` 656 MB, check `/home/khang/db_backups` 4.1 GB first) | Pi disk space for every other check |
| A mailbox you can open (Resend is decided and works) | NF39 to NF42 confirm mail |

What needs a Pi run and no new device (Neo or Playwright, on a quiet Pi):

| Run | Rows |
| --- | --- |
| Neo live check of a built feature | 239, 285, Gap-3 state, Gaps batch 1-3 (rows 118 to 223), N4-20 (press C 6 s after load), RJ05, UA04-06, UB04 and UE23 (type and wait for Saved), S3-12 (picture after load) |
| Playwright at 390 wide | 2002, RJ12, RK14b |
| Rerun on an idle Pi (it was at load 8 to 13) | RK17, UE25, UE26 |
| Read the server log for the 422 or 500 | RF08 |
| Neo walk of CSV click, guest forms and ALTCHA | NF39 to NF42 |
| Pi data check of why 108 shows against 6 | WG01 (mostly answered by question 2) |
