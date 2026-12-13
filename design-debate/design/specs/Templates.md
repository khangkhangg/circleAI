# Templates

Section E2, 2026-12-03, round 2, after the critique and rulings D95 to D138. It applies rule 29 ("preset templates", "with or without AI") and rulings D76, D99, D109 and D134 to D137. Parts are from `design/COMPONENTS.md` and `_cross-E2.md` section 3. Facts are from `FACTS-E2.md` sections 5 and 6. `Create.md` says where a template is used. The answers to the critic are in `response/Templates.md`.

1. **Who.** Hana opens it on her laptop to see what a preset sets before the team uses it. Maya opens it to change the weekly sync outline. Daniel reaches it when he saves a task as a template. The one decision is "what does this template fill in, and who can use it".

2. **First screenful.** A table of 37 templates in 6 kinds, grouped by kind with the 6 project presets first (D219). The column "Fills in" says in words what each one adds. A click on a row opens the panel with the full content. No template is a card with a picture, because the content is a list of headings and rows (rule 13). Most people never open this page, because an empty body and the "Template" menu already offer the project's 3 templates (`Create.md`).

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Page header | Name the page, 1 primary button | C27, C1 | "Settings", "Templates", "New template" |
| 2 | Filter line | Narrow by kind | C10b | "All 37", "Project presets 6", "Objective 5", "Feature 3", "Task 5", "Doc 10", "Meeting note 8" |
| 3 | Table, grouped by kind | Read and open | C8, C9 group headers, C7 | Columns "Name", "Fills in", "For", "Made by" |
| 4 | Panel, read only | Show the whole template | C19 | See below |

The 6 group headers read "Project presets 6", "Objective 5", "Feature 3", "Task 5", "Doc 10" and "Meeting note 8", in that order. The sum is 37. There is no "Kind" column. This page belongs to the workspace, so it says "Feature" whatever a project calls the level (D109).

Sample rows read as follows. "Audit or compliance review", "4 milestones, 3 workstreams, 16 tasks, 4 data rules", "Whole workspace", "Built in". "Bug", "3 headings, 3 sub-tasks", "Whole workspace", "Built in". "Accessibility review", "2 headings, 4 sub-tasks", "Meridian patient portal", "Daniel Reyes". "Test plan", "5 headings", "Whole workspace", "Maya Okafor".

The panel shows, from the top: the name, the kind, "Fills in" as the real rows and headings, "For", "Offered first in", "Made by" and "Changed by Maya Okafor, Wed 2 Dec" (rule 32). Its pinned footer holds "Edit" and "Duplicate" (D69). A project preset's panel shows the same preview as the "New project" page, with the data rules first, and each rule shows the value this workspace will get.

What each kind fills in:

| Kind | Fills in | Does not fill in |
| --- | --- | --- |
| Project preset | Milestones with dates counted from the start date, features with tasks where the preset has them, stand-alone tasks, 1 of the 3 words for the level, the doc and note templates offered first, 4 data rules | Members, guests, owners, due dates |
| Objective preset (D188) | The objective's name and 2 key results, each with its unit and how its number is set | Targets, sources, an owner, who may see it |
| Feature | Its own copy of a doc outline, and the starter tasks | An owner, a date, a status |
| Task | Description headings, sub-tasks, and a due offset in days | An owner, a fixed date |
| Doc (PRD, BRD and others) | Headings | Text |
| Meeting note | The note type, the outline for typed notes, and with the AI on what the summary pulls out | Speakers |

The 6 built-in presets:

