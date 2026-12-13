# Cross-screen patterns for section E2

2026-12-03, round 2, after the critique and rulings D95 to D138. Section E2 covers `Create.md` and `Templates.md`. New facts are in `FACTS-E2.md`. It applies rules 28, 29 and 32 and rulings D76 and D123 to D138. Section 5 lists every line in earlier specs that this section changes. The answers to the critics are in `response/_cross-E2a.md` and `response/_cross-E2b.md`.

## 1. The order: fill, then suggest, then ask

| Step | When | What the screen does | Needs the AI |
| --- | --- | --- | --- |
| Fill | A rule has 1 answer | Sets the field. A help line says where the value came from only when it came from words or a template | No |
| Suggest | There are 2 answers, or the answer is a guess | Keeps the safe value and shows 1 suggestion line with a reason, a source and 1 button (D128) | Some need it, some do not |
| Ask | Nothing is known | Leaves the field empty. Only the title is required | No |

The 3 fill rules, in the order they run:

1. The place. A task takes the feature of the page or of the row whose "+" was pressed, and that feature's milestone. It takes the field of the group whose "+" was pressed.
2. The maker. A task typed by a person takes that person as owner.
3. The words. A date after "by", "before", "until" or "due" in the title sets the due date. Version 1 reads English date words only.

These 3 were fill rules in round 1 and are now suggestion lines, because each is a guess: the preset that a project name points to, the current milestone for a task with no feature, and a date word with no "by". The template used last is the first entry of the "Template" menu and is never picked by itself.

A starter task made by a template or a preset has no owner and no date (D126). A task template sets no owner, so rule 2 applies to the task that a person types.

Rules and rule suggestions never use a model, so they are the same with the AI off (D76).

## 2. Patterns every E2 screen shares

1. A value that came from words or from a template says where it came from, in `--text-2` under the field. It uses the C5 help line, as "by Friday: Fri 4 Dec" already does (C15). The line goes when a person changes the value. A value from the place or the maker has no help line. A guest never gets the line "From the template ...".
2. A suggestion never changes a field by itself. A person presses its 1 button (rule 4, D128).
3. A suggestion shows its reason and its source. The source is a link the reader may open. A suggestion whose source the reader may not open is not shown (D12, D45, D77).
4. With the AI off, an AI control is not drawn. Nothing is greyed out, and no line says "turn the AI on".
5. An empty body offers its templates as 3 buttons and "More templates". The feature doc already does this in `FeaturePage.md`. A task, a doc and a typed note now do the same. A new row offers the same 3 in its "Template" menu, and each entry says what it adds.
6. Anything made in bulk is shown before it is made. The "New project" page lists every milestone, workstream and data rule first, and the result has 1 "Undo" that keeps what a person changed.
7. A project's data rules can only be stricter than the workspace's. Each of the 4 is set on the "New project" page before the project exists (D123). No line says that deleted audio can be changed later (D129).
8. A template holds no owner, no fixed date and no quote. A due offset in days is allowed. Typed titles are checked for known names before they are shared (D134).
9. A template never carries private content outward. An item from a 1:1 or a private voice memo is saved only as "Only me", and every move to a wider scope runs the check again and tells the maker (D134).
10. A workspace page says "Feature". A project page uses the project's word (D109).
11. Hana creates projects and Maya creates tasks. Every `create-project-` board shows Hana, and every other create board shows Maya.
12. The usable width is 1132 px at 1440 and 716 px at 1024, with 24 px page padding (D217). The "New project" preview is 740 px and 412 px wide.
13. The Templates page has 6 kinds and 37 templates: 6 project presets, 5 objective presets, 3 feature, 5 task, 10 doc and 8 meeting note (D219).

## 3. Part to add to `COMPONENTS.md`

### C56 Suggestion line

A suggestion line offers 1 value for 1 field. It sits under that field. It is the line that `_cross-D.md` section 4 already puts under "Feature", now with a fixed shape. Section E2's part numbers start at C56 (D138). C50 to C55 belong to section E1.

