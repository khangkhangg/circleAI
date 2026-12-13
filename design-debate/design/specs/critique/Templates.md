# Critique: Templates

Critic, section E2b, 2026-12-03, after rulings D69 to D111. Line numbers are those of `design/specs/Templates.md`. Web pages were fetched today. Problems across specs are in `_cross-E2b.md`.

## Settled by the rulings, and not argued here

| Point | Ruling |
| --- | --- |
| Every flow works with the AI off | D76 |
| The level has 3 words, set per project | D92, D109 |
| A feature template has doc headings and a starting breakdown. A task template has starter sub-tasks. A workspace can save its own | D99 |
| A 1:1 item shows no title and no quote to others | D12, D81 |
| E2 part numbers start at C56 | D111 |

## Does the owner get what they asked for

| The owner asked for | Verdict | Why |
| --- | --- | --- |
| "preset templates" | Partly | 25 built-in templates exist. A workspace cannot make its own preset (item 7) |
| "speed up their tasks" | Yes for use, no for upkeep | A template is 1 tap in an empty body. Changing one has no listed control (item 8) |
| "with or without AI" | Yes | Line 97 and 2 boards show the page with the AI off |
| "data privacy sensitive domains" | No, not yet | "Save as template" has 2 leak paths with no check (items 1 and 2), and no rule says who may edit (item 5) |

## Verdict 1: may a preset set its own word, such as "Control" or "Role"

No. A preset picks 1 of the words on the fixed list, and nobody types a word. My reasons follow.

