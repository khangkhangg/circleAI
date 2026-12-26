# Private projects, owner, Done and the management view: review and plan

## Owner rulings 26 Dec

1. Workspace owners and admins see everything, including private projects in full. This is today's behaviour in Orbit, so no new scope is needed.
2. The locked-row slice, the "Add myself" audit flow and the metadata-only scope (S5, about 8.5 days) are removed from the plan. Total effort is now about 33 days.
3. Private projects appear to admins in the /projects portfolio as normal rows with a lock icon and a muted "Private" chip. Members who are not on a project still see no row and no count.
4. The privacy trade-off is accepted: "private" is private from other members, not from workspace owners and admins. I recommend an audit log entry when an admin opens a private project they are not a member of (optional, the owner may decline).
5. Still in force: one owner (the creator), transfer to a member, Done set by the owner only, Done leaves the sidebar, portfolio with filters. Take ownership stays, so an admin can fix a project whose owner left.
6. Question 1 below is answered by ruling 1.

26 Dec 2026. Method: design-debate-pipeline, Phase 1 designer pass, then my own critic pass (section 14). Read-only study. Code read in `base/server`, `base/apps/web/src`, `service/circleai`. The live Pi build at localhost:5275 was looked at with Playwright (screenshots only, no writes, no data changed). Boards: `design-debate/project/Projects-*.dc.html`.

## 1. Short answer

Most of the lock already exists in the Go server. A project already has a `private` flag and a member list, and the SQL scope hides private projects from non-members. What is missing is (1) a project owner, (2) member roles (view or edit), (3) a Done status, (4) one clear place where management sees every project, and (5) a few stale-snapshot leaks in the Python service. So this is mostly "finish and expose" work, about 33 days.

## 2. What exists today (verified in code)

| Area | Today | Where |
|---|---|---|
| Private flag | `projects.private` (0 or 1). Create takes `private`; update takes `private`. Making a project private adds the caller to its members. | `tasks/meta_projects.go` 115-260 |
| Members | `project_members(project_id, workspace_id, user_id, created_at)`. No role column, no owner column. Add and remove routes exist. | `tasks/meta_members.go`, `routes_meta.go` 271-320 |
| Who sees a private project | Workspace owner and admin: always, everything. Member: only if listed. Guest: never through projects. A custom role with `projects.view_private` also sees all. | `policy/policy.go:29`, `policy/actor.go:70-76`, `access/access.go:208-299` |
| Who changes visibility and members | Permission `projects.manage` (can be given per project in a custom role). | `policy/permission.go:45`, `actor.go:55` |
| Reads use one SQL scope | `ScopeOf(actor).Project(...)` is applied to project, task, relation, trash, social and MCP queries. `UserSeesTaskSQL` decides who is told about a task. API tokens re-check visibility. | `access/access.go`, `apitokens/authenticate.go:151` |
| Web: private toggle and members | Project settings page has the visibility choice, add and remove people, "Leave project", and the line "Workspace owners and admins always have access, also when they are not listed." | `features/tasks/pages/ProjectSettingsPage.tsx` 531-625 |
| Web: create | New project dialog sends `access` workspace or invited; the service maps it to Orbit `private`. | `service/circleai/projects.py:65-76` |
| Project status | None. Orbit statuses belong to tasks (Backlog, Todo, In Progress, Done, Cancelled, Duplicate). The portfolio computes `finished` when every task is done. | `meta_projects.go:26`, `portfolio.py:70` |
| Three different "remove" ideas | (a) Orbit delete = Trash, 30 days then purged, restore by manage permission. (b) Service Archive = `project_values.archived_at`, hides from /projects and Insights only; lead or admin can undo. (c) Computed "finished". The sidebar ignores (b) and (c). | `meta_projects.go:20`, `portfolio.py:122-128`, `20270102000000_project_archive.sql` |
| Owner | Orbit: none. Service: `project_values.lead_id` ("Lead"), set by an admin or the lead, must be a member. Most projects show "No lead". | `portfolio.py:204-209` |
| Sidebar | Lists every live project the reader can see, A to Z, plus pins. No done filter. On the Pi seed: 252 projects. | `shell/Sidebar.tsx`, `sidebarData.ts` |
| /projects | Cap of 50 newest of 252 ("Showing 50 of 252 projects"). Filters: All/At risk, Mine, By objective, period, objective chips. Archived toggle. List and Timeline. Columns Rank, Project, Serves, Progress, State, Due, Lead. No owner, status, visibility, team or date filter. Seen live. | `planning/ProjectsPage.tsx`, `portfolio.py:41-50` |
| Service identity | The service forwards the reader's own session to Orbit (`api.py:909`). It has no elevated token. So Orbit's scope applies to everything built from `base.projects` and `base.work`. | `api.py:871-912` |