```html
<div role="status" style="padding:var(--s-2) var(--s-3);border-left:2px solid var(--border-strong);background:var(--sunken);border-radius:0 var(--r-control) var(--r-control) 0;display:grid;grid-template-columns:1fr auto;gap:var(--s-2) var(--s-3);align-items:center;font:var(--t-small)/var(--lh-small) var(--font);color:var(--text)">
  <span>Tomás Silva owns this feature.</span>
  <!-- C1 secondary: Assign to Tomás -->
  <span style="grid-column:1 / -1;color:var(--text-2)">From <a href="#" style="color:var(--accent);text-decoration:underline;text-underline-offset:2px">Clinic calendar sync</a></span>
</div>
```

The line is a `role="status"` region, so a screen reader hears it without a move of focus (WCAG 4.1.3). Its button is the next tab stop after its field.

| State | Look |
| --- | --- |
| From a rule | The sentence starts with the fact. No badge |
| From the AI | The sentence starts with the C13 badge in words, "AI suggests", then the value and the reason |
| The AI is still working | `--text-2` text with no button and no left edge: "Looking for a task like this." |
| Taken | The line goes. The field's help line reads "Suggested, set by you." |
| Field set by hand | The line goes |
| Text 40 percent longer, or under 360 px wide | The button moves under the sentence |
| Source the reader may not open | The line is not drawn |

The button is 44 px high on touch. The line uses the same ground and left edge as C15, because both answer "why".

### Changes to existing parts

| Part | Change |
| --- | --- |
| C28 | "Do" holds "Record a meeting", "New task", "New feature", "New note" and "New project" as commands with no typed text. When 3 letters or more are typed, 1 create row for a task shows as the last row, with a C4 menu button for the project. On a project page the button names that project. On the Inbox, My tasks and every other page it reads "Pick a project". The row is first only when nothing is found. `Ctrl Enter` picks it (D131) |
| C21 | A toast after a create has the buttons "Undo" and "Open". The new item is also in its list, so the toast is not the only way to it |
| C5 | No change. The help line carries the source of a value that came from words or a template |
| C7 | A row may hold a C6 radio in its first 44 px cell. Used for the 6 preset rows and "Blank". A data rule row holds a label, a C4 menu button and a second line |
| C20 | May hold a scrolling list of C6 checkbox rows between its title and its pinned footer. Used by the save check |
| C24 | The empty project home has the title "Set up this project", the button "Start from a preset" and the link "Add milestones by hand" |
| Selection menu of the doc editor | "Make task" also shows in a typed note, not only in a feature's doc |

No new icon is needed. The warning icon of C23 marks a row in the save check.

## 4. What "AI off" means in this section

The project data rule "AI" has 2 values, "As the workspace" and "Off". Off stops the language model in this project (D124). So there is no summary, no task made or proposed, and no AI suggestion. Presets, templates, the 3 fill rules and the 6 rule suggestions still work.

A recording still becomes a transcript when the speech model runs on this server. When the speech model is remote, off also stops the transcript, and the recording is kept as audio only. The data rule row says which case applies, with the words in `Create.md` section 3, and `Record.md` must say the same before a recording starts.

Section E3 owns search and memory with the AI off. Its line is "AI is off. Search still works." Whether the search index is a model in the sense of D124 is question 3 below.

## 5. Lines in earlier specs that this section changes

