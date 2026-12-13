# Create

Section E2, 2026-12-03, round 2, after the critique and rulings D95 to D138. It applies rules 28, 29 and 32 and rulings D76, D99, D109, D116, D119, D120 and D123 to D133. Parts are from `design/COMPONENTS.md`, `_cross-D.md` section 5 and `_cross-E2.md` section 3. Facts are from `FACTS.md`, `FACTS-D.md` and `FACTS-E2.md`. The catalogue of templates and presets is in `Templates.md`. The answers to the critic are in `response/Create.md`.

This spec covers 3 places where work is made. Part A is the "New project" page. Part B is quick create from anywhere. Part C is the new task or feature in its list, with the fields that fill themselves and the suggestions.

1. **Who.** Hana creates projects and Maya creates tasks. Hana opens "New project" on her laptop when a client asks for a security review. Maya makes a task from the palette on her laptop and on an iPad in a meeting, and on a feature page when she finds a bug. Every `create-project-` board shows Hana, and every other create board shows Maya (section 6). The one decision on the project page is "is this the right starting shape, and are the data rules right". For a task it is "is this the title", because the place and the maker fill the rest.

2. **First screenful.** The "New project" page at 1440 shows the name, the start date, 6 presets and the row "Blank" on the left. The right side shows what the marked row will make. It starts with the 4 data rules, and each rule is a menu that Hana can change before the project exists (D123). Then come the milestones with their dates. Hana reads what will exist before she makes it (rule 32). Paca's dialog asks for a name, a prefix and a description and makes an empty project (`paca-live/new-project-dialog-1440.png`).

A new task is 1 row with the title in focus. The row already shows the feature, the milestone and the owner that its place gave it.

3. **Sections in order.**

Part A, the "New project" page. It has the sidebar and no side panel.

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Page header, 56 px | Name the page, hold the 1 primary button | C27, C1 | "New project", "Cancel", "Create project" |
| 2 | Name | Name the project | C5 | "Project name", value "Meridian security review" |
| 3 | Preset suggestion | Offer the preset that the name points to (D128) | C56 | "The name has 'security review'." Button "Use Audit or compliance review" |
| 4 | Start date | Set the day that the milestone dates count from | C5 with the date picker | "Starts", value "Thu 3 Dec" |
| 5 | Preset list | Pick the starting shape | 7 C7 rows, each with a C6 radio | "Start from". "Blank", then the 6 presets "Client project", "Product release", "Audit or compliance review", "Case or matter", "Research study", "Hiring" |
| 6 | Preview, data rules | Show and set how this project handles data (rule 2, D123) | C31, 4 C7 rows of 44 px, each with a C4 menu | "Data rules". See the table below |
| 7 | Preview, objective | Link the project to 1 objective of the current quarter (D96, D201, `_cross-F.md` section 7, row 11) | 1 C7 row of 44 px with a C4 menu | "Serves", value "None". The menu on Hana's board lists "None" and "Deliver on the promised dates" |
| 8 | Preview, milestones | Show the dates | C31, C30 rows | "Milestones 4". "Scope and plan, Thu 10 Dec". "Evidence, Thu 31 Dec". "Findings, Thu 14 Jan 2027". "Fixes and sign-off, Thu 28 Jan 2027" |
| 9 | Preview, work | Show the level word, the workstreams and the tasks | C31, 1 C7 row with a C4 menu, 1 C6 checkbox row of 44 px, C46 rows closed | "Work". "Level under a milestone: Workstream". "Add the 16 starter tasks". "Access control, 3 tasks". "Data retention, 3 tasks". "Incident response, 3 tasks". Then 1 row "7 tasks under the milestones" |
| 10 | Preview, notes and docs | Show the templates the project will offer first | 1 C7 row | "Doc: Project brief. Note outlines: Kickoff, Interview, Weekly sync." |
| 11 | Foot line | Say what can change later | `--text-2` text | "Starter tasks have no owner and no date. You can change every line later. Audio that was deleted does not come back." |

The 4 data rule rows. Each menu lists only the values that the workspace allows, so a project can be stricter than the workspace and never looser. The second line of a row is `--text-2` text, and it changes with the value.