Live observation (read-only, Maya Okafor, 1440 wide): the sidebar and /projects both list test projects named `PW test ...` and `PW sim ...`. Screenshots were taken in the session scratchpad, not stored in the repo. I could not open a project settings page by URL guess (`/projects/:id/settings` rendered only the tab bar), so the settings screen is judged from code only.

## 3. Findings (top 10)

1. Private projects already exist in the server. The ask is not new infrastructure; it is owner, roles, Done and a portfolio.
2. There is no project owner. The only close thing is the service "Lead", which is mostly empty, and it lives in a different database than the private flag.
3. Members have no role. Anyone listed can do everything a workspace member can do. "View" versus "edit" needs a role column and a write check.
4. Workspace owners and admins see every private project in full. The owner accepted this on 26 Dec (see Owner rulings).
5. There is no Done status. Archive (service), Trash (Orbit) and "finished" (computed) mean three different things and none of them touches the sidebar.
6. The sidebar lists everything: 252 projects on the Pi seed. Hiding Done is necessary anyway for scale.
7. /projects shows 50 of 252 and has no status, owner, visibility, team or date filter. Management cannot see "all Done" or "all private".
8. The service is safe by construction (it reads Orbit as the reader), but four stale-snapshot paths keep serving a project after it turns private: calendar feed, guest share pages, public intake forms, workspace templates.
9. `project_rules.access` ("workspace" or "invited") in the service is written once and never read. It can drift from Orbit `private`. Never use it for authorization.
10. No competitor documents owner-only Done or a confirm and Undo on ownership transfer. The owner's rules go beyond what the six products publish, so the design cannot be copied; it has to be reasoned.

## 4. Competitors (Dec 2026)

Verified from public docs unless marked. I did not copy text. Walbox is only a public demo (walbox.teasted.com); I read it earlier (`docs/build/WALBOX-REVIEW.md`: All projects has a status chip, progress bar, avatars, due date) but I did not test private or Done there.

| Product | Private | Admin sees private? | Owner and transfer | Done and sidebar | Overview |
|---|---|---|---|---|---|
| Linear | Private teams (Business, Enterprise); the team owner invites | Not stated in docs | One lead per project; transfer steps not documented. https://linear.app/docs/projects | Completed projects sort after active ones, not removed from the list | Projects page groups by status, lead, target date; saved view tabs. https://linear.app/docs/projects |
| Notion | Private teamspaces; roles owner and member. https://www.notion.com/help/intro-to-teamspaces | Not stated | Owner can change a member to owner; demotion of old owner not stated | No Done; archive removes the teamspace from every sidebar; owners restore from settings | Not verified |
| Asana | Private projects; roles viewer, commenter, editor, admin. https://help.asana.com/s/article/individual-portfolio-permissions (snippet) | Super admins historically only see projects they belong to; "work access" mode gives temporary visibility (forum, user-reported). https://forum.asana.com/t/super-admin-access-limitations/951651 | A project admin changes the owner in settings; a member can claim admin if the admin left (snippet) | Users ask for automatic hiding of completed projects in Portfolios, so it is not automatic (forum, user-reported) | Portfolios list projects with status; filtering by status is unconfirmed |
| Jira | Visibility is the Browse Projects permission in a scheme. https://confluence.atlassian.com/adminjiraserver107/managing-project-permissions-1595114682.html | Not verified for private | Project lead is an editable field; doc page 404 | Archive by Jira admins; archived projects leave the project list and search. https://support.atlassian.com/jira-cloud-administration/docs/archive-a-project/ | Not verified |
| ClickUp | Spaces, folders, lists private per person. https://help.clickup.com/hc/en-us/articles/7255448709655 (page blocked; snippet only) | User-reported: owners and admins do not see private content they were not added to. https://feedback.clickup.com/feature-requests/p/admin-visibility-to-private-spaces-folders-lists-views | Workspace owners can take over a space whose only member left (snippet) | Archive on space, folder, list; where they live not verified | Not verified |
| Walbox | Demo only; not tested | n/a | n/a | n/a | All projects list with status chip |

