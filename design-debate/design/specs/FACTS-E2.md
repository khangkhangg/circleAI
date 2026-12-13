# FACTS-E2: sample facts added by section E2

2026-12-03, round 2, after the critique and rulings D95 to D138. These add to `design/FACTS.md` and `FACTS-A.md` to `FACTS-D.md` and change no number in them. "New" rows are invented sample data. "Derived" rows are arithmetic. Every create board shows the moment before the item is saved, so the workspace keeps 4 projects and Meridian keeps 76 tasks (D26). All of sections 1 to 4 is what-if, like the declined board in `FACTS-C.md`.

## 1. The project every "New project" board uses (what-if, new)

| Fact | Value |
| --- | --- |
| Who | Hana Kimura, workspace owner, on her laptop |
| When | Thu 3 Dec 2026, 09:00 |
| Typed name | Meridian security review |
| Row marked at first | "Blank" |
| Suggestion under the name | "The name has 'security review'." with the button "Use Audit or compliance review" (D128) |
| Start date | Thu 3 Dec, today, in the field "Starts" |
| What "Create project" would make | 4 milestones, 3 workstreams, 16 tasks, 1 doc ("Project brief"), 4 data rules |
| Owner of the 3 workstreams and 16 tasks | Nobody (D126). The home line reads "16 tasks have no owner." |
| Due dates of the 16 tasks | None |
| Members at that moment | 1, Hana. The project is "Invited people only" |
| Clicks and typed fields | 3 clicks ("New project", "Use Audit or compliance review", "Create project") and 1 typed field |
| "Serves" row | Drawn for Hana, with "None" marked. The menu lists "None" and "Deliver on the promised dates", the Q4 2026 objective O1 of `FACTS-F.md`. The boards keep "None" |
| Clicks with an objective | 5: the 3 above, the "Serves" menu and the objective |
| Preview width | 740 px at 1440 and 412 px at 1024 (usable 1132 and 716, D217) |

The other preset boards keep the same typed name and mark another row by hand. They show no suggestion line. `create-project-blank-1440` uses the name "Team notes".

## 2. Dates and counts on the preview (derived from section 5)

| Milestone | Weeks from the start | Date with "Starts Thu 3 Dec" | Date with "Starts Mon 11 Jan 2027" |
| --- | --- | --- | --- |
| Scope and plan | 1 | Thu 10 Dec | Mon 18 Jan 2027 |
| Evidence | 4 | Thu 31 Dec | Mon 8 Feb 2027 |
| Findings | 6 | Thu 14 Jan 2027 | Mon 22 Feb 2027 |
| Fixes and sign-off | 8 | Thu 28 Jan 2027 | Mon 8 Mar 2027 |

The last column is the board `create-project-start-date-1440`.

| Where | Tasks |
| --- | --- |
| Workstream "Access control", in Evidence | 3 |
| Workstream "Data retention", in Evidence | 3 |
| Workstream "Incident response", in Evidence | 3 |
| Stand-alone in Scope and plan | 3 |
| Stand-alone in Findings | 2 |
| Stand-alone in Fixes and sign-off | 2 |
| Sum | 16 |

The data rules on the board, against the workspace:

| Rule | Workspace (Harbor & Finch) | Audit preset starts with | Other value in the menu |
| --- | --- | --- | --- |
| Who can open it | Everyone in the workspace (workspace default, D130) | Invited people only | Everyone in the workspace |
| Guests | Allowed (workspace default, D130) | Not allowed | Allowed |
| AI | On, local models (`FACTS.md`) | As the workspace | Off |
| Audio | Deleted after 30 days (`FACTS-C.md` section 5) | Deleted after 7 days | As the workspace, 30 days |

Both models of Harbor & Finch run on its own server. So "Case or matter" starts with "AI: As the workspace" on `create-project-case-1440` (D125). `create-project-ai-off-1440` is the same board after Hana picks "Off". `create-project-remote-1440` and `templates-preset-panel-cut-1440` show another workspace, with no name, and change no fact of Harbor & Finch.

Dates on the client board (`create-project-client-1440`): Discovery Thu 24 Dec, Design Thu 14 Jan 2027, Build Thu 25 Feb 2027, Client test Thu 11 Mar 2027, Launch Thu 25 Mar 2027.

Dates on the case board (`create-project-case-1440`): Intake Thu 10 Dec, Fact finding Thu 14 Jan 2027, Position Thu 11 Feb 2027, Close Thu 25 Feb 2027.