- D109 makes every fixed string follow the word, and `FACTS-D.md` section 10 lists 9 strings per word. A typed word needs a plural and 9 strings that nobody wrote. Rule 1 sells the product worldwide, so each word is also translated.
- "Role" already has a meaning in this product. `_cross-A.md` section 4 is "The one role table" with owner, admin, lead, member and guest. A hiring project would show "New role" and "Role owner" beside "Share with guest". That is a privacy risk in the words themselves (rule 15, rule 19).
- "Control" is already the name of a feature template (line 53) and of its tasks ("Test the control", line 53). The audit preset's 3 workstreams are control groups ("Access control", "Data retention", "Incident response"), not single controls. ISO/IEC 27001:2022 has 93 controls in 4 themes (https://en.wikipedia.org/wiki/ISO/IEC_27001). With "Control" as the level, a real audit has 93 items with a doc each under 4 milestones, and no screen was designed for that.
- "Role" does not fit the designer's own Hiring preset. Its milestones are "Open the role", "Screen", "Interview", "Offer" (line 41), so 1 project is 1 role. The level under a milestone would be a candidate.
- The word is weakly used. 3 of the 4 presets that set "Workstream" make 0 workstreams (`FACTS-E2.md` section 5). The reader meets the word only on the "New workstream" button.
- Rivals that rename levels keep a closed list or make it an admin act for the whole site. Azure Boards has 4 processes, and each one fixes its own names: Issue, User Story, Product Backlog Item or Requirement. The process cannot be changed after the project is made (https://learn.microsoft.com/en-us/azure/devops/boards/work-items/guidance/choose-process). Jira lets an admin rename a level, the change applies to "all company-managed spaces in your site", and the page warns that it "cannot be undone" (https://support.atlassian.com/jira-cloud-administration/docs/configure-the-issue-type-hierarchy/). Notion allows any name because its database title is free text and no fixed string depends on it.
- Workspace pages need 1 word. The chip "Feature 3" (line 14), the palette command "New feature" and the portfolio of D96 cross projects. Each new word makes these pages disagree with more projects.

What to do instead. The kind of work goes in the template's name, as line 53 already does with "Control". If the owner later wants a 4th word, add it to the closed list with its 9 strings, as Azure Boards does. Severity major. Verdict CHANGE question 5 in `_cross-E2.md` to "no", and KEEP line 26 "the word for the level" as a pick from the list.

## Verdict 2: are 5 kinds of template in 1 table as simple as Notion

No. It is as simple as Linear's settings page, which is good enough for Hana, and it is not Notion's way.

- Notion has no template page. A template sits in the menu beside "New" in the database where it was made. "Edit" in that menu opens the template in the normal page editor (https://www.notion.com/help/database-templates). That is 0 extra screens, 1 kind and 1 editor.
- CircleAI has 1 settings page, 5 kinds, 5 columns, a "For" menu, a "Used first in" menu, read-only rows, "Duplicate", and a panel editor that is not the item's editor.
- Linear does it the CircleAI way, with "Workspace settings > Templates" and "Team settings > Templates" (https://linear.app/docs/issue-templates, https://linear.app/docs/project-templates). So the page has a real model behind it.
- The Notion-like part of the design is in `Create.md`, where an empty body shows 3 buttons. Most people will meet templates there and never open this page. That part is right.

The table itself is defensible under rule 13, and "Fills in" in words is better than a gallery of covers. I concede that. It needs 3 changes to stay simple: group the rows by kind (item 14), edit in the item's own editor (item 8), and treat a preset as a different thing from an outline (item 7). Severity major. Verdict KEEP the 1 table, CHANGE the claim, and add Notion's model to line 116.

## Items

1. Lines 89 and 91: "A template made from a task that came from a private 1:1 keeps the sub-task titles only after the maker has read them in this dialog (D12)."
   - Objection. Every save opens the same dialog, so this sentence adds no step for a 1:1 item. D81 says such an item shows no title to anyone outside the 2 people. The template then shows those titles to the whole project.
   - Scenario. Maya and Priya hold a 1:1. A task from it has the sub-task "Ask Hana about Tomás's notice period". Priya saves the task as a template for Meridian patient portal. 5 members can now read the line.
   - Alternative. An item marked "From a private 1:1", and a voice memo that is still private (D38), has no "Save as template" entry. The person can type a new template by hand.
   - Severity blocker. Verdict CHANGE.

2. Lines 84 and 93: "For: Menu in the panel, 'This project' or 'Whole workspace'".
   - Objection. The check dialog runs once, at save, and its last line says "People in Meridian patient portal can use it." The "For" menu later sends the same titles to the whole workspace with no dialog, and the maker is not told.
   - Scenario. A lead of an "Invited people only" matter opens a member's template and sets "Whole workspace". The sub-task "Collect statements from Lukas Brandt" is now read by people who were never invited (rule 19).
   - Alternative. The change opens the same C20 dialog with every title and the last line "Everyone at Harbor & Finch can use it." The maker gets a mention (D98). A template from an "Invited people only" project needs the owner or an admin to go workspace-wide.
   - Severity blocker. Verdict CHANGE.

3. Line 89: "It lists what will be saved: the headings and the sub-task titles, each editable."
   - Objection. The dialog lists free text and marks nothing. Line 93 admits "Sub-task titles can name a client". The reader must spot a name alone.
   - Evidence. The service knows the names of the members, the guest, the client and the projects with no model, so D76 allows a rule here. Notion gives no such check, and its template copies content and a preset person (https://www.notion.com/help/database-templates), so a check is a true advantage worth finishing.
   - Alternative. A row that holds a known name, an email address, a date or a number of 6 digits or more gets an icon and the line "Names Lukas Brandt" in `--warn` (rule 17). It does not block the save.
   - Also. The spec does not say what the template's name starts as. It must start empty, not as the task's title. `FACTS-E2.md` section 6 shows a name that differs from the source title, so section 7's "0 typed fields" is wrong (rule 18).
   - Severity major. Verdict CHANGE.

4. Lines 15, 85 and 106: columns "For" and "Made by", and "Used first in: Button with a project menu".
   - Objection. `templates-member-1440` says Priya sees her projects' templates. No line says what an owner or an admin sees for a project they are not invited to. The "For" column and the "Used first in" menu both print project names.
   - Scenario. An admin outside an "Invited people only" matter opens Templates and reads the matter's name in "For". The name of a matter is client data.
   - Alternative. The reader filter in line 124 applies to every role. "Used first in" lists only the projects the reader leads. Add the board `templates-admin-not-invited-1440`.
   - Severity major. Verdict CHANGE. I could not check whether an owner can be outside an invited-only project.

5. Lines 82 and 87: "Name, headings, rows: Text in the panel, edited in place" and "Delete template".
   - Objection. `_cross-E2.md` section 5 adds 2 role rows, and both are about making a template. No row says who may edit, delete, change "For" or change "Used first in".
   - Scenario. Priya, a member, rewrites a sub-task in Daniel's "Accessibility review". Maya edits the workspace doc template "Test plan", and all 4 projects get her change with no notice.
   - Alternative. A project template is changed by its maker, the lead, the owner and an admin. A workspace template is changed by the owner, an admin and the lead who made it. The panel shows "Changed by Maya Okafor, Wed 2 Dec" under "Made by" (rule 32).
   - Severity major. Verdict CHANGE.

6. Lines 30 and 71: "with the AI on what the summary pulls out" and "the outline tells the summary what to pull out".
   - Objection. A meeting note template is an instruction to the AI for every later meeting that uses it. The spec lets any member make one for a project (`_cross-E2.md` section 5).
   - Scenario. A member adds the heading "What Lukas said about money" and the project offers the template first. Each summary now collects a guest's words under that heading (D11, rule 19).
   - Alternative. A note template is made and edited by the lead, the owner or an admin. The note's header names its outline and who last changed it. Headings get the name check of item 3.
   - Severity major. Verdict CHANGE.

7. Lines 79 and 86: "Opens a C4 menu of the 5 kinds, then an empty template in the panel" and "Entry in the More menu of a task, a feature and a doc".
   - Objection. D99 says a workspace can save its own templates. A project and a meeting note have no "Save as template". An empty preset in a panel has no control for milestones, weeks, the word or the 4 data rules. Line 118 says "Hana must set the studio's presets once", and she cannot.
   - Evidence. `FACTS-E2.md` section 6 shows 0 presets made by the studio. Linear makes project templates in settings with milestones and issues (https://linear.app/docs/project-templates).
   - Alternative. Pick 1 of 2. Either the project's More menu gets "Save as preset", with the same check dialog and week counts taken from the project's dates. Or version 1 offers only "Duplicate" on a built-in preset, and "Project preset" leaves the "New template" menu.
   - Severity major. Verdict CHANGE.

8. Line 82: "Text in the panel, edited in place".
   - Objection. Section 4 lists no control to add, remove or reorder a heading or a sub-task. The panel is 440 px wide at 1440 and 400 px at 1024. A second editor is a second thing to learn (rule 8), and reorder by drag alone fails rule 10.
   - Scenario. Maya on her iPad wants "Risks" in the weekly sync outline, which is her job in line 5. She taps "Duplicate" and then finds no "Add heading".
   - Evidence. Notion's "Edit" opens the template in the normal page editor (https://www.notion.com/help/database-templates). Rule 14 asks for the base app's real parts, and C31 is the block editor.
   - Alternative. "Edit" opens the template in the item's own editor, the task page or the doc editor, with a header line "Template". The panel stays read only.
   - Severity major. Verdict CHANGE.

9. Line 67 with lines 38, 39 and 41: "Interview: 'Key quotes', 'Pains', 'Requests'".
   - Objection. Research 03 section 5.4 defines this outline for user research ("a tag per theme"). The Audit, Case and Hiring presets offer it first. A job interview summary with "Pains" for a candidate is wrong, and so is an audit interview with "Requests".
   - Alternative. One neutral outline: "Key quotes", "Facts stated", "Open questions", "Follow-ups". The count stays 27.
   - Severity major. Verdict CHANGE.

10. Line 26 with lines 36 to 41: "features with tasks".
    - Objection. 5 of the 6 presets make 0 features or workstreams (`FACTS-E2.md` section 5). "Product release" sets the word "Feature" and has the task "List the features in this release". D71 and rule 22 put the breakdown in the feature, and the preview never shows that level.
    - Alternative. Line 26 says "features with tasks, where the preset has them". The new project's Work page offers the project's first feature template in its empty state.
    - Severity minor. Verdict CHANGE.

11. Lines 28 and 56: "a due date counted from the day made" and "Due 2 working days after it is made".
    - Objection. `_cross-E2.md` section 2, pattern 8, says a template "never holds ... a date", and `FACTS-E2.md` section 5 says preset tasks have no due date. "Working days" also needs a rule for weekends and holidays.
    - Scenario. A client request made on Fri 4 Dec at 17:00 is due Tue 8 Dec or Mon 7 Dec, and the spec does not say which.
    - Alternative. Say "a due offset in days" in all 3 files. Working days are Monday to Friday with no holidays, and the panel says so.
    - Severity minor. Verdict CHANGE.

12. Line 14: chip "Feature 3".
    - Objection. D109 makes fixed strings follow the project's word. This page belongs to the workspace, where Lumen says "Deliverable" and Hiring says "Workstream". No line says which word wins.
    - Alternative. Workspace pages use "Feature". Add that as 1 line to `FACTS-D.md` section 10.
    - Severity minor. Verdict CHANGE.

13. Lines 53 and 61: feature template "Control" with "Doc 'Control test'".
    - Objection. 3 rows carry 1 idea: the Audit preset, the feature template and the doc template. The spec does not say if a feature template copies the doc outline or links to it. A linked doc template can be deleted (line 87).
    - Alternative. A feature template holds its own copy of the outline. Say so in line 27.
    - Severity minor. Verdict CHANGE.

14. Lines 7 and 80: "A table of 27 templates in 5 kinds", default "All 27".
    - Objection. The order of the 27 rows is not stated. With a 40 px row, 27 rows are 1,080 px, so they do not fit 1 screen at 1440 by 900.
    - Alternative. Group by kind with C9 headers, presets first, and drop the "Kind" column. That returns 140 px to "Fills in".
    - Severity minor. Verdict CHANGE.

15. Line 89: "opens a C20 dialog".
    - Objection. `COMPONENTS.md` defines C20 as a confirm or "a short form of 1 to 4 fields". A feature with 6 headings and 12 tasks is 18 editable rows. At 48 px per touch row that is 864 px, which is taller than an iPad screen of 768 px. The leak check depends on reading every row.
    - Alternative. The rows have a checkbox and are not editable here. The list scrolls and the footer stays pinned (D69). Text changes happen later in the editor of item 8.
    - Severity major. Verdict CHANGE.

16. Line 45: "A preset that asks for more than the workspace allows is cut down, and the preview says so."
    - Objection. Only the "New project" preview says so. The panel on this page would still read "Guests allowed" in a workspace that allows none.
    - Alternative. The preset panel shows the value this workspace will get. Add the board `templates-preset-panel-cut-1440`.
    - Severity minor. Verdict CHANGE.

17. Line 108: "With 500 templates the table loads 50 at a time and gets a search field".
    - Objection. The count at which the search field appears is not stated.
    - Alternative. It appears above 50 rows.
    - Severity minor. Verdict CHANGE.

18. Line 116: "The rivals and others are better in 3 ways."
    - Objection. The list leaves out the simplest rival fact: Notion needs no template page and edits a template in the page editor. Rule 21 asks for it.
    - Severity minor. Verdict CHANGE.

19. Line 7: "No template is a card with a picture".
    - Objection. None. Rule 13 holds, and "Fills in" in words tells Hana more than a cover.
    - Verdict KEEP.

20. Line 95: "Changes apply to new items only."
    - Objection. None. Linear and Notion work the same way.
    - Verdict KEEP.

21. Line 118: a preset adds no members.
    - Objection. None. Linear's project template fills the lead and the members (https://linear.app/docs/project-templates). Leaving them out is right under rule 19.
    - Verdict KEEP.

22. Lines 99 to 104: the 4 column templates.
    - Objection. None. The widths 1132, 716, 692 and 512 agree with `_cross-B.md`.
    - Verdict KEEP.

## Not checked

- ClickUp's template pages returned HTTP 403. Asana's page returned only its menus. I make no claim about either.
- The Linear and Notion pages do not say which role may make or edit a template.
- I rendered no board, so the heights in items 14 and 15 are sums of row heights.