What I could not verify: Linear admin visibility and who may change project status; Notion transfer details; Asana status rules (page 404); Jira lead change; every ClickUp claim beyond snippets; any confirm or Undo on ownership transfer in all six; Walbox private and Done. Two lessons that hold anyway: (a) "admin sees nothing" (ClickUp) creates orphaned projects, which is why a logged break-glass step is in the model; (b) Linear keeps Completed in the list but sorted last, which is the pattern for the portfolio.

## 5. Recommended model

1. Visibility: Workspace (default) or Private. Orbit `projects.private` stays the single source of truth.
2. Project roles: Owner (exactly one), Editor, Viewer. Roles only matter on Private projects; on Workspace projects every workspace member keeps today's rights.
3. Owner is the creator. Owner manages members and visibility, sets Done and Reopen, transfers ownership, and deletes (Trash). An Editor works on tasks, notes and decisions. A Viewer reads and comments.
4. Transfer: only the owner, to an existing project member (not a guest, not suspended). A confirmation dialog names the consequence ("Priya becomes owner. You become an Editor and cannot undo this yourself"). The old owner becomes Editor. The new owner gets an inbox item. The audit log records `project.transfer`. There is no Undo toast, because Undo would give the old owner a way to take control back without consent; the new owner can transfer it back. If the owner is suspended or leaves, a workspace owner or admin uses "Take ownership" (logged, owner notified if still active).
5. Done: only the owner sets it, with a confirmation that names the open task count. The owner can Reopen. Done gets an Undo toast for 10 minutes (the same window as `UNDO_SECONDS` in `projects.py`). Admins cannot set Done directly; they take ownership first, which is visible in the log.
6. Sidebar: shows On going projects the reader can see, plus pins that are On going. Done projects leave the sidebar for everyone, pins included. The project the reader has open stays until they leave it.
7. Management view: the existing /projects page becomes the portfolio. Two sections, On going and Done, summary numbers, filters for status, owner, visibility, team, date and health, saved per user.
8. Admins and workspace owners see every private project in full, in the portfolio and inside the project. Private rows show a lock icon and a muted "Private" chip. Owner ruling 26 Dec (was: locked rows).
9. Status model: On going, Done, Trash. Archive (service) is retired and its rows become Done. Trash stays as deletion.
10. All existing projects stay Workspace-visible (the ones already private stay private). Nobody loses access on day one.

### Status model

| State | Meaning | Who sets | Visible | Reversible |
|---|---|---|---|---|
| On going | Default | creator | sidebar, portfolio, search | n/a |
| Done | Work finished, kept for reference | project owner | portfolio (Done filter), search with a "Done" chip, direct link, objective links. Not the sidebar, not pins | Owner Reopens; Undo toast 10 min |
| Trash | Removed | owner (`projects.manage`) | Trash page only | Restore within 30 days, then purged |
| Archive (today) | Hidden from /projects only | lead or admin | Retired. Existing archived rows migrate to Done | n/a |

Done does not lock edits in the first release: the banner says "Done. Reopen to plan new work", and creating a new task shows the same hint. Locking is Q6.

### Admin visibility: trade-off accepted

Admins see everything, as today. This is simple, gives recovery when the owner leaves and fits audits. The cost is that a member cannot hide a sensitive project (HR, legal) from admins; the Private help text must say so ("Workspace owners and admins can always see this project"). Recommended, optional: log an audit entry when an admin opens a private project they are not a member of.

## 6. Permission matrix (recommended model)

Y yes, N no.

| Action | Workspace owner / admin | Project owner | Editor | Viewer | Member not in a Private project | Guest |
|---|---|---|---|---|---|---|
| See private project in portfolio | Y | Y | Y | Y | N (not listed, not counted) | N |
| Open its tasks, notes, context | Y | Y | Y | Y | N | N |
| Create and edit tasks, notes, decisions | Y | Y | Y | N | N | N |
| Comment | Y | Y | Y | Y | N | N |
| Change members and roles | after Take ownership | Y | N | N | N | N |
| Toggle Private or Workspace | after Take ownership | Y | N | N | N | N |
| Transfer ownership | Take ownership only | Y | N | N | N | N |
| Set Done and Reopen | N (Take ownership first) | Y | N | N | N | N |
| Delete to Trash and restore | Y (existing `projects.manage`), logged | Y | N | N | N | N |
| See Done projects in portfolio | same as above | Y | Y | Y | Workspace projects only | N |
| Workspace project (not private): create task | Y | Y | Y | Y | Y | N |