| File | Line now | Becomes |
| --- | --- | --- |
| `Onboarding.md` section 3 | "A tour, a role survey, a template picker ... are left out" | The template picker is no longer left out of the product. The setup form itself does not change and first run stays at 2 clicks |
| `Onboarding.md` section 4 | First-run row "Add milestones" | "Set up the project". It opens the page "Set up this project" with the button "Add to project" |
| `Flows.md` flow 12, step 1 | The empty page's primary button is "Add milestone" | "Start from a preset". "Add milestones by hand" is a link and leads to the old steps. The 5 clicks stand for "Blank" |
| `Flows.md` flow 10 | 1 click for my own task, 3 with another owner | Stays. 2 with another owner when that person owns the feature, through the suggestion line |
| `Shell.md` section 5, C28 | "Do" holds "Record a meeting", "New task" and "New note" (and "New feature" from `_cross-D.md`) | 5 commands, and 1 create row for a task at the end of the results (D131) |
| `Shell.md` section 3 | "New project" under the project list | Stays. It opens the "New project" page |
| `PrivacySettings.md` section 3 | "Per-project overrides ... are left out" | A project has 4 data rules that can only be stricter than the workspace. They are set on the "New project" page and changed in the project's "More" menu, "Data rules" |
| `PrivacySettings.md` section 3 | No workspace setting for who can open a project or for guests | 2 new rows (D130): "New projects are open to" with "Everyone in the workspace" or "Invited people only", and "Guests" with "Allowed" or "Not allowed" |
| `PrivacySettings.md` | No list of projects | A table for the owner and admins: every project with its lead and its 4 data rules, also for a project they may not open (D127). Question 1 below asks if this is the right page |
| `Record.md` | The Record panel names the note type and the people | With the project's AI off and a remote speech model, the panel says before recording: "This recording is kept as audio only. No transcript." (D124) |
| `Work.md` section 4, "New task" | "Owner is me. The feature is the marked row's feature, or none" | Stays. A task with no feature has no milestone. The row has a "Template" menu and a "Done" button |
| `Work.md` section 4, "New feature" | Adds a feature row with its name in focus | Stays. The feature starts empty, and its "Template" menu says what each template adds |
| `Work.md`, empty state of a new project | Not stated for templates | The empty Work page offers the project's first feature template as a button |
| `FeaturePage.md` section 4, "Template" | 3 buttons, "PRD", "BRD", "Blank" | The 3 doc templates the project offers first, then "More templates". The long names are in the Templates table and the short names on the buttons |
| `TaskPage.md` section 3, row 5 | "Description" with the block editor | An empty description shows the template buttons. The page has a template mode with the header line "Template" |
| `ProjectHome-D.md` | Lines under the header | 2 lines after a preset: "Made from the preset ..." with "Undo", and "16 tasks have no owner." with "Invite people" or "Assign" |
| `MeetingNote.md` | Note header | A note made from a custom outline names the outline and who changed it last |
| `_cross-D.md` section 4, row 2 | The "Feature" field shows the suggestion with its reason and 1 button | Drawn with C56 |
| `_cross-A.md` section 4 | Role table | 3 rows from `Create.md`: make a project (owner, admin, member, with an audit row). Change a project's data rules (owner, admin, lead). See the list of all projects (owner, admin). And the 7 rows of `Templates.md` section 4 |
| `_cross-F.md` section 7, rows 11 to 13 | Changes asked of section E2 | Done. `Create.md` Part A row 7 is the "Serves" row, with "None" marked: 0 clicks for "None" and 2 for an objective. `Templates.md` has the kind "Objective" with 5 presets. Hiring's invited members are Maya Okafor, Priya Nair and Hana Kimura (D209) |
| `Assistant.md` section 12 | With the AI off, a brief, a status update and a decision record start from the templates menu | `Templates.md` lists the 3 doc templates "Meeting brief", "Status update" and "Decision record" (D208) |
| `FACTS-D.md` section 10 | The word for the level is set in project settings | A preset also sets it, from the fixed 3. Workspace pages use "Feature" |
| `MyTasks.md` | | No change. `C` is not a key there (D120) |

Nothing in `Inbox.md` or `PhoneCapture.md` changes. I did not edit any file in this table. Each line is for its section's designer.

## 6. Research outside the 2 study files

Fetched on 2026-12-03 by the first designer and by the 2 critics.