`create-project-undo-1440`: Hana changed the title of 1 task and pressed "Undo" inside 10 minutes. The line reads "15 tasks, 3 workstreams and 4 milestones removed. 1 task you changed stays."

## 3. The 6 sample tasks on the create boards (what-if, new)

| Board | Who and where | Typed title | Filled by rule | Clicks, typed fields |
| --- | --- | --- | --- | --- |
| `create-palette-1440` | Maya, on Work in Meridian patient portal | Ask Lukas for the clinic's holiday dates | Project Meridian patient portal, from the page. Owner Maya. No feature, no milestone, no due date | 0 clicks, 1 field (`Ctrl K`, title, `Ctrl Enter`). 2 taps on an iPad |
| `create-task-filled-1440` | Maya, on the feature page "Slot picker" | Slots show twice on the day the clocks change | Feature Slot picker. Milestone M3. Owner Maya. After she picks "Bug": 3 headings and the sub-tasks "Reproduce it", "Fix it", "Test the fix" | 3 clicks ("New task", "Template", "Bug"), 1 field |
| `create-task-owner-chip-1440` | Maya, on Work, with the "+" of "Clinic calendar sync" | Ask the clinic for the API keys again | Feature Clinic calendar sync. Milestone M3. Owner Maya. Suggestion "Tomás Silva owns this feature." | 1 click and 1 field, then 1 click for "Assign to Tomás" |
| `create-task-milestone-suggested-1440` | Maya, on Work, with "New task" in the header | Book the room for the client test | Owner Maya. No feature, no milestone. Suggestion "M3 Booking flow is the current milestone." with "Add to M3" | 1 click, 1 field, then 1 click for the suggestion |
| `create-task-date-words-1440` | Maya, on Work, with the "+" of the M3 header | Send the test user list by Monday | Milestone M3, from the place. No feature. Owner Maya. Due Mon 7 Dec, "From 'by Monday' in the title." | 1 click, 1 field |
| `create-task-date-suggested-1440` | The same place | Plan the Monday standup | Milestone M3. Owner Maya. No due date. Suggestion "The title has 'Monday'." with "Due Mon 7 Dec" | 1 click, 1 field |

Hana creates projects and Maya creates tasks. Hana is the person on every `create-project-` board, and Maya is the person on all 6 boards of this table and on every other task, palette and feature board.

The title on the "Slot picker" board is tied to the PRD's open question in `FACTS-D.md` section 5: "Which time does a slot show on the day the clocks change?"

`create-task-feature-suggested-1440` shows Maya on Work with the "+" of the M3 header and the title "Add a loading message to the booking confirmation".

`create-task-workstream-1440` shows Maya on Work in Hiring, with the title "Book the interview room". Hiring is "Invited people only", and its invited members are Maya Okafor, Priya Nair and Hana Kimura (D209). Daniel Reyes, Tomás Silva and Lukas Brandt are not invited. The header button reads "New workstream", and the toast reads "Task added to Hiring. No milestone. Owner: you." (D109).

`create-palette-inbox-1440` and `create-palette-no-project-1440` show Maya on the Inbox and on My tasks. The row reads "New task 'Ask Lukas for the clinic's holiday dates'. Pick a project". The menu lists her 4 projects with Meridian patient portal first. Daniel's and Tomás's menu would list 3, with no Hiring.

When the palette create row knows the project:

| Page | The row shows |
| --- | --- |
| A project page: Home, Work, Notes, Activity, a feature page, a task page | That project's name |
| Inbox | "Pick a project" |
| My tasks | "Pick a project" |
| Any other page | "Pick a project" |

## 4. Suggestion texts (what-if, new)

| Board | AI | Shows | Sentence | Source shown | Button |
| --- | --- | --- | --- | --- | --- |
| `create-project-1440` | Not needed | While typing | "The name has 'security review'." | None | "Use Audit or compliance review" |
| `create-task-owner-chip-1440` | Not needed | While typing | "Tomás Silva owns this feature." | The feature "Clinic calendar sync" | "Assign to Tomás" |
| `create-task-milestone-suggested-1440` | Not needed | While typing | "M3 Booking flow is the current milestone." | The milestone | "Add to M3" |
| `create-task-date-suggested-1440` | Not needed | While typing | "The title has 'Monday'." | None | "Due Mon 7 Dec" |
| `create-task-suggest-loading-1440` | On | On the saved task | "Looking for a task like this." | None | None |
| `create-task-suggest-1440` | On | On the saved task | "A step like this exists: 'Check the daylight saving case' in 'Fix the timezone bug in slot picker'. Both are about the clock change." | That task, which Priya owns | "Delete this one and open that task" |
| `create-task-feature-suggested-1440` | On | On the saved task | "AI suggests Booking form and confirmation. The title is about the confirmation step." | "Booking form and confirmation PRD" | "Add to feature" |
| `create-steps-suggested-1440` | On, after "Suggest steps" | In the task panel | "Reproduce it with a clinic in another timezone", from the sub-task of "Fix the timezone bug in slot picker". "Check the 2 clock-change days of 2027", from the PRD's open question. "Test with a screen reader", from requirement 5 of the PRD | 2 doc lines and 1 sub-task | "Add" on each |