The workspace owner and admin rows above are Y for everything except Set Done and Transfer (they use Take ownership first, which is logged). A custom role with `projects.manage` for one project keeps working: it acts like Owner for member and visibility changes but cannot set Done unless it is also the owner. `projects.view_private` stays as it is: it gives a custom role the same full view of private projects.

## 7. Portfolio view for management (/projects)

Layout: header line ("252 projects. 238 on going, 14 done. 6 private."), filter row, then two sections, On going and Done (collapsed by default, shows count and a "Show" link). Rows keep today's columns and add Owner (replaces Lead), Status and a lock icon for Private. Private projects the admin is not in show as normal rows with a lock icon and a muted Private chip. Nothing is dashed.

Filters: Status (On going, Done), Owner, Visibility (All, Workspace, Private), Team, Date (due or done date range), Health (On track, At risk, No due date). Existing filters stay: Mine, By objective, Period. A "Clear filters" button and a count "Showing 14 of 252". The page must lift the cap of 50: server paging with a "Load more" row, 50 per page, filters applied on the server so counts are true.

Numbers shown (all computed only from projects the reader may list): total, On going, Done, Private, At risk, overdue tasks across the shown set, and average progress. For other members the same page shows only what they can see, and the counts say so ("5 private projects you belong to").

## 8. Leak list (every read path checked)

Orbit paths are covered by `ScopeOf`; I did not read each handler line by line, so each needs the two-user test in section 11. Service findings come from a code audit (read-only), file:line from that audit, to be re-checked before fixing.

| # | Path | Today | Risk | Fix |
|---|---|---|---|---|
| 1 | Tasks, relations, trash, comments, time, MCP | Orbit scope | none (test) | two-user tests |
| 2 | Global search, command palette, mentions, assignee pickers | Task search uses scope. Pickers list workspace members: a non-member can be assigned a private task | med | Picker lists project members only for private projects; API returns 422 on a non-member assignee |
| 3 | Notifications and inbox | `UserSeesTaskSQL` for who is told; service re-checks `may_read` per row. Stored notice text is built at creation | low | re-check at display; drop notices when a member is removed |
| 4 | Workload counts and member panel | built from `base.work` as the reader | none | test with a private project |
| 5 | Objectives and key-result links | links to unopenable projects are dropped | none | test |
| 6 | Service AI routes (/ai/ ask, memory, notes, context, decisions) | `project_open` on every route | none | test |
| 7 | Calendar feed (.ics) | events frozen at refresh, token checked for workspace membership only (`calendar_feed.py:46-155`) | med | clear stored events when a project turns private or a member is removed |
| 8 | Guest share pages | snapshot stored; only `guests` and expiry checked (`shares.py:245-300`) | low-med | block creating shares on private projects; revoke existing on turning private |
| 9 | Public intake forms | stay open after the project turns private (`intake.py:283-295`) | low-med | close public forms on turning private; show a notice |
| 10 | Workspace-scope templates | headings of a private source project can be shared (`templates.py:36-61`) | low | warn or block saving a template from a private project at workspace scope |
| 11 | Help request and proposal notices | message text may name a private task | low | check `project_open` at creation and display |
| 12 | Moves links, privacy page counts | workspace-wide counts of refs and projects with memory | low | count only `base.projects` |
| 13 | `project_rules.access` | written once, never read | med (drift) | stop writing; keep Orbit as the only source |
| 14 | Ask: send answer to a person | recipient not checked against project | low | run `project_open` as the recipient |
| 15 | Admin all-seeing, audit log titles, data export, backup | admins read everything | accepted (ruling 1) | optional audit entry when an admin opens a private project |
| 16 | Webhooks and integrations (GitHub, Linear, Asana) | events from private projects go to workspace-level hooks | policy | Q9; default: private project events are not sent unless the owner enables it |
| 17 | Web local state: pins, recent projects, palette history | names kept in the browser after access is removed | low | clear a pin when the project is no longer in the list (test) |