| Rule | Menu values at Harbor & Finch | Audit preset starts with | Second line |
| --- | --- | --- | --- |
| Who can open it | "Everyone in the workspace", "Invited people only" | "Invited people only" | "The workspace default is everyone." |
| Guests | "Allowed", "Not allowed" | "Not allowed" | "The workspace allows guests." |
| AI | "As the workspace", "Off" | "As the workspace" | "Local models. No data leaves this server." |
| Audio | "As the workspace, 30 days", "Deleted after 7 days" | "Deleted after 7 days" | "Recordings here are deleted for good after 7 days." |

The second line of the "AI" row has 4 forms (D124).

| Case | Second line |
| --- | --- |
| On, both models on this server | "Local models. No data leaves this server." |
| On, a model at a remote address | A warning icon and `--warn` text: "Audio and transcripts leave this server." These are the words of `PrivacySettings.md` |
| Off, speech model on this server | "Recordings still become text on this server. No summary and no proposed tasks." |
| Off, speech model remote | "Recordings are kept as audio only. No transcript, no summary and no proposed tasks." |

The data rules come first in the preview. A buyer with sensitive data checks them first (product ruling 16 as cited in `PrivacySettings.md` section 2), and they are the only lines that change who can read the project. "Blank" shows the same 4 rows with the workspace's values, then the line "No milestones or tasks are added." (D130).

The "Serves" row is drawn only when the maker may link a project and the current quarter has an objective that the maker may see. Otherwise the row is absent and nothing says an objective exists. "None" costs 0 clicks, and picking an objective costs 2 (the menu, the objective). So Hana's project is 3 clicks without a link and 5 with one.

Part B, quick create in the palette (C28).

| # | Section | Job | Words on screen |
| --- | --- | --- | --- |
| 1 | Input | Take the title | The typed text "Ask Lukas for the clinic's holiday dates" |
| 2 | Search groups | Find, as before | "Go to", "Tasks", "Features", "Notes", "Said in meetings" |
| 3 | 1 create row, last (D131) | Make a task with what was typed | "New task 'Ask Lukas for the clinic's holiday dates' in", then a C4 menu button "Meridian patient portal", then the key hint "Ctrl Enter" |
| 4 | Toast after create | Say where it went | C21: "Task added to Meridian patient portal. No milestone. Owner: you." with the buttons "Undo" and "Open" |

The create row is the last row, so a search still shows its results first. It is the first row only when the search finds nothing. "New feature", "New note" and "New project" stay in "Do" as commands with no typed text.

The project in the create row is never a guess (D128, rule 19). The row knows the project only on a project page: Home, Work, Notes, Activity, a feature page or a task page. There it names that project. On the Inbox, on My tasks and on every other page the row reads "New task '...'. Pick a project", and `Ctrl Enter` or a tap opens the menu of the reader's projects with the last one opened first. The Inbox mixes items from every project, so a marked item does not set the project.

Part C, the new task in its list. This is the "New task" row of `Work.md`, of `FeaturePage.md` section 4 and of flow 10, and the "+" of `WorkViews.md`. The row holds the title, then the owner, the due date and a "Template" menu, as `FeaturePage.md` has them.

The 3 fill rules. A rule fills a field only when there is 1 answer, and it uses no model (D76).

| Rule | Fills | Help line under the value |
| --- | --- | --- |
| The place | The feature of the page or of the row whose "+" was pressed, and that feature's milestone. The field of the group whose "+" was pressed. With `C`, the group of the marked row | None. The reader is looking at the place |
| The maker | The owner is the person who types the task | None |
| Date words after "by", "before", "until" or "due" | The due date | "From 'by Monday' in the title." |

A template fills the headings and the sub-tasks only after a person picks it in the "Template" menu. The help line then reads "From the template Bug." A guest never gets that line, because a workspace template's name can hold a client's name from another project.

Left empty: the start date (D116) and the priority (D119). A task with no feature starts with no milestone, in the group "No milestone".

Everything else is a suggestion line (C56) with its reason and 1 button. A guess is offered and never applied (D128).