| Preset | Milestones, in weeks from the start | Word | Work | Notes first | Data rules |
| --- | --- | --- | --- | --- | --- |
| Client project | 5: Discovery 3, Design 6, Build 12, Client test 14, Launch 16 | Feature | 8 tasks | Kickoff, Weekly sync, Client call | Everyone in the workspace. Guests allowed. AI and audio as the workspace |
| Product release | 4: Plan 2, Build 8, Test 10, Release 12 | Feature | 6 tasks | Kickoff, Weekly sync, Standup | All as the workspace |
| Audit or compliance review | 4: Scope and plan 1, Evidence 4, Findings 6, Fixes and sign-off 8 | Workstream | 3 workstreams with 9 tasks, and 7 tasks | Kickoff, Interview, Weekly sync | Invited people only. No guests. AI as the workspace. Audio deleted after 7 days |
| Case or matter | 4: Intake 1, Fact finding 6, Position 10, Close 12 | Workstream | 7 tasks | Client call, Interview, 1:1 | Invited people only. No guests. AI as the workspace when both models are local, and off when either is remote (D125). Audio as the workspace |
| Research study | 4: Plan 2, Recruit 4, Sessions 7, Report 9 | Workstream | 7 tasks | Research interview, Weekly sync | Invited people only. No guests. AI and audio as the workspace |
| Hiring | 4: Open the role 1, Screen 4, Interview 7, Offer 9 | Workstream | 8 tasks | Hiring interview, 1:1 | Invited people only. No guests. AI as the workspace. Audio deleted after 7 days |

The 4 presets for privacy-sensitive work are "Audit or compliance review", "Case or matter", "Research study" and "Hiring". Each starts as "Invited people only" with no guests. The task names of every preset are in `FACTS-E2.md` section 5. Starter tasks have no owner and no date (D126).

The word for the level is 1 of the fixed 3, and nobody types a word (D137). The kind of work goes in the template's name, as "Control" does. "Case or matter" keeps the audio as the workspace has it, because its own task "Set the date to delete the files" leaves that choice to a person.

Every value in "Data rules" is a starting value. The maker can change each of the 4 on the "New project" page before the project exists (D123, D129). A preset that asks for more than the workspace allows is cut down, and both the preview and this panel show the cut value.

The other built-in templates:

| Kind | Name | Fills in |
| --- | --- | --- |
| Objective | Deliver on time | Key results "Tasks done in a milestone" and "Tasks done in a project", both counted |
| Objective | Grow income | "Invoiced", money, typed. "New clients signed", number, typed |
| Objective | Hire | "People hired" and "Interviews held", numbers, typed |
| Objective | Ship a release | "Milestones done by their date", counted. "Open bugs at release", number, typed |
| Objective | Keep clients | "Clients on a retainer" and "Projects delivered on the promised date", numbers, typed |
| Feature | Product feature | Outline "PRD". Tasks "Design", "Build", "Test", "Write the release note" |
| Feature | Business request | Outline "BRD". Tasks "Confirm the need with the requester", "Estimate the cost", "Decide" |
| Feature | Control | Outline "Control test". Tasks "Collect evidence", "Test the control", "Record findings" |
| Task | Bug | "What happens", "What should happen", "Steps to see it". Sub-tasks "Reproduce it", "Fix it", "Test the fix" |
| Task | Review | "What to review", "Review against". Sub-tasks "Read it", "Write comments", "Confirm the changes" |
| Task | Client request | "Who asked", "What they asked for", "What we promised and by when". Sub-tasks "Reply to the client", "Decide if scope changes". Due 2 working days after it is made |
| Task | Evidence request | "What is needed", "Who holds it", "Where it will be stored". Sub-tasks "Ask the holder", "Check the evidence", "File it" |
| Doc | Product requirements (PRD) | The 6 headings in `FACTS-D.md` section 5. Its button reads "PRD" |
| Doc | Business requirements (BRD) | The 6 headings in `FeaturePage.md` section 3. Its button reads "BRD" |
| Doc | Project brief | "Goal", "Client and contacts", "In scope", "Out of scope", "Dates", "Risks" |
| Doc | Control test | "Control", "Why it matters", "Evidence needed", "How it was tested", "Result", "Findings" |
| Doc | Research plan | "Question", "Who we talk to", "Method", "Consent", "Schedule" |
| Doc | Role brief | "Why we hire", "What the person will do", "Must have", "Pay range", "Interview steps" |
| Doc | Meeting brief | The 5 rule sections of `FACTS-E3.md` section 10 ("Since the last sync", "To decide", "Overdue", "Blocked", "Due before the meeting") and an empty "Agenda". With the AI on it also gets "Open questions" and "Suggested agenda" |
| Doc | Status update | The 5 headings of `Assistant.md` section 12, with "Progress", "Waiting on you", "Next" and "Decided this week" filled by rules |
| Doc | Decision record | "Decision", "For", "Against", "Decided by", and a facts line filled by rules |
| Meeting note | Weekly sync | Type Meeting. "Done since last time", "Decisions", "Tasks", "Open questions" |
| Meeting note | Kickoff | Type Meeting. "Goal", "In scope", "Out of scope", "Dates", "Tasks" |
| Meeting note | Client call | Type Meeting. "What the client asked", "What we promised and by when", "Scope changes", "Risks" |
| Meeting note | Interview | Type Interview. "Key quotes", "Facts stated", "Open questions", "Follow-ups" |
| Meeting note | Research interview | Type Interview. "Key quotes", "Pains", "Requests". No tasks by default |
| Meeting note | Hiring interview | Type Interview. "What the role needs", "What the candidate said", "Open questions", "Next step". The summary quotes the candidate and gives no score and no advice to hire |
| Meeting note | 1:1 | Type 1:1. "What each of us will do", "To talk about again". Private to its 2 people (D12) |
| Meeting note | Standup | Type Standup. Per person "Done", "Next", "Blocked" |

