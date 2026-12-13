# Response to the critique of `Create.md`

Section E2 designer (second designer, round 2), 2026-12-03. 33 items: 29 accepted, 0 rejected, 0 countered, 4 kept with the critic's fix. Rulings D123 to D133 settle items 1, 2, 3, 4, 6, 7, 8, 10, 15, 16, 19, 20, 23, 26 and 33. The spec was rewritten, so section numbers are those of the round 2 file.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | The 4 data rules can only be read on the "New project" page | ACCEPT (D123) | Section 3, Part A, row 6: each rule is a C7 row with a C4 menu that lists only the values the workspace allows. Board `create-project-rules-menu-1440` |
| 2 | "Every line can be changed after" is false for deleted audio | ACCEPT (D129) | The preset keeps its audio value, shown and changeable before the project is made. The row reads "Recordings here are deleted for good after 7 days." The foot line reads "Audio that was deleted does not come back." "Case or matter" now keeps audio as the workspace, because its own task sets the deletion date |
| 3 | The workspace has no setting for "Who can open it" and "Guests" | ACCEPT (D130) | Section 7 names "Privacy and data" as the page. `_cross-E2.md` section 5 lists the 2 new rows for `PrivacySettings.md`. I did not edit that file |
| 4 | "AI: off" does not say if a recording still becomes text | ACCEPT (D124) | Section 3 has the 4 forms of the AI row's second line. Off with a local speech model: "Recordings still become text on this server. No summary and no proposed tasks." Off with a remote one: "Recordings are kept as audio only." |
| 5 | No words for a workspace with remote models | ACCEPT | The row uses the warning of `PrivacySettings.md`: "Audio and transcripts leave this server." in `--warn` with an icon. Board `create-project-remote-1440` |
| 6 | "Case or matter" turns the AI off with no reason | ACCEPT (D125) | It starts "As the workspace" when both models are local and "Off" when either is remote. Boards `create-project-case-1440`, `create-project-ai-off-1440` (Hana's own choice) and `create-project-remote-1440` |
| 7 | "Blank" hides its 4 data rules | ACCEPT (D130) | "Blank" shows the 4 rows with the workspace's values, then "No milestones or tasks are added." |
| 8 | A word match marks a preset by itself | ACCEPT (D128) | The name shows a C56 line, "The name has 'security review'." with "Use Audit or compliance review". The default row is "Blank". The count is 3 clicks. The line is a `role="status"` region and is not drawn again after Hana marks a row |
| 9 | The checkbox has no header to sit on in 5 presets | ACCEPT | It is its own 44 px row above the work rows: "Add the 16 starter tasks" |
| 10 | Hana owns 16 tasks she will not do | ACCEPT (D126) | Starter tasks and workstreams have no owner and no date. The home shows "16 tasks have no owner." with "Invite people", then "Assign". A workstream that gets an owner offers its tasks |
| 11 | No control for the start date | ACCEPT | Field "Starts" with today as its value. Board `create-project-start-date-1440` with Mon 11 Jan 2027 |
| 12 | "Undo" ends at the first edit | ACCEPT | "Undo" stays 10 minutes, removes what nobody changed and says "1 task you changed stays." The project and its data rules stay. Board `create-project-undo-1440` |
| 13 | "Thu 14 Jan 2027" does not fit 96 px, and the audio row wraps | ACCEPT | The date column is 128 px at 1024. A data rule row is 64 px high there. Section 5 states the sums again: 600 px at 1024 by 768 |
| 14 | The first-run link opens "New project" for a project that exists | ACCEPT | Title "Set up this project", name as plain text, button "Add to project". Board `create-project-existing-1440`. The preset changes none of the existing data rules |
| 15 | "7 preset rows" | ACCEPT (D133) | "6 presets and the row 'Blank'" in every file |
| 16 | 4 create rows on every search | ACCEPT (D131) | 1 create row for a task, last in the results, first only when nothing is found. The other 3 stay as "Do" commands |
| 17 | The project in the create row is a guess on the Inbox, and the toast has no "Undo" | ACCEPT | The row uses the open project or the project of the marked Inbox item. The project name is a C4 menu. With no project in view the row reads "Pick a project". The toast has "Undo" and "Open" |
| 18 | "The current milestone" is 1 of 2 answers | ACCEPT | A task with no feature has no milestone. A suggestion line offers "Add to M3". Board `create-task-milestone-suggested-1440` |
| 19 | The last template cannot fill the body and also leave it empty | ACCEPT (D128) | A template never fills by itself. The one used last is the first entry of the "Template" menu. The next row after `Enter` picks none |
| 20 | An iPad has no `Esc` | ACCEPT (D132) | "Done" button at the end of the row, 44 px on touch, and a tap outside closes an empty row. Board `create-task-row-ipad-1024` |
| 21 | No word on when an AI suggestion shows | ACCEPT | Rule suggestions show while typing. AI suggestions show on the saved task. The match line's button is "Delete this one and open that task". Board `create-task-suggest-loading-1440` |
| 22 | 6 help lines tell the reader what they just did | ACCEPT | A help line shows only for a value from words or a template. Section 5 gives the heights: an open row is 152 px at most, and the panel grows by 40 px at most |
| 23 | Date words are a guess | ACCEPT (D128) | The rule fills only after "by", "before", "until" or "due". Other date words give the line "The title has 'Monday'." Board `create-task-date-suggested-1440` |
| 24 | Fixed strings say "feature" in a "Workstream" project | ACCEPT (D109) | Section 3 states the 3 strings. Board `create-task-workstream-1440` in the audit project |
| 25 | C50 belongs to section E1 | ACCEPT (D138) | The suggestion line is C56 in all 4 files |
| 26 | A task that fails to save has no state | ACCEPT (D132) | The row or the palette stays open with the text and C23. Board `create-task-error-1440` |
| 27 | The Paca number is wrong and the row hides a tie | ACCEPT | The row reads 2 clicks with the name offered, 2 clicks for Orbit, 4 for Paca |
| 28 | The 3 numbers do not compare the same result | KEEP with the fix | Line numbers are 128 and 129. The CircleAI cell says "The tasks have no owner and no date yet" |
| 29 | Orbit's `C` was not checked | KEEP with the fix | Section 9 cites `commands.ts`, line 32. The note left `_cross-E2.md` section 7. `C` here works in the 3 work views only (D120), so Orbit is better on this point |
| 30 | Paca was searched by file name only | KEEP with the fix | Section 9 says the file contents were searched. The image path is `research/shots/paca/project-settings-jev.png` |
| 31 | "A wrong owner is the first complaint" has no source | ACCEPT | The clause is cut. Rule 4 carries the rejection |
| 32 | "3 sample tasks" against 4 rows | ACCEPT | `FACTS-E2.md` section 3 now has 6 rows, and section 8 says 6 |
| 33 | A member can make a project the owner never hears of | KEEP with the addition (D127) | Making a project writes an audit row. The owner and admins have a list of every project with its lead and data rules. Question 1 in `_cross-E2.md` asks which page holds it |