| Suggestion | Needs the AI | Shows | Words | Button |
| --- | --- | --- | --- | --- |
| Preset from the project name | No | While typing | "The name has 'security review'." | "Use Audit or compliance review" |
| Current milestone | No | While typing | "M3 Booking flow is the current milestone." | "Add to M3" |
| Feature owner as owner | No | While typing | "Tomás Silva owns this feature." | "Assign to Tomás" |
| Milestone date as due date | No | While typing | "M3 Booking flow is due Fri 18 Dec." | "Due by then" |
| Feature, exact words | No | While typing | "The title has the words 'slot picker'." | "Add to Slot picker" |
| Other date words | No | While typing | "The title has 'Monday'." | "Due Mon 7 Dec" |
| Feature, by meaning | Yes | On the saved task | "AI suggests Booking form and confirmation. The title is about the confirmation step." Source: "Booking form and confirmation PRD" | "Add to feature" |
| A task or step like this exists | Yes | On the saved task | "A step like this exists: 'Check the daylight saving case' in 'Fix the timezone bug in slot picker'. Both are about the clock change." | "Delete this one and open that task" |
| Owner, by past work | Yes | On the saved task | "AI suggests Daniel Reyes. He did 'Keyboard and screen reader pass for slot picker'." | "Assign to Daniel" |
| Steps | Yes, and only after "Suggest steps" | In the task panel | 3 rows at most, each with the task or doc line it came from | "Add" on each row |

The 3 strings with the word "feature" follow the project's word for the level (D109). In a "Workstream" project they read "Tomás Silva owns this workstream.", "Add to workstream" and the palette command "New workstream".

A new item shows 2 suggestion lines at most. While the reader types, the order is the order of the fields: feature, milestone, owner, due. On the saved task a match with an existing task comes first.

The "Template" menu lists the project's 3 templates and "More templates". The template used last in this project is the first entry, and it is never picked by itself (D128). Each entry says what it adds, such as "Bug: 3 headings, 3 sub-tasks". An empty description in the task panel shows the same 3 templates as buttons, as the empty feature doc does in `FeaturePage.md`.

A new feature starts empty, with its name in focus. Its "Template" menu reads "Product feature: PRD outline, 4 tasks", "Business request: BRD outline, 3 tasks" and "Control: Control test outline, 3 tasks". Nothing is added before a person picks an entry. Starter tasks from a template or a preset have no owner and no date (D126).

Left out: a separate create dialog, a wizard, a template gallery with pictures, required fields other than the title, priority and labels in quick create (D119), a "Create and open" button, fill-in syntax in the title such as "@" or "#", a template or a preset that picks itself, and a suggestion that fills a field by itself.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Project name | Text field | The name. A key word in it shows the preset suggestion | Empty, in focus |
| Use Audit or compliance review | Secondary button in C56 | Marks that preset row | Shown while "Blank" is marked and the name has a key word |
| Starts | Date field with the date picker | The 4 milestone dates in the preview | Today |
| Preset row | Radio row, 44 px | The preview | "Blank" |
| Data rule menu | C4 menu button in each of the 4 rows | That rule, before the project exists | The preset's value, cut down to what the workspace allows |
| Level under a milestone | C4 menu with "Feature", "Deliverable", "Workstream" | The word for the level (D92, D137) | The preset's word. "Feature" for "Blank" |
| Add the 16 starter tasks | C6 checkbox in its own 44 px row above the work rows | Off keeps the milestones and workstreams and leaves out the tasks | On. Not drawn for "Blank" |
| Create project | Primary button | Makes the project and opens its home | Off until the name has text |
| Cancel | Quiet button | Returns to the last page | |
| Create row in the palette | Row. `Ctrl Enter` picks it | Makes the task at once when the project is known | Shown when the typed text has 3 letters or more |
| Project in the create row | C4 menu button | The project the task goes to. It lists only the reader's projects | The open project on a project page. "Pick a project" on the Inbox, My tasks and elsewhere |
| Serves | C4 menu in the preview | Links the new project to 1 objective of the current quarter | "None". Drawn only when the maker may link and may see an objective |
| Undo, Open | Buttons in the toast | "Undo" removes the task. "Open" opens its panel | The toast stays 10 seconds |
| Template | C4 menu in the new row | Fills the headings and sub-tasks | Nothing picked |
| Template buttons | 3 secondary buttons and "More templates" | The same, in an empty description | Shown while the body is empty |
| Suggestion button | 1 secondary button in C56 | Sets that field | |
| Done | Quiet button at the end of the new row, 44 px on touch | Closes the row. An empty row makes nothing | Drawn at every width (D132) |
| Suggest steps | Quiet button in the "Sub-tasks" header | Asks the AI for steps | Shown only with the AI on |

`C` opens the new task row in the 3 work views only. `WorkViews.md` owns that key and its off switch (D120). This spec adds no single-letter key.

5. **Interactions.**