The 5 objective presets are those of `Objectives.md` section 4, and that spec owns their content. A person fills the targets and picks the sources. The owner and admins edit them and save their own from an objective's More menu, "Save as preset" (D136, D188).

The 3 doc templates "Meeting brief", "Status update" and "Decision record" are the ones the assistant drafts from (D208). They sit here so that they work with the AI off, when the page "Ask" is not drawn. Rules fill their counts and lists, and a person writes the rest. "Meeting brief" is not "Project brief", which is the doc of a new project.

A feature template holds its own copy of the doc outline. Deleting the doc template "Control test" changes nothing in the feature template "Control".

A due offset is a count of days, never a date. Working days are Monday to Friday, and holidays are not counted. The panel says so. A client request made on Fri 4 Dec is due Tue 8 Dec.

The meeting note outlines follow research 03, section 5.4, and each preset offers the outlines that fit its work (D137). With the AI on, the outline tells the summary what to pull out, and each line keeps its quote, speaker and time (rule 5). With the AI off, the outline is the headings of a typed note, and a selected line under "Tasks" becomes a task with "Make task" from the editor's selection menu.

Left out: a gallery with pictures, a marketplace, placeholder syntax such as `{{name}}`, repeating templates, forms for people outside the team, template versions, a typed word for the level, and a preset that adds members.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| New template | Primary button | Opens a C4 menu of 4 kinds: "Feature", "Task", "Doc", "Meeting note". Then an empty template opens in that item's own editor | "Meeting note" is listed only for a project lead, an admin and the owner |
| Kind chips | C10b | The rows shown | "All 37" |
| Row | Row | Opens the panel | Closed |
| Edit | Primary button in the panel's pinned footer | Opens the template in the item's own editor: the task page, the feature page, the doc editor or the note editor. The header line reads "Template. Changes apply to new items only." with the button "Done" | Shown only to those who may edit (see the role table) |
| Duplicate | Secondary button in the panel | Makes a copy with "For: Only me" that its maker can edit | The one way to change a built-in template |
| For | Menu in the panel | "Only me", "This project" or "Whole workspace". A wider value opens the check dialog again | "This project". A preset has no "This project" |
| Offered first in | Button with a project menu | Which projects offer it in their 3. The menu lists only the projects the reader leads | Set by the project's preset |
| Name, data rules and word of a studio preset | Text field and 5 C4 menus in the panel | The preset's starting values | Read only for "Built in" |
| Save as template | Entry in the More menu of a task, a feature and a doc | Opens the check dialog below | |
| Save as preset | Entry in the More menu of a project, for its lead, the owner and an admin (D136) | Opens the same check dialog for a preset | |
| Delete template | Entry in the panel's More menu | Removes it. Items made from it stay | Not for "Built in" |

Who may do what (D135). These 7 rows go into the one role table of `_cross-A.md` section 4.

| Act | Who |
| --- | --- |
| Make a task, feature or doc template for a project | Any member of that project |
| Make or edit a meeting note outline | The project's lead for a project. The owner and admins for the workspace. An outline instructs the AI in every later meeting, so a member cannot make one |
| Edit or delete a project template | Its maker and the project's lead |
| Edit or delete a workspace template | The owner and admins |
| Edit, save or delete an objective preset | The owner and admins |
| Move a template to "Whole workspace" | The project's lead, the owner or an admin. From an "Invited people only" project, only the owner or an admin who is in that project |
| Change "Offered first in" for a project | That project's lead |