## 9. API and database

### Orbit (Go), migration folder `base/apps/server/migrations/postgres` and the matching top-level dialect folder

New file `20261227000000_project_owner_status.sql` (name follows the latest, `20261222000000_task_relation_quality_types.sql`):

- `projects.owner_id TEXT REFERENCES users(id)`; backfill from the creator column (the baseline has `created_by`; verify it is on `projects`), then `NOT NULL`. If the creator no longer exists, the first workspace owner.
- `projects.status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','done'))`, `done_at BIGINT`, `done_by TEXT`.
- `project_members.role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('editor','viewer'))`. The owner is a member through `owner_id`, not a row, so the owner cannot be removed by mistake. `ScopeOf` gets `OR scope_project.owner_id = user`.
- Indexes: `(workspace_id, status)`, `(workspace_id, owner_id)`.

Routes (extend `routes_meta.go`, every write takes `expected_version` like today):

| Route | Who | Notes |
|---|---|---|
| `POST /projects/{id}/transfer` `{user_id}` | owner | target must be a member; writes audit and an inbox event |
| `POST /projects/{id}/take-ownership` | workspace owner or admin | audit, notifies the owner |
| `POST /projects/{id}/done` and `/reopen` | owner | done returns open task count; 409 if not owner |
| `PUT /projects/{id}/members/{user}` `{role}` | owner | add or change role; `DELETE` removes |
| `GET /workspaces/{w}/portfolio?status&owner&visibility&team&health&due_from&due_to&cursor` | same scope as projects (admins get private projects in full) | no `locked` rows; counts follow the reader's scope |
| `PATCH /projects/{id}` | owner | `private` only by the owner (today any `projects.manage`) |

Policy: add `CanEditProject(actor, project, role)` and call it in every task, note and decision write path; add `ProjectsViewPortfolio` only if `projects.view_private` is not reused (recommended: reuse).

### Service (Python)

- New migration by full file name, never edit old ones: `service/migrations/20270122000000_project_done_migration.sql` creating a one-row marker table `project_done_migration(done_at)`. A boot job copies `project_values.archived_at` rows to Orbit `done` through the API as the workspace owner, then writes the marker. (The latest file is `20270121000001_drill_status.sql`; check again before creating.)
- `portfolio.py`: read owner, status, private from Orbit rows; stop reading `lead_id`; add filter parameters; server paging; `project_rows` stops using `archived`. `/projects` route in `api.py` accepts the filter query.
- `project_rules.access`: stop writing; leave the column.
- A hook `on_project_access_changed(project_id)` called when a project turns private or a member is removed: clears `calendar_tokens.events`, revokes shares, closes public forms (leaks 7, 8, 9).

### Web

Create dialog gets Visibility and People (`NewProjectPage.tsx`). Settings page gets roles per member, Transfer ownership, Done and Reopen. Sidebar filters `status === 'active'`. `ProjectsPage.tsx` gets the filter bar and sections. New strings go in `vi.ts` and the existing Vietnamese tests (`vi.coverage.test.ts`).

## 10. Rollout and migration

1. Ship migration with `owner_id` backfilled and status active. No one loses access.
2. Release behind the per-workspace feature switch (`workspace_disabled_features` already exists) so it can be turned off for a workspace.
3. Existing private projects stay private; their member list keeps `editor` role.
4. Service archived rows become Done on first boot, owner left as the backfilled owner; archived rows disappear from the sidebar, which is the desired result.
5. Announce in the inbox once: "Projects now have an owner. Done projects leave the sidebar. Find them in Projects."
6. Rollback: columns are additive; turn the switch off and the old behaviour returns.

## 11. Test plan

- Go: table tests for `CanSeeProject` and `CanEditProject` by role and membership; SQL scope test with three users (owner, member, outsider) over tasks, relations, trash, comments, time, MCP; transfer rules (target must be member, old owner becomes editor, suspended target refused); Done rules (only owner, 409 otherwise); migration backfill test; version conflict.
- Service: `project_open` for every route with an outsider; calendar, share and form hooks; portfolio filter combinations and paging counts; archived to done migration run twice (idempotent).
- Web unit: sidebar hides Done and keeps the open one; pins of Done are hidden; settings buttons by role; portfolio filter state in the URL.
- Playwright (Pi, test data named `UX test 2026-12-26 ...`): owner creates a private project, adds a viewer; viewer cannot edit; outsider gets "no access" and no row; owner transfers, confirm text is shown; Done removes it from the sidebar and it appears under the Done filter; phone width 390 for create and portfolio; no console errors (helpers already fail on them).
- Leak sweep: search, palette, mention, assignee picker, inbox, notifications, workload, objectives, /ai ask, calendar link, share link and public form, each as an outsider after the project turns private.