`create-task-ai-off-1440` is Maya's "Slot picker" board with the AI off in the project. It shows the filled fields of section 3 and no AI line from this table.

The sub-task "Check the daylight saving case" and the PRD lines are in `FACTS-D.md` sections 5 and 6.

## 5. What each preset makes (new)

| Preset | Milestones | Features or workstreams | Stand-alone tasks | Tasks in all | Word | Note outlines offered first |
| --- | --- | --- | --- | --- | --- | --- |
| Client project | 5 | 0 | 8 | 8 | Feature | Kickoff, Weekly sync, Client call |
| Product release | 4 | 0 | 6 | 6 | Feature | Kickoff, Weekly sync, Standup |
| Audit or compliance review | 4 | 3, with 3 tasks each | 7 | 16 | Workstream | Kickoff, Interview, Weekly sync |
| Case or matter | 4 | 0 | 7 | 7 | Workstream | Client call, Interview, 1:1 |
| Research study | 4 | 0 | 7 | 7 | Workstream | Research interview, Weekly sync |
| Hiring | 4 | 0 | 8 | 8 | Workstream | Hiring interview, 1:1 |

Task names, by milestone:

| Preset | Milestone | Tasks |
| --- | --- | --- |
| Client project | Discovery | Write the project brief. Agree the scope with the client. Name the client's contact |
| | Client test | Confirm the list of test users. Run the client test |
| | Launch | Launch checklist review. Client sign-off meeting. Hand over |
| Product release | Plan | Write the release goal. List the features in this release |
| | Test | Write the test plan. Fix or defer every open bug |
| | Release | Write the release notes. Go or no-go meeting |
| Audit or compliance review | Scope and plan | Agree the scope with the requester. List the systems in scope. Name an owner per control |
| | Evidence | Workstreams "Access control", "Data retention" and "Incident response". Each has "Collect evidence", "Test the control" and "Record findings" |
| | Findings | Write the findings report. Review the findings with each owner |
| | Fixes and sign-off | Check each fix. Get sign-off |
| Case or matter | Intake | Check for conflicts. Record who the client is and who may see this matter. Write the matter brief |
| | Fact finding | List the documents to collect. Build the timeline of events |
| | Close | Send the closing letter. Set the date to delete the files |
| Research study | Plan | Write the research plan. Write the consent form. Write the question guide |
| | Recruit | Recruit participants |
| | Sessions | Run the sessions |
| | Report | Sort the findings by theme. Present the findings |
| Hiring | Open the role | Write the role brief. Agree the pay range. Post the job |
| | Screen | Screen applications. Answer every applicant |
| | Interview | Run interviews. Collect scorecards |
| | Offer | Make the offer |

Starter tasks have no owner and no due date (D126). Milestones not named in this table start with no task.

Audio rule per preset: "Audit or compliance review" and "Hiring" start with "Deleted after 7 days". The other 4 start as the workspace.

## 6. The 37 templates of Harbor & Finch (new)

| Kind | Built in | Made by the studio | Sum |
| --- | --- | --- | --- |
| Project preset | 6 | 0 | 6 |
| Objective (D188, D219) | 5 | 0 | 5 |
| Feature | 3 | 0 | 3 |
| Task | 4 | 1 | 5 |
| Doc | 9 | 1 | 10 |
| Meeting note | 8 | 0 | 8 |
| Sum | 35 | 2 | 37 |

The 5 objective presets are "Deliver on time", "Grow income", "Hire", "Ship a release" and "Keep clients", each with the 2 key results of `Objectives.md` section 4.

The 10 doc templates are "Product requirements (PRD)", "Business requirements (BRD)", "Project brief", "Control test", "Research plan", "Role brief", "Meeting brief", "Status update", "Decision record" and the studio's "Test plan". The 3 before "Test plan" are new with D208.

