# Critique: Create

Critic, section E2a, 2026-12-03. Line numbers are those of `design/specs/Create.md`. Each item gives the line, the objection, the evidence, an alternative, the severity and a verdict. Nobody has rendered a board, so every width and height below is my estimate.

The owner's test is that setup, making a ticket and filling it out are easy for people in privacy-sensitive work, with or without AI. Items 1 to 7 are about the data rules, because that is where the spec is weakest for those buyers.

## Part A, the "New project" page

1. Line 23: "Preview, data rules | Show how this project handles data (rule 2) | C31, 4 C7 rows", and section 4, which has no control for any data rule.
   - Objection. Line 7 says Hana's decision is "are the data rules right", but she can only read them. To change one she must make the project, then open "More" and "Data rules" (`_cross-E2.md` line 89).
   - Evidence. Hana picks "Client project" for a clinic. Line 116 says that preset allows guests, and `Templates.md` line 36 says "Everyone in the workspace" can open it. The project is open to the 8 other members (`FACTS.md` lines 13 to 22) from the moment she presses "Create project" until she finds the menu. That breaks rule 19 for a time, and rule 28 says setup must be easy for these buyers.
   - Alternative. Each of the 4 rows gets a menu that lists only the values the workspace allows. The row shows the menu on tap, so the page stays quiet.
   - Severity blocker. Verdict CHANGE.

2. Line 23: "Audio: deleted after 7 days. The workspace keeps it 30 days." with line 27: "Every line can be changed after."
   - Objection. Line 27 is false for this row, because audio that is deleted on day 7 cannot come back when Hana changes the rule on day 8. "Stricter" is also not always safer here, because an audit or a legal matter can need the recording for longer.
   - Evidence. The designer's own "Case or matter" preset holds the task "Set the date to delete the files" (`FACTS-E2.md` line 105), so the preset treats deletion as a decision for a person. Rule 4 lets the product act alone only on changes that can be undone in 1 click.
   - Alternative. Every preset starts with audio "As the workspace". A shorter time is 1 choice in the row's menu, and the row then reads "Recordings here are deleted for good after 7 days. The text stays."
   - Severity major. Verdict CHANGE.

3. Line 138: "A project looser than the workspace is not, and the row says 'The workspace does not allow guests.'"
   - Objection. No earlier spec has a workspace setting for guests or for "Who can open it", so 2 of the 4 rules have nothing to be stricter than.
   - Evidence. `FACTS-E2.md` lines 43 and 44 give the workspace values "Everyone in the workspace" and "Allowed". My search of `PrivacySettings.md` finds no guest or access control, and `_cross-E2.md` line 89 says that page "gains no control".
   - Alternative. Say that these 2 are fixed workspace defaults, as Orbit's "workspace or private" choice is (study 04, line 140), and cut the sentence about guests. Or name the page where an owner sets them.
   - Severity major. Verdict CHANGE.

4. Lines 23 and 96: "AI: as the workspace, local models" and "AI: off in this project".
   - Objection. The row does not say if a recording still becomes text when the AI is off. A lawyer who reads "AI: off" will think no model hears the meeting.
   - Evidence. `PrivacySettings.md` lines 35 and 36 list the speech model and the language model as 2 rows, and line 58 says a remote address turns the status into "Transcripts leave this server". Rule 5 needs the quote, so a recording with no text is a file nobody can search, and line 23 deletes it after 7 days.
   - Alternative. The transcript is still made when the speech model runs on this server. The row reads "AI: off. Recordings still become text on this server. No summary and no proposed tasks." When the speech model is remote, "off" also stops the transcript, and Record says so before recording starts.
   - Severity blocker, because it is a privacy promise with 2 readings. Verdict CHANGE.

5. Line 23 again, the words "local models".
   - Objection. The spec gives no words for a workspace with remote models, and that is the case where the row matters most.
   - Evidence. Rule 2 says privacy shows in the product, "where data goes". `PrivacySettings.md` line 53 has the warning "Audio and transcripts will leave this server."
   - Alternative. With a remote model the row reads "AI: as the workspace. Audio and transcripts leave this server." and uses the warning words of `PrivacySettings.md`.
   - Severity major. Verdict CHANGE.