`Enter` in the title makes the task and opens the next empty row in the same place. The next row keeps the feature and the milestone and picks no template. `Esc`, "Done" or a tap outside closes an empty row and makes nothing. An iPad's on-screen keyboard has no `Esc`, so "Done" is the way out by touch (rule 10). This is Orbit's "Create more" (`NewTaskDialog.tsx:53`) without a switch.

When a task fails to save, the row stays open with its text and shows C23: "The task was not saved. Try again." The palette does the same and stays open.

A suggestion never changes a field. A person presses its button (rule 4). The line goes when the field is set by hand. "Assign to Tomás" sends Tomás a mention (D98), as flow 10 does.

Rule suggestions show while the reader types. AI suggestions show only on the saved task, because the local models are slow. While the model works, the saved task shows the `--text-2` line "Looking for a task like this." and nothing else. When the model fails, the line goes.

A suggestion never shows a source that the reader cannot open. A past task from a private 1:1 is not used as a reason for anyone outside its 2 people (D12, D77).

With the AI off, the 4 suggestions that need it and "Suggest steps" are not drawn. No button is greyed out. The 3 fill rules, the 6 rule suggestions, the templates and the presets work the same.

"Use Audit or compliance review" marks the row, and the preview changes. The line then goes. The line is a `role="status"` region, so a screen reader hears it while focus stays in the name. Its button is the next tab stop after the name. When Hana marks a row herself, the line is not drawn again.

"Create project" makes everything in the preview in 1 step, with the 4 data rules as the page shows them. The project home then shows 2 lines.

- "Made from the preset Audit or compliance review: 4 milestones, 3 workstreams, 16 tasks." with "Undo" for 10 minutes.
- "16 tasks have no owner." with the button "Invite people" while the project has 1 member, and "Assign" after that. "Assign" opens the list with the filter "Owner is empty" in select mode.

"Undo" removes what nobody changed and keeps the project and its data rules. After Hana fixes 1 title it says "15 tasks, 3 workstreams and 4 milestones removed. 1 task you changed stays."

When a workstream gets an owner, a suggestion line offers "Assign its 3 tasks with no owner to Tomás Silva" with 1 button.

Making a project writes an audit row (D127). The owner and the admins have a list of every project with its lead and its 4 data rules, also for a project they may not open.

An empty project home offers "Start from a preset" as its primary button and "Add milestones by hand" as a link. The page then has the title "Set up this project", the name as plain text and the primary button "Add to project", because the project already exists. Its 4 data rule rows show the project's own values, and the preset changes none of them. The first-run row "Add milestones" of `Onboarding.md` becomes "Set up the project" and opens this state.

| Usable width | Layout | Preview row template |
| --- | --- | --- |
| 1132 (1440, sidebar open, 24 px page padding, D217) | `360px 1fr`, 32 px gap. Preview 740 px | `1fr 160px 96px` (name 484, date, count). A data rule row is `160px 1fr`, 44 px high, with its second line on the same row |
| 716 (1024, sidebar open, D217) | `280px 1fr`, 24 px gap. Preview 412 px | `1fr 128px` (name 284, date). The count moves after the name. A data rule row is `120px 1fr` (menu 292) and 64 px high, because its second line sits under the menu |
| 358 (390) | 1 column. Not a phone task (rule 9). The page still works | |

Heights are sums of row heights. At 1440 the header (56), the data rules (40 and 4 rows of 44) and the milestones (40 and 4 rows of 40) take 520 px with 2 gaps of 24, and 564 px with the "Serves" row. At 1024 by 768 the same blocks take 600 px, or 644 px with "Serves", so the data rules and the milestones are in view and the work rows scroll. "Thu 14 Jan 2027" needs about 105 px at 14 px Inter, so the date column is 128 px.

An open new row is 44 px high. It grows by 20 px for a help line and by 44 px for each suggestion line, so it is 152 px at most. In the task panel only "Due" and "Template" can carry a help line, which adds 40 px at most.

6. **State boards.**

Hana is the person on every `create-project-` board, on `create-loading` and on `create-error`. Maya is the person on every `create-palette-`, `create-toast-`, `create-task-`, `create-steps-` and `create-feature-` board. `create-guest` shows Lukas.