The 8 meeting note outlines are "Weekly sync", "Kickoff", "Client call", "Interview", "Research interview", "Hiring interview", "1:1" and "Standup".

| Template | Kind | Made by | Name typed in the save dialog | For | Fills in |
| --- | --- | --- | --- | --- | --- |
| Accessibility review | Task | Daniel Reyes, Fri 27 Nov | Yes, 1 typed field | Meridian patient portal | Headings "What to check", "Checked with". Sub-tasks "Keyboard only", "Screen reader", "Text at 200%", "Contrast" |
| Test plan | Doc | Maya Okafor, Wed 2 Dec. "Changed by Maya Okafor, Wed 2 Dec" | Yes, 1 typed field | Whole workspace | Headings "What we test", "Who tests", "Test data", "Steps", "Result" |

A template does not store the item it was made from. `templates-save-dialog-1440` shows Daniel saving the task "Keyboard and screen reader pass for slot picker", and the 4 sub-task titles are the rows he keeps ticked. This file makes no claim about that task after the save.

Saving a template adds no line to a project's activity, so the 13 lines in `FACTS-B.md` section 10 stand.

The doc templates "Product requirements (PRD)" and "Business requirements (BRD)" have those long names in the Templates table and the short names "PRD" and "BRD" on buttons.

Meridian patient portal was made by hand on 2026-10-19 (`FACTS-A.md`), before presets. It offers "Bug", "Review" and "Client request" first for a task, and "PRD", "BRD" and "Blank" for a feature doc, as `FeaturePage.md` already shows.

What-if boards of `Templates.md`:

| Board | What it shows |
| --- | --- |
| `templates-save-flag-1440` | Maya saves a task with the sub-tasks "Send the notes to Lukas Brandt", "Update the scope line" and "Book the next call". Row 1 is marked "Names Lukas Brandt, a guest" |
| `templates-save-1on1-1440` | Priya saves a task marked "From a private 1:1". No "For" menu. "This task is from a private 1:1, so the template stays with you." |
| `templates-widen-dialog-1440` | Maya, the lead of Meridian, moves "Accessibility review" to the whole workspace. Daniel gets the mention "Maya Okafor made your template Accessibility review available to the whole workspace." |
| `templates-save-preset-1440` | Maya saves Meridian patient portal as a preset: 5 milestones ticked, the features ticked, "Tasks 76" unticked, "For: Only me" |
| `templates-edit-note-1024` | Maya adds the heading "Risks" to a copy of "Weekly sync" on her iPad |

A client request made on Fri 4 Dec is due Tue 8 Dec, which is 2 working days later.

## 7. Click counts (D4, plans, no screen exists)

| Flow | Clicks | Typed fields |
| --- | --- | --- |
| Project from a preset that the name points to | 3 | 1 |
| Project from a preset marked by hand | 3 | 1 |
| The same 4 milestones, 3 workstreams and 16 tasks by hand in CircleAI | 25: 2 for the project, 4 for milestones, 3 for workstreams, 16 for tasks | 28: 1 name, 4 milestone names, 4 dates, 3 workstream names, 16 titles |
| Project from a preset, with an objective in "Serves" | 5 | 1 |
| Task from the palette, keyboard, on a project page | 0 | 1 |
| Task from the palette, keyboard, on the Inbox, My tasks or another page | 0, with 1 more `Enter` for the project | 1 |
| Task from the palette, touch, on a project page | 2 | 1 |
| Task from the palette, touch, on the Inbox, My tasks or another page | 3 | 1 |
| Task in a feature from the template Bug | 3 | 1 |
| Feature from a template | 3 ("New feature", "Template", the entry) | 1 |
| Give a new task to the feature's owner | 2 ("New task" or "+", "Assign to Tomás") | 1 |
| Save a task as a template | 3 (More, "Save as template", "Save template") | 1, the name |
| The same flow in the rivals | Orbit 2 after `C` (study 04, line 142). Paca 4: 3 to assign (study 07, line 130) and 1 to close | 1 |

The Orbit estimate in `Create.md` section 9 is 3 clicks and 1 field for the project (study 04, line 140), 4 clicks to reach milestones (`Flows.md`, row 12), 4 clicks and 8 fields for 4 milestones, and 19 titles typed with `C`. That is 11 clicks and 28 fields. The Paca estimate is 3 clicks and 1 field for the project (study 07, line 128) and 16 clicks and 16 titles for the tasks (line 129).