6. Line 117: "`create-project-case-ai-off-1440`. Case or matter: 'AI: off in this project'."
   - Objection. The preset turns off the product's main part (rule 3) for the buyer the owner named in rule 28, and it does so without a reason on screen.
   - Evidence. `FACTS.md` line 8 says the workspace runs local models and "no data leaves this server", so "off" keeps nothing more on the server. The choice also does not follow risk, because "Hiring" keeps the AI on, and the EU AI Act lists AI for recruitment as high-risk in Annex III, point 4(a) (https://artificialintelligenceact.eu/annex/3/). D76 asks that every flow works with the AI off, not that a preset starts there.
   - Alternative. "Case or matter" starts "As the workspace" when both models are local, and starts off when either is remote. Hana turns it off with the menu of item 1. The board stays, drawn as her choice.
   - Severity major. Verdict CHANGE.

7. Line 115: "`create-project-blank-1440`. The preview reads 'Nothing is added. You add milestones on the project home.'"
   - Objection. A blank project still has 4 data rules, and the board hides them. "Blank" is the default (line 76), so the default project is open to everyone and allows guests, and nothing says so.
   - Evidence. Line 29 says the data rules are "the only lines that change who can read the project". Rule 2.
   - Alternative. "Blank" shows the 4 rows with the workspace's values, then "No milestones or tasks are added."
   - Severity major. Verdict CHANGE.

8. Lines 75 and 76: "Also marks a preset when a word in it matches" and "'Blank', or the row the name matched".
   - Objection. A word match is a guess, and the guess sets 4 data rules, 4 milestones and 16 tasks. `_cross-E2.md` line 10 says a guess gets a suggestion, not a fill. The gain is 1 click.
   - Evidence. A radio that changes while the reader types in another field is a status change with no focus, and WCAG 4.1.3 asks that it be announced (https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html). The spec does not say what happens when Hana marks a row and then edits the name. Key words are English, and rule 1 sells the product worldwide.
   - Alternative. A suggestion line under the name reads "The name has 'security review'." with the button "Use Audit or compliance review". The count is then 3 clicks on every board, and `FACTS-E2.md` lines 16 and 141 change.
   - Severity major. Verdict CHANGE.

9. Line 77: "Include starter tasks | Checkbox on the 'Workstreams' header | Leaves out the 16 tasks".
   - Objection. 5 of the 6 presets make 0 workstreams (`FACTS-E2.md` section 5), so they have no "Workstreams" header to hold the checkbox. On the audit preset, 7 of the 16 tasks sit under milestones and not under that header.
   - Evidence. `create-project-client-1440` has 8 tasks and no workstream. The spec gives the checkbox no size, and rule 10 asks for 44 points.
   - Alternative. The checkbox sits in its own 44 px row above the work rows and reads "Add the 16 starter tasks".
   - Severity major. Verdict CHANGE.

10. Line 48 with `FACTS-E2.md` line 15: "Owner of the 3 workstreams and 16 tasks | Hana Kimura, the maker".
    - Objection. Starter tasks should have no owner. Hana sets the tool up and does not test the controls, so 16 wrong owners are made in 1 click.
    - Evidence. `_cross-E2.md` line 33 says a template "never holds an owner". D90 already allows bulk tasks only "when the proposed tasks have no owner and no date". `MyTasks.md` line 20 sorts by due date, and these 16 have none, so they flood Hana's list unsorted. The project is "invited people only" and holds 1 person at that moment. The toast on line 100 exists to repair this. Linear's page says a project template sets lead and members and does not say its issues carry an assignee (https://linear.app/docs/project-templates).
    - Alternative. Starter tasks and workstreams start with no owner. The project home line reads "16 tasks have no owner" with the button "Invite people". When a workstream gets an owner, the toast of line 100 offers its tasks.
    - Severity major. Verdict CHANGE.

11. Line 27: "Starts today, Thu 3 Dec."
    - Objection. The page has no control for the start date, although line 138 speaks of a start date on a Saturday.
    - Evidence. Hana sets up on 3 Dec a review that starts on Mon 11 Jan. All 4 milestone dates are wrong, and she fixes them in 4 edits on the project home. Flow 12 counted 5 clicks for 5 milestones by hand, so the preset saves little there.
    - Alternative. The foot line holds 1 date field, "Starts", with today as its value. The 4 dates in the preview follow it.
    - Severity major. Verdict CHANGE.

12. Line 98: "with 'Undo' for 10 minutes or until the first edit."
    - Objection. Hana fixes a typing error in 1 task after 1 minute and loses "Undo" for 4 milestones, 3 workstreams and 16 tasks. The line also does not say if "Undo" removes the project or only what the preset made.
    - Evidence. D90 says 1 "Undo" removes all proposed tasks, and D4 counts Undo as 1 click.
    - Alternative. "Undo" stays 10 minutes, removes what nobody changed, and says "1 task you changed stays." State that the project itself stays.
    - Severity minor. Verdict CHANGE.

13. Line 107: "`280px 1fr`, 24 px gap. Preview 460 px | `1fr 96px`."
    - Objection. "Thu 14 Jan 2027" has 15 letters, which is about 105 px at 14 px Inter, so it does not fit 96 px. The audio row of line 23 has 60 letters and wraps to 2 lines in 460 px, and to 3 with text 40 percent longer.
    - Evidence. Line 110 gives heights as sums of 1-line rows, and `_cross-E2.md` line 124 says no board was rendered. D40 says every listed board must be drawable with stated widths.
    - Alternative. The date column is 128 px at 1024. State 2-line heights for the data rows, then say again what is in view at 1024 by 768.
    - Severity major. Verdict CHANGE.

14. Line 102: "The first-run row 'Add milestones' of `Onboarding.md` becomes 'Set up the project' and opens the same page with the name filled."
    - Objection. The project already exists, but the page is titled "New project" and its button reads "Create project". A first-time user cannot tell if a second project will be made.
    - Evidence. `_cross-E2.md` line 84 says the page opens "for the first project". No board in section 6 shows this state.
    - Alternative. The same layout with the title "Set up this project", the name as plain text and the button "Add to project". Add the board `create-project-existing-1440`.
    - Severity major. Verdict CHANGE.

15. Lines 9 and 21: "7 preset rows".
    - Objection. The spec means 6 presets and the row "Blank". Calling all 7 rows presets makes the count differ from the other files.
    - Evidence. Line 21 names 7 rows and the first is "Blank". `FACTS-E2.md` section 6 counts 6 project presets, and `Templates.md` line 14 reads "Project presets 6".
    - Alternative. Write "6 presets and 'Blank'" here and in `_cross-E2.md` line 67.
    - Severity minor. Verdict CHANGE.

## Part B, quick create in the palette

16. Lines 36 and 80: 4 create rows, "Shown when the typed text has 3 letters or more".
    - Objection. Every search of 3 letters now starts with 4 rows that make things. The palette's first job is to find.
    - Evidence. Maya searches "Lukas" on her iPad at 1024 by 768 with the on-screen keyboard. The palette starts 96 px from the top (`Shell.md` line 40) and about 270 px stay above the keyboard. The input and 4 create rows of 44 px take 220 px, so 1 search result is in view. Rules 8 and 20.
    - Alternative. 1 row, "New task '...' in Meridian patient portal", at the end of the results, and first only when nothing is found. "New feature", "New note" and "New project" stay as "Do" commands with no typed text. `Ctrl Enter` still makes the task.
    - Severity major. Verdict CHANGE.

17. Lines 38 and 40: the toast with the button "Open", and "The create row names the project before anything is made."
    - Objection. Naming the project is not enough when `Ctrl Enter` is pressed without a look. The project is "the project she opened last" (`FACTS-E2.md` line 56), which is a guess on the Inbox, where items come from every project.
    - Evidence. Maya reads an Inbox item from Lumen brand refresh, types a task about it, and it lands in Meridian, where Meridian's members read its title. Rule 19. The toast offers no "Undo", and D4 expects Undo in 1 click on the screen that shows the item.
    - Alternative. On the Inbox the row uses the project of the marked item. The project name in the row is a picker. The toast holds "Undo" and "Open".
    - Severity major. Verdict CHANGE.

18. Line 47: "With no feature, the current milestone".
    - Objection. Line 53 says a rule fills "only when there is 1 answer". A chore typed from the Inbox has 2 answers, the current milestone or none, and this one adds scope with no decision.
    - Evidence. "Ask Lukas for the clinic's holiday dates" turns "15 of 24" in M3 into "15 of 25" (D26, rule 12). `Work.md` line 69 already has the group "No milestone".
    - Alternative. A task with no feature starts with no milestone and shows the suggestion "M3 Booking flow is the current milestone." with "Add to M3".
    - Severity major. Verdict CHANGE.

## Part C, the new task

19. Line 51: "Template | The one you used last in this project", against line 65: "An empty task body shows its templates as buttons."
    - Objection. Both cannot be true. If the last template fills the body, the body is never empty after the first use, and the buttons never show.
    - Evidence. `FACTS-E2.md` line 57 counts "Bug" as a click, so the facts follow line 65. Line 88 keeps "the same feature and template" on the next row, so Priya's next title, "Ask Daniel about the contrast check", gets "Reproduce it", "Fix it" and "Test the fix". Linear makes a default template an explicit team setting (https://linear.app/docs/issue-templates, row 2 of `_cross-E2.md` section 6).
    - Alternative. A template never fills by itself. The one used last is the first of the 3 buttons.
    - Severity major. Verdict CHANGE.

20. Line 88: "`Enter` in the title makes the task and opens the next empty row ... `Esc` closes an empty row".
    - Objection. An iPad on-screen keyboard has no `Esc`, so Maya cannot close the row the spec opens for her. The spec names no touch way out.
    - Evidence. Rule 10 forbids anything that needs a hardware key. Line 121 lists an iPad board for the palette and none for the row.
    - Alternative. A tap outside closes an empty row, and the row has a 44 px "Done" button on touch. Add `create-task-row-ipad-1024`.
    - Severity major. Verdict CHANGE.

21. Lines 61 and 67: "A step like this exists ..." and "A match with an existing task comes first."
    - Objection. The spec does not say when an AI suggestion shows. If it shows after `Enter`, the copy already exists, and "Open that task" leaves it behind.
    - Evidence. The designer's brief says local models are slow (`briefs/designer-E.md` line 27), and `FACTS.md` line 8 says this workspace runs them. Section 6 has no loading state for a suggestion.
    - Alternative. Rule suggestions show while the reader types. An AI line shows on the saved task, and the match line gets the button "Delete this one and open that task". Add `create-task-suggest-loading-1440`, which draws nothing but states the wait.
    - Severity major. Verdict CHANGE.

22. Lines 46 to 51: a help line under each of 6 fields, such as "You made this task."
    - Objection. 6 grey lines tell the reader what she just did. That is more text for no decision, and it adds about 120 px to a panel whose heights the spec never gives.
    - Evidence. Rules 8 and 15. D40 asks for stated sizes at 1024, and section 5 gives them for Part A only. D84 puts proof before fields on the task page at 1024, so the space is already tight.
    - Alternative. A help line shows only when the value came from words, a template or a suggestion. A value from the page the reader is on needs none. Give the panel's row heights at 1024.
    - Severity major. Verdict CHANGE.

23. Line 49: "Due | A date said in the title, such as 'by Monday'".
    - Objection. Date words are often not due dates, so this is a guess too. "Plan the Monday standup" would get a due date.
    - Evidence. `_cross-E2.md` line 18 says version 1 reads English only, and rule 1 sells worldwide. `Shell.md` line 40 already uses a typed date in the palette to find what was said, so the same words would do 2 jobs there.
    - Alternative. The rule fills only after "by", "before", "until" or "due". Other date words give a suggestion line. In another language nothing is drawn.
    - Severity minor. Verdict CHANGE.

24. Lines 36, 57 and 60: "New feature ...", "Tomás Silva owns this feature." and "Add to feature".
    - Objection. These are fixed strings with the word "feature", and the audit project of this same spec uses "Workstream".
    - Evidence. D109 says every fixed string follows the project's word for the level. `Templates.md` line 38 sets "Workstream" for the audit preset.
    - Alternative. State that the 3 strings follow the level word, and draw 1 task board in the audit project.
    - Severity minor. Verdict CHANGE.

25. Lines 53 and 84: "suggestion line (C50)".
    - Objection. C50 belongs to section E1.
    - Evidence. D111 says "E1 keeps C50 to C55, E2 starts at C56". `_cross-E1.md` line 48 defines C50 as the display popover.
    - Alternative. Rename the suggestion line to C56 here, in `_cross-E2.md` and in `Templates.md`.
    - Severity minor. Verdict CHANGE.

## States, numbers and the rival row

26. Lines 132 and 133: "`create-loading`" and "`create-error` (C23: 'The project was not made ...')".
    - Objection. Both states cover the project only. A task that fails to save has no state.
    - Evidence. Maya is on her iPad in a meeting room with weak Wi-Fi. She taps the create row, the palette closes, the call fails and her title is gone. Orbit keeps the draft in its dialog (`NewTaskDialog.tsx` line 94), and line 157 admits Orbit is better here.
    - Alternative. On failure the palette or row stays open with the text and shows C23 "The task was not saved. Try again." Add `create-task-error-1440`.
    - Severity major. Verdict CHANGE.

27. Line 153: "Give a new task to the feature's owner | 1 click | 2 clicks | 2 clicks".
    - Objection. The Paca number is wrong, and the row hides that CircleAI and Orbit tie on the whole flow.
    - Evidence. Study 07 line 130 counts 3 clicks to assign in Paca, then `Esc` and 1 more click to close. `FACTS-E2.md` line 58 counts 2 clicks in CircleAI from Work ("New task", "Assign to Tomás"). Study 04 line 142 counts 2 clicks in Orbit after `C`.
    - Alternative. The row reads "2 clicks, and the owner's name is offered" for CircleAI, "2 clicks, and you must know the owner" for Orbit, and "4 clicks" for Paca.
    - Severity minor. Verdict CHANGE.

28. Line 148: "3 clicks and 1 typed field ... | At least 11 clicks and 28 typed fields. Estimate, not walked | At least 19 clicks and 17 typed fields".
    - Objection. The claim is true in direction, but the 3 numbers do not compare the same result.
    - Evidence. The Paca sum checks out against study 07 lines 128 and 129, which the spec cites as 129 and 130. `research/06-orbit-live.md` line 3 says Orbit does not run on this machine, so its number stays a sum from study 04. CircleAI's 3 clicks give 16 tasks with no date, 1 owner and nobody invited, and the hand-made projects would have real titles.
    - Alternative. Keep the row. Fix the 2 line numbers, and add "tasks have no owner and no date yet" to the CircleAI cell.
    - Severity minor. Verdict KEEP with the fix.

29. Line 149: "0 clicks, 1 typed field (`C`, title, `Ctrl Enter`)" for Orbit.
    - Objection. None. The designer listed this as not checked, and I checked it.
    - Evidence. `research/clones/orbit/apps/web/src/shortcuts/commands.ts` line 32 gives `task.create` the key `C` with the context `global`. Line 128 gives `C` to "New email" on the Mail page only.
    - Alternative. Cite that line and drop the note in `_cross-E2.md` line 122.
    - Severity minor. Verdict KEEP.

30. Line 155: "neither rival has a project preset".
    - Objection. None for the claim. The designer searched Paca by file name only, so it was not proven.
    - Evidence. My search of the Paca clone's Go, TypeScript and SQL files for "project template" finds role templates only, such as `services/api/internal/domain/role/template_test.go`. `paca-live/new-project-dialog-1440.png` shows a name, a prefix and a description. `project-settings-jev.png` is in `research/shots/paca`, not in `paca-live`.
    - Alternative. Add the folder to the file name.
    - Severity minor. Verdict KEEP.

31. Line 159: "a wrong owner is the first complaint about these tools (research 03, section 3)".
    - Objection. I could not find this sentence, and it argues against the spec's own preset owner in item 10.
    - Evidence. A search of `research/03-product-and-features.md` for "wrong owner" and "first complaint" finds nothing.
    - Alternative. Give the line number or cut the clause. Rule 4 alone carries the rejection.
    - Severity minor. Verdict CHANGE.

32. Line 140: "The 3 sample tasks and their filled fields are in section 3."
    - Objection. The number does not agree with the facts file.
    - Evidence. `FACTS-E2.md` line 52 is headed "The 4 sample tasks" and has 4 rows. Rule 18.
    - Alternative. Write 4.
    - Severity minor. Verdict CHANGE.

33. Line 167: "A guest makes nothing.", with `_cross-E2.md` line 95, where any member may make a project.
    - Objection. Letting a member make a project is right, but a member can then make an "invited people only" project that the owner never hears of.
    - Evidence. Hana's job is "prove where our data goes" (`PERSONAS.md`). A project can only be stricter than the workspace, so a member cannot open data up. Linear's roles page names no setting that limits who makes a project (https://linear.app/docs/members-roles).
    - Alternative. Keep "any member". Making a project writes an audit row, and the owner and admins see every project's name, lead and 4 data rules in a list, even when they may not open it.
    - Severity major. Verdict KEEP with the addition.