- `create-project-1440` (Hana, "Blank" marked, 4 data rules, the preset suggestion under the name) and `create-project-1024`.
- `create-project-serves-1440`. The "Serves" menu open, with "None" and "Deliver on the promised dates".
- `create-project-audit-1440`. After "Use Audit or compliance review".
- `create-project-rules-menu-1440`. The "Audio" menu open, with "As the workspace, 30 days" and "Deleted after 7 days".
- `create-project-start-date-1440`. "Starts Mon 11 Jan 2027", and the 4 dates follow.
- `create-project-blank-1440`. The name is "Team notes", so no suggestion shows. 4 data rules, then "No milestones or tasks are added."
- `create-project-client-1440`. Client project: guests allowed, 5 milestones, 8 tasks, the checkbox "Add the 8 starter tasks".
- `create-project-case-1440`. Case or matter with local models: "AI: As the workspace" (D125).
- `create-project-ai-off-1440`. The same board after Hana picks "Off": "Recordings still become text on this server. No summary and no proposed tasks."
- `create-project-remote-1440`. A workspace with a remote model: the `--warn` line, and "Case or matter" starts with "Off".
- `create-project-no-tasks-1440`. The checkbox is off.
- `create-project-existing-1440`. "Set up this project", "Add to project".
- `create-project-made-1440`. The new project home with the 2 lines and "Undo".
- `create-project-undo-1440`. "1 task you changed stays."
- `create-project-empty-home-1440`. "Set up this project", "Start from a preset".
- `create-palette-1440` (Maya, on Work in Meridian patient portal, the create row last and naming that project) and `create-palette-ipad-1024` with the on-screen keyboard.
- `create-palette-nothing-found-1440`. The create row is first.
- `create-palette-inbox-1440`. Opened from the Inbox: "Pick a project".
- `create-palette-no-project-1440`. Opened from My tasks: "Pick a project", with the menu open.
- `create-toast-1440`. "Undo" and "Open".
- `create-task-filled-1440` (Maya on the Slot picker page, template Bug picked, 3 sub-tasks) and `create-task-filled-1024`.
- `create-task-row-ipad-1024`. The open row with "Done" and the on-screen keyboard.
- `create-task-owner-chip-1440` (Maya in Clinic calendar sync: "Tomás Silva owns this feature.").
- `create-task-milestone-suggested-1440` ("M3 Booking flow is the current milestone.").
- `create-task-date-words-1440` ("Send the test user list by Monday", due Mon 7 Dec) and `create-task-date-suggested-1440` ("Plan the Monday standup", with the line "The title has 'Monday'.").
- `create-task-suggest-loading-1440`. "Looking for a task like this."
- `create-task-suggest-1440` (AI on: "A step like this exists").
- `create-task-feature-suggested-1440` (AI on, by meaning).
- `create-task-ai-off-1440`. The same task as `create-task-suggest-1440` with no AI line.
- `create-task-workstream-1440`. Maya on Work in Hiring, where she is an invited member (D209): the header button reads "New workstream", and the toast reads "Task added to Hiring. No milestone. Owner: you." (D109).
- `create-steps-suggested-1440` (3 rows with their sources).
- `create-feature-1440`. Maya in Meridian patient portal: a new feature with the "Template" menu open.
- `create-task-error-1440`. The row keeps its text: "The task was not saved. Try again."
- `create-loading`. The primary button reads "Creating...".
- `create-error` (C23: "The project was not made. Nothing was saved. Try again.").
- `create-guest`. A guest's palette has no create row.
- `create-no-access`. A member sees no project in the create row's menu that they may not open.
- `create-phone-390`. Not drawn. The phone bottom bar stays at 3 entries (D22).

7. **Edge cases.** A name that matches 2 presets shows the first match, and the sentence names both. A preset with 1 milestone shows 1 row. A workspace with 500 templates still shows 3 entries and "More templates", which opens a list with a search field. A title of 120 letters wraps to 3 lines in the palette row and is cut in the toast. With text 40 percent longer, a suggestion's button moves under its sentence. A start date on a Saturday or Sunday is kept, and a milestone date that lands on one moves to the Monday after. Date words are read in English only in version 1, and in another language nothing is drawn. When the template used last was deleted, or its maker moved it out of the reader's reach, the menu shows the project's own 3. A preset that asks for more than the workspace allows is cut down, and the row's second line says "The workspace does not allow guests." The workspace defaults for "Who can open it" and "Guests" are set on "Privacy and data" (D130).

