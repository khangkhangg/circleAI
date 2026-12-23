# Release scope: what a release covers

Research only, nothing built. Written 2026-12-23.

## Short answer

Today an owner cannot choose. The Quality release gate always covers the whole project. There is no milestone, version or sprint setting.

## 1. What the gate covers today

Read from `service/circleai/quality.py`, `web/.../release/ReleasePage.tsx` and the boards `Quality-release-gate-1440` and `Quality-release-gate-nogo-1440`.

| Question | Answer today |
|---|---|
| Which tasks count? | Every task in the project. Bugs are tasks with the label "Bug", severity comes from the Severity field or a Sev1 to Sev4 label. Requirements are tasks with the label "Requirement". |
| Is there a release or version record? | No. `quality_signoffs.release_id` only points at the Decision row made when someone records Go or No-go. The first Go or No-go in the sign-off round closes the round. |
| Is there a build number? | Only a text column "build" in the Test matrix doc database. The gate uses the build of the newest test run, so "build 119" is a test result, not a release. |
| Launch date | Shown in the page header (the project's Launch milestone date). It does not filter anything. |
| Milestones | Not used by the gate. Only the Home block shows them. |
| Cycles | The base app has per-project cycles (`tasks/api/cycles.ts`, `starts_at`, move unfinished tasks). The gate ignores them. |
| Weekly summary | Reads the same whole-project counts from `counts()` and keeps a snapshot per project per day. |

Consequences: a Sev2 bug planned for the next release blocks this release. Test results for build 119 are mixed with older ones. There is no way to look at "the release after this one".

## 2. How other tools scope a release

URLs are in section 6. "Not verified" means the page could not be read.

| Tool | Release object | How work joins | Scope readiness | Notes |
|---|---|---|---|---|
| Jira | Version (also called release). Has name, start and release date, description. | The issue has a Fix version field. Add it on the issue or with "Add work items" in the release hub. | The release hub shows issues by status plus warnings such as open pull requests and missing code reviews. | Sprints are separate. A sprint is a time box, a version is what ships. Scrum releases when planned work is done, Kanban can release any time. Release notes and the Change Log report: not verified on the cloud page. |
| Linear | Release inside a release pipeline (one pipeline per product and environment). Business and Enterprise plans. | CI scans commits for issue keys like ENG-123. A pull request linked to an issue can also add it. | No gate. Scheduled pipelines can move open issues to the next release and freeze a stage. | Release notes can be written or generated. Sign-off or approval: the docs page does not cover it, not verified. |
| Linear cycles | A time box per team. | Assign by hand or by automation. Unfinished issues roll over. | Progress only. | Docs say cycles are not tied to releases. |
| Linear project milestones | A stage inside one project. | Assign an issue to a milestone. | Completion percentage per milestone. | Cannot be shared between projects. |
| GitHub | Milestone, with a due date. | Issues and pull requests are added to it. | Percent complete, open and closed counts. | Often used as "the release". |
| Notion | Not verified (no page read). | | | Skipped. |

Plain reading: Jira scopes a release by a field on the task (Fix version) and the release is its own object. Linear scopes a release by what actually shipped from CI, and uses cycles and milestones for planning only. Neither tool scopes by sprint alone.

## 3. Which model fits CircleAI

Tasks already have milestones, labels and custom fields. The Quality kit already uses labels and fields (Severity). So the Jira way fits best: a release is a named object, and each task can be assigned to it.

Options and verdict:

| Option | Fit |
|---|---|
| By milestone | Cheapest. The owner already sets milestones and the launch date. Weak when one milestone ships in two releases. |
| By version (Fix version field) | Best match with Jira. Works for hotfixes and for bugs found late. Needs people to set a field, so default it. |
| By sprint or cycle | Skip. The owner said sprints are not needed. Cycles exist in the base app but are time boxes, and even Linear says they are not releases. |
| Whole project (today) | Keep as the default so nothing changes for projects that never create a release. |

## 4. Recommendation (smallest build)

1. Add a Release object per project: name or version (for example "v1.4" or "Clinic launch"), launch date, status (planned, shipped), scope.
2. Scope is one or more milestones, plus an optional extra: tasks with a chosen label. A task counts when it is in a chosen milestone or has the label. No scope set means the whole project, as today.
3. Tasks get a "Fix version" field in the Quality kit (single select, values are the release names). A task with a Fix version counts for that release even if its milestone is not chosen. A task with no Fix version falls back to its milestone.
4. The gate, Test matrix cases and requirements count only tasks in scope. Test matrix rows keep their text "build" column. A release can optionally name the build, shown in the header.
5. Owner picks the scope on the Release page with a "Scope" selector in the header. Sign-offs and the Go or No-go Decision belong to the release (fill the existing `release_id`).
6. The weekly summary and the Home Quality block use the next planned release, with a label on the block ("v1.4").

### Data model (new migration file only, for example `service/migrations/2027XXXXXXXXXX_release_scope.sql`)

- `quality_releases(id, workspace_id, project_id, name, launch_date, build, status, created_at)`.
- `quality_release_scope(release_id, kind, ref_id)` with kind `milestone` or `label`. No rows means whole project.
- `quality_signoffs.release_id` and `quality_summaries` and `quality_snapshots`: add a nullable `release_ref` column so rows from today stay valid.
- No change to the task tables. "Fix version" is a field created by the existing Quality kit setup.

### Web

- `release/api.ts`: list and create releases, set scope, pick release.
- `ReleasePage.tsx`: release picker in the header, Scope button, "Ship it" step that moves status to shipped.
- Home Quality block: show the release name.

### Effects on what exists

- Gate rows (Open bugs, Pass rate, Blocked tests, Requirement coverage, Regression run, Risks): same rules, smaller input. The Risk register doc is not tied to tasks, so it stays project wide (say so in the row detail).
- Sign-offs: today they are per project. They become per release, and old open sign-offs attach to an automatic first release.
- Past decisions: unchanged, they keep their evidence JSON.
- Weekly summary: counts the release in focus. Projects with no release behave as today.
- Cache key in `quality.py` (`_COUNTS`, 10 s) must include the release id.

## 5. Board changes needed

New or changed boards under `design-debate/project`:

1. `Quality-release-picker-1440`: header with release dropdown, launch date, status chip.
2. `Quality-release-scope-dialog-1440`: milestones as checkboxes, optional label, preview "34 tasks in scope, 6 outside".
3. `Quality-release-list-1440`: all releases of the project with verdict, launch date, shipped state.
4. Mobile version at 390 of the picker and the scope dialog.
5. Update `Quality-release-gate-1440` and `-nogo-1440` headers (name instead of only "build 119") and `Quality-home-block-1440`.

## 6. Open questions for the owner

1. Is a release a thing you name ("v1.4") or just a date? Most small teams only need a name and a date.
2. Should one milestone be able to ship in two releases, or is "one milestone, one release" enough? If enough, skip the Fix version field in the first build.
3. When a bug is not in scope, should it still show as a warning ("3 Sev2 bugs are outside this release")?
4. Who may change the scope after people have signed? Suggestion: any change clears the sign-offs.
5. Is the build number typed by the owner, or still read from the newest test run?
6. Do cycles matter to you at all? Suggestion: no, leave them out.

## URLs used

- https://support.atlassian.com/jira-software-cloud/docs/check-the-release-status-of-a-version/ (read)
- https://confluence.atlassian.com/jirasoftware/releasing-a-version-1688898705.html (read)
- Search result page on Release Hub and Fix version (snippets only, fix version field wording came from search text, not a full page)
- https://linear.app/docs/releases (read)
- https://linear.app/docs/use-cycles (read)
- https://linear.app/docs/project-milestones (read)
- https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work/about-milestones (read)
- Not verified: support.atlassian.com "manage versions" and "what is the releases feature" pages (404), linear.app/docs/cycles (404), Notion.