| Claim | Source | Result |
| --- | --- | --- |
| `C` opens issue creation, and `Alt C` creates from a template. A closed form is kept as a draft | https://linear.app/docs/creating-issues | Supports a key for create and shows drafts as something CircleAI lacks. The page does not say that fields fill from the current view |
| An issue template sets status, priority, assignee, project, labels, estimate and sub-issues. A team can set a default template. Form templates exist for non-members | https://linear.app/docs/issue-templates | Supports sub-tasks in a task template. CircleAI templates set no assignee, and a default template is a team's explicit setting there |
| A project template sets name, description, status, lead and members, milestones and issues | https://linear.app/docs/project-templates | Supports milestones and tasks in a preset and "Save as preset". The page does not mention documents or any data-handling setting |
| A database template presets properties and any content, is picked from the menu beside "New", is edited in the normal page editor, and can repeat daily to yearly | https://www.notion.com/help/database-templates | Supports "templates as buttons in an empty page" and "Edit opens the item's own editor" |
| Quick create shows the title, the description and up to 3 required fields, and has a "Create another" checkbox | https://support.atlassian.com/jira-software-cloud/docs/create-an-issue-and-a-sub-task/ | Supports a short create form that keeps going. Only the first 100,000 characters of the page were read |
| A status message must be announced without a move of focus | https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html | Critic E2a. Supports `role="status"` on C56 |
| Azure Boards has 4 processes with fixed level names. Jira lets an admin rename a level for the whole site | https://learn.microsoft.com/en-us/azure/devops/boards/work-items/guidance/choose-process and https://support.atlassian.com/jira-cloud-administration/docs/configure-the-issue-type-hierarchy/ | Critic E2b. Supports a closed list of 3 words (D137) |
| Orbit's task dialog has "Create more", kept in local storage, and a draft | `research/clones/orbit/apps/web/src/features/tasks/components/NewTaskDialog.tsx:53`, `:88`, `:105` | Read in code by the first designer |
| Orbit's `C` is a global key | `research/clones/orbit/apps/web/src/shortcuts/commands.ts`, line 32 | Read in code by critic E2a |
| Orbit's docs databases have row templates, 20 at most, with a default per view | `research/clones/orbit/apps/web/src/features/docs/database/NewRowButton.tsx:22` to `:27` | Read in code by the first designer |
| Neither clone has a project template | A search of file contents of both clones for "template" and "project template" | Orbit by the first designer, Paca by critic E2a. Only status, role and docs-database templates were found |

## 7. Not verified

- I took over this section in round 2. I opened no web page and no clone file myself. Every source in section 6 is as the first designer or a critic reported it.
- Asana's project template page returned only its menus, and ClickUp's pages returned HTTP 403. This section makes no claim about either.
- Glean and NotebookLM were not fetched for this area.
- Orbit's new project form has no screenshot. Its 3 clicks and access choice are from study 04, line 140.
- The Orbit and Paca counts for a project with 4 milestones and 16 tasks are sums of single steps from the studies. Nobody walked them, and Orbit does not run on this machine (`research/06-orbit-live.md`).
- Orbit's touch count "3 taps from Docs" and its "5 clicks and 4 typed fields" for a task with 3 steps are estimates.
- Whether Orbit's server can hold guests per project and a deletion time per project was not read in code.
- Whether Orbit's docs-database templates can store a doc outline for a feature body depends on the open point in `_cross-D.md` section 9.
- The boards exist now, and I did not measure them. Every height in `Create.md` section 5 and `Templates.md` section 5 is still a sum of row heights. The widths follow D217. The 105 px for "Thu 14 Jan 2027" is the critic's estimate.
- Date words in a title are read by rules in English only. No library was chosen or tested.
- The 10 minutes of "Undo" for a preset and the 10 seconds of the create toast are plans.
- Whether an owner can be outside an "Invited people only" project is assumed to be yes. `_cross-A.md` does not say.

## 8. Questions for the lead

1. D127 gives the owner and admins a list of every project with its lead. I put it on "Privacy and data" with the 4 data rules per row. Is that the right page, or does section F's portfolio hold it?
2. D130 adds 2 workspace defaults to `PrivacySettings.md`, and D124 adds 1 line to `Record.md`. Both files belong to other sections. Who writes those lines?
3. With the AI off in a project, section E3 keeps the memory as a plain search index. Is an embedding index a "language model" under D124, or does search stay on?
4. `FeaturePage.md` section 4 puts "Template" in the new row as a menu, and critic E2a asked for 3 buttons under the row. I kept the menu, which costs 1 click more per templated item. Is the menu right?
5. A lead may move a template to the whole workspace, and after that only the owner and admins edit it (D135). Is it right that the lead loses the edit?
6. The name check marks names, email addresses and numbers of 6 digits or more. I left dates out, because most task titles hold one. Should dates be marked too?
7. "Case or matter" now keeps audio as the workspace has it, because its task "Set the date to delete the files" gives that choice to a person. "Audit" and "Hiring" keep 7 days as a shown, changeable value (D129). Is that split right?