8. **Data.** The audit project, its dates and its counts are in `FACTS-E2.md` sections 1 and 2. The 6 sample tasks and their filled fields are in section 3. The suggestion texts are in section 4. Feature owners and tasks are in `FACTS-D.md` sections 3 and 5. Every create board shows the moment before the item is saved, so the 76 tasks and 4 projects stand (D26). The 4 boards that show a made project are what-if boards.

9. **Rival row.** Orbit has `web-list.webp` for "New task" and no image of its new project form. Paca has `paca-live/new-project-dialog-1440.png` and `paca-live/task-table-1440.png`.

Orbit makes a project in 3 clicks with a name and an access choice (study 04, line 140). It makes a task with `C`, a title and `Ctrl Enter` (study 04, lines 41 and 142). `C` is global there (`research/clones/orbit/apps/web/src/shortcuts/commands.ts`, line 32). Its task dialog keeps a draft and has "Create more" (`NewTaskDialog.tsx:53` and `:88`). Paca makes a project in 2 clicks and a task in 1 click on the board (study 07, lines 128 and 129).

| Flow | CircleAI | Orbit | Paca |
| --- | --- | --- | --- |
| A project with 4 milestones, 3 workstreams and 16 tasks | 3 clicks and 1 typed field, or 5 clicks with an objective in "Serves". The tasks have no owner and no date yet | At least 11 clicks and 28 typed fields. Estimate, not walked | At least 19 clicks and 17 typed fields, with no milestones (`Flows.md`, row 12) |
| A task from any page, by keyboard | 0 clicks, 1 typed field (`Ctrl K`, title, `Ctrl Enter`) on a project page. 1 more `Enter` to pick the project on the Inbox, My tasks and elsewhere | 0 clicks, 1 typed field (`C`, title, `Ctrl Enter`) | Not found. Its keys act on the task under the pointer (study 05, line 20) |
| A task from any page, by touch | 2 taps, 1 typed field on a project page. 3 taps elsewhere, with the project | 3 taps from Docs. Estimate | 2 taps (board, "Add task") |
| A task in a feature with 3 steps and its headings | 3 clicks, 1 typed field | At least 5 clicks and 4 typed fields. Estimate | 1 click and 1 field for the task. Steps were not checked |
| A feature with a doc outline and 4 tasks | 3 clicks, 1 typed field | A parent task with sub-issues. No level with its own doc and a progress roll-up (D106) | No such screen |
| Give a new task to the feature's owner | 2 clicks, and the owner's name is offered | 2 clicks, and you must know the owner | 4 clicks |

CircleAI is better in 3 ways. A project starts with its milestones, its work and its data rules in 3 clicks, and the data rules are set before anyone can open it. Neither rival has a project preset: a search of the file contents of both clones for "template" finds status, role and docs-database templates only. A value that came from words or from a template says where it came from, and neither rival's form does. Every create flow works with the AI off, and Paca's AI needs a host and credentials before it does anything (`research/shots/paca/project-settings-jev.png`).

The rivals are better in 3 ways. Orbit's `C` is 1 key on every page, against 2 chords here. Orbit keeps an unsent task as a draft, and CircleAI keeps the text only when a save fails. Paca's "Add task" sits under every board column, so the status is set by where you tap.

10. **Rejected.** A create dialog with every field, as Orbit and Jira have, because the panel already holds the fields and a second form is a second thing to learn (rule 8). A "New" button in the sidebar, because the palette's create row needs no new control and works on an iPad in 2 taps. AI that fills fields by itself, because rule 4 lets the AI act alone only on the speaker's own item. A preset marked by the name alone, because a guess is offered and never applied (D128).

11. **Backend.**

From the base app: projects with Orbit's access choice (workspace or private), milestones, tasks with parent links, the task create call, and the command list of the palette.

From the CircleAI service: the presets and templates as data, `POST /projects/from-preset` that takes the start date and the 4 data rules and makes everything or nothing, the check that no rule is looser than the workspace, the audit row for a new project, the list of all projects with lead and data rules for the owner and admins, the 3 fill rules, `POST /suggestions/new-item` that returns each suggestion with its reason and source and filters by the reader, the undo of a preset that skips changed items, and the last template used per person and project. The fill rules and the 6 rule suggestions run with no model.

What the CircleAI client must change in Orbit (D122): the palette's create row with a project menu, the "Template" menu and "Done" button in the new task row, and the "New project" page in place of Orbit's dialog.

**Guest.** A guest makes nothing. The palette shows no create row, and "New project" answers with the no-access state. A guest never reads a "From the template" line.