## 12. Effort (days, one developer including tests)

| Slice | What | Days |
|---|---|---|
| S1 | Owner column, backfill, transfer, take ownership | 4.5 |
| S2 | Roles viewer and editor, write checks, role UI | 8 |
| S3 | Done status, reopen, sidebar and pin rules, Undo | 5 |
| S4 | Portfolio filters, paging, sections, numbers | 8.5 |
| S5 | Removed by owner ruling 26 Dec (was admin metadata-only scope and Add myself) | 0 |
| S6 | Service leak hook and fixes 7-14 | 3 |
| S7 | Create dialog visibility and people | 2 |
| S8 | Phone layout, Vietnamese strings, polish, audit | 2 |
| Total | | 33 |

Suggested order: S1, S3, S7, S4, S6, S2, S8. S1 to S4 give the owner's stated wishes except view-versus-edit roles.

## 13. Open questions for the owner

1. Answered 26 Dec: admins and workspace owners see everything in full.
2. Is "management" exactly workspace owner and admin, or can a custom role (for example Director) see all private projects? Recommendation: reuse `projects.view_private` so a custom role can.
3. May an admin set Done or transfer directly when the owner has left? Recommendation: no direct action; use Take ownership, which is logged.
4. Merge "Lead" into "Owner"? Recommendation: yes, one person, one word; Lead column renamed Owner.
5. Retire the service Archive and turn archived rows into Done? Recommendation: yes; two hide-it meanings confuse.
6. Does Done lock the project (no new tasks) or only show a banner? Recommendation: banner only in release one.
7. What happens to open tasks assigned to people in a Done project: stay in My tasks, or hide? Recommendation: hide from My tasks with a count line "12 in Done projects".
8. May an Editor invite people, or only the owner? Recommendation: only the owner.
9. Should integrations (GitHub, Linear, Asana webhooks) get events from private projects? Recommendation: off unless the owner turns it on.
10. Should members who are removed keep seeing their old comments and mentions as names only? Recommendation: yes, names only, no content.
11. Should the sidebar cap its list (for example 12 plus "All projects") now that 252 projects is normal? Recommendation: yes, show pins and the 8 most recent.
12. Is the workspace allowed to have a private project with only one person (the owner)? Recommendation: yes.

## 14. Critic pass (my own, against this spec)

- Objection: "Transfer without Undo is harsher than Done with Undo, and inconsistent." Answer kept: Undo of a transfer gives the previous owner a back door. Kept, and the dialog says so. The new owner can transfer it back.
- Objection: "Admins cannot set Done, yet can delete to Trash. That is a bigger power." Valid. Changed: Trash by an admin stays (existing `projects.manage`) but is logged and shows in the owner's inbox. Open as part of Q3.
- Objection: "Admins see private projects, so Private is weaker." Accepted by the owner (ruling 1). Members never see counts of projects they cannot open.
- Objection: "Viewer role has no enforcement today." True: S2 is the largest risk, 8 days, and the viewer cannot be promised until every write path calls `CanEditProject`. If cut, ship S1, S3, S4, S6, S7 first and call it "Private with members".
- Objection: "Done hides pins, so users lose a project they use daily." Mitigated: Done is owner-only and has an Undo; the open project stays until left.
- Objection: "Competitor evidence is thin." Agreed; three of six are snippets only (listed in section 4). No design choice depends on a single unverified claim.
- Not verified: each Orbit handler line by line, the settings page rendering, behaviour of `/statuses` for a non-member (the service guard depends on it; the two-user test in section 11 settles it).

## 15. Boards

`design-debate/project/`: Projects-private-create-1440, Projects-members-access-1440, Projects-done-1440, Projects-portfolio-1440, Projects-private-states-1440 and Projects-private-390, all added to `canvas.json` at y 76500 and below on the screens page. Sample names and numbers are invented and use the demo workspace Harbor & Finch.