The reader filter covers every role. An owner or admin who is not invited to a project sees none of its templates, and no cell shows that project's name. The list of all projects in D127 is the only place where such a name shows.

5. **Interactions.**

"Save as template" opens a C20 dialog with the title "Save as a task template". The field "Template name" starts empty and is required. Under it is the list of what will be saved: each heading and each sub-task title is a row with a C6 checkbox, ticked. The rows are not editable here. The list scrolls, and the footer stays pinned (D69). A touch row is 48 px high.

A rule with no model marks every row that holds the name of a member, a guest, a client or a project, an email address, or a number of 6 digits or more (D134). The row gets a warning icon and `--warn` text such as "Names Lukas Brandt, a guest". A mark does not block the save. The person unticks the row, or saves and changes the words with "Edit".

The footer says "Not saved: owner, dates, text under the headings, comments, quotes and who said them." Its "For" menu offers "Only me" and "This project". Its last line reads "People in Meridian patient portal can use it." The button is "Save template".

A template cannot carry private content outward (D134). An item marked "From a private 1:1" and a voice memo that is still private can be saved only as "Only me". The dialog then shows no "For" menu and the line "This task is from a private 1:1, so the template stays with you." Such a template never gets a wider value.

Moving a template to a wider value runs the check again. The same dialog lists every title with its marks, and its last line reads "Everyone at Harbor & Finch can use it." The maker gets a mention: "Maya Okafor made your template Accessibility review available to the whole workspace." (D98).

"Save as preset" lists the milestones, the features and the tasks of the project. Milestones and features start ticked. The tasks start unticked under 1 header checkbox, "Tasks 76", because the titles of real tasks name real people. Week counts come from the project's start date and its milestone dates. A new preset starts as "Only me". The dialog also offers "Replace the preset ..." for a preset the person may edit, and that is the way to change a studio preset's structure.

A template keeps no proof, no quote, no owner and no fixed date. Typed titles are checked for known names before they are shared.

A change to a template changes nothing that was made from it. The editor's header says "Changes apply to new items only."

A note made from a custom outline names it in its header: "Outline: Weekly sync, changed by Maya Okafor, Wed 2 Dec". Headings of an outline get the same name check when the outline is saved.

With the AI off the page is the same. The meeting note panel then leaves out the line "With the AI on, the summary pulls out: decisions, tasks, open questions."

| Usable width | Template | What hides |
| --- | --- | --- |
| 1132 (1440, panel closed) | `1fr 460px 180px 140px` | Nothing |
| 716 (1024, panel closed) | `1fr 360px` | "Made by", then "For" |
| 692 (1440, panel open) | `1fr 360px` | The same |
| 512 (1024, panel open) | `1fr 240px` | The same |

37 rows of 40 px and 6 headers of 38 px are 1,708 px, so the table scrolls. At 1440 by 900 the first screen shows the 6 project presets, the 5 objective presets, the 3 feature templates and the first task rows. These heights are sums. The usable widths 1132 and 716 are those of D217.

6. **State boards.** `templates-1440`, `templates-1024`, `templates-preset-panel-1440` (Audit or compliance review, data rules first), `templates-preset-panel-cut-1440` (a workspace with no guests: "Client project" reads "Guests: not allowed. This workspace allows no guests."), `templates-task-panel-1440` (Bug), `templates-task-panel-1024`, `templates-note-panel-1440` (Weekly sync, with the AI line), `templates-note-panel-ai-off-1440`, `templates-own-panel-1440` (Accessibility review, "For: This project", "Edit" in the footer), `templates-edit-task-1440` (the task page with the header line "Template"), `templates-edit-note-1024` (Maya adds "Risks" to the weekly sync outline on her iPad), `templates-save-dialog-1440` (Daniel saves the task), `templates-save-flag-1440` (a row marked "Names Lukas Brandt, a guest"), `templates-save-1on1-1440` ("Only me" with no menu), `templates-widen-dialog-1440` ("Everyone at Harbor & Finch can use it."), `templates-save-preset-1440` (Maya saves Meridian patient portal, "Tasks 76" unticked), `templates-new-1440` (an empty task template in the task editor), `templates-filter-task-1440` (chip "Task 5"), `templates-objective-panel-1440` (Deliver on time, 2 counted key results), `templates-doc-panel-1440` (Decision record), `templates-empty` (a filter with no row: "No templates of this kind", "New template"), `templates-loading`, `templates-error`, `templates-member-1440` (Priya: no "Edit" on built-in rows or on Daniel's template, and she sees the templates of her projects, which include Hiring, D209), `templates-admin-not-invited-1440` (an admin sees no row and no name from a project the admin is not in), `templates-no-access` (a guest: "You cannot see templates.").

7. **Edge cases.** With 1 template of a kind the group and the chip still show. The table loads 50 rows at a time, and a search field joins the filter line above 50 rows. A name of 60 letters is cut on 1 line. A preset with 40 tasks shows the first 10 in the panel, then "30 more". With text 40 percent longer, "Fills in" wraps to 2 lines. A template whose project was deleted is deleted with it. A deleted template that a project offered first drops out of its 3, and a person whose last-used template is gone gets the project's own 3 (`Create.md` section 7). A feature with 6 headings and 12 tasks gives 18 rows in the save dialog, which is 864 px on touch, so the list scrolls inside the dialog.

8. **Data.** The 37 templates, their kinds and their makers are in `FACTS-E2.md` section 6. The preset contents are in section 5. The 2 templates made by the studio are in section 6. The studio has made no preset yet, so `templates-save-preset-1440` is a what-if board.

9. **Rival row.** Orbit: none for tasks or projects, the app has no such screen. Its docs databases have row templates, up to 20 per database, with a default per view (`NewRowButton.tsx:22` to `:27`). Paca: none, the app has no such screen. Its nearest part is the 6 presets for an AI agent (study 07, line 159).

CircleAI is better in 3 ways. A template reaches every level, from project to sub-task, and Orbit's reach a docs database row only. A preset states its data rules, and no rival template says how data is handled: the Linear and Notion pages have no such setting. "Save as template" shows what will be shared and marks known names before it is saved, and Notion's template copies content and a preset person with no check (https://www.notion.com/help/database-templates).

The rivals and others are better in 4 ways. Notion needs no template page: a template sits in the menu beside "New" and opens in the normal page editor. Notion templates can repeat on a schedule and hold any block (https://www.notion.com/help/database-templates). Linear has form templates for people outside the team and a default template per team (https://linear.app/docs/issue-templates). Linear's project template also fills the lead and the members (https://linear.app/docs/project-templates).

This page follows Linear's model, with "Workspace settings > Templates" and "Team settings > Templates". It makes no claim to be as simple as Notion (D136).

10. **Rejected.** Templates per project only, because Hana must set the studio's presets once. A preset that also adds the usual members, as Linear's does, because adding people to a project with sensitive data should be a person's act each time (rule 19). A typed word for the level, because 9 fixed strings and their translations follow each word, and "Role" already names the 5 roles of the product (D137). A second editor inside the panel, because the item's own editor already adds, removes and reorders headings and sub-tasks (rule 8, D136). A mark on every date in a title, because "by Monday" is in most task titles and a mark on every row hides the marks on names.

11. **Backend.**

From the base app: Orbit's docs-database templates, which can store doc outlines, the task page, the doc editor, and the More menus of task, doc and project.

From the CircleAI service: the template records with kind, scope ("Only me", project or workspace), content, maker and last change, the built-in set as read-only data, the 3 templates each project offers first, `GET /templates?kind=&project=`, `POST /templates`, `POST /templates/from-item` that strips owner, dates, text, proof and names of speakers, `POST /presets/from-project`, the name check that runs on rules with no model, the check on every move to a wider scope with a mention to the maker, the block on a wider scope for items from a 1:1 or a private voice memo, and the reader filter by project for every role.

What the CircleAI client must change in Orbit (D122): a template mode for the task page, the feature page and the doc editor, which hides owner, dates and status and shows the header line "Template".

**Guest.** A guest never sees this page, a template button or a "From the template" line.
