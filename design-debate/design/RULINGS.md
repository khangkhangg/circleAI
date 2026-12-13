# Design rulings

Numbered, binding, later entries win. Each has its reason. Product rulings 1 to 24 are in `PROPOSAL.md`.

D1. **The sample day stays Thursday 2026-12-03.** The 3 proposals from the meeting on 2026-12-01 are 2 days old, and they are the stale-proposal case on the boards. Reason: a review canvas should show the hard case, not only the fresh one.

D2. **Speaker names carry across a meeting series as a list of names, not as voices.** Each meeting still needs 1 tap per voice. Naming 4 speakers counts as 4 clicks. The recorder's own voice is named without a tap only when microphone and tab audio arrive as separate channels. Reason: product ruling 8 bans stored voiceprints.

D3. **A project lead may accept a task for another person.** That person is told and can undo it. Only the lead decides a milestone date. A guest decides only a task that lands on the guest. Reason: an absent person must not block a proposal.

D4. **One way to count clicks.** A count starts on the screen where the user already is, and opening another screen counts as a click. Undo is 1 click on the screen that shows the item and 2 clicks from elsewhere, and tables state both. Meeting to tasks is 14 clicks end to end (record 4, review 6, inbox 4). Self-host first run is 2 clicks, because the "Where your data goes" check is its own step. Section C aligns its tables with section A. Reason: sections A and C counted differently.

D6. **Record sits in the sidebar, not in each page header.** Reason: rule 8 keeps one primary button per page header, and critic A agrees.

D7. **The recording bar is 56 px high.** Reason: 44-point buttons must fit on an iPad (rule 10).

D8. **The side panel is 440 px at 1440 and 400 px at 1024, and a click opens it.** The Inbox is the one exception: it opens with the first row selected and the panel showing, because that proposal is the one decision there. Reason: rule 13 and rule 20.

D9. **Section C's quote times win.** Item 1 is at 10:06, and `FACTS-A.md` follows. Item 7 stays at 10:27 from `FACTS.md`.

D10. **`FACTS.md` is corrected for M4.** M4 has 0 of 18 done, 4 in progress, 2 blocked and 12 to do, so its state is "Started". The clinic staff test is on Monday 21 December, so the proposal moves M3 to Tuesday 22 December. The date-change row makes no claim about later milestones, because milestones have no links.

D11. **A guest sees less (critic A, blocker).** A guest sees the project home, tasks that land on the guest, and items from meetings where the guest spoke. A meeting with no guest speaker stays internal until a member shares an item with "Share with guest". Guests never get transcripts or full audio.

D12. **A 1:1 is private end to end (critic A, blocker).** The Record panel asks for the note type before recording. A task from a 1:1 shows its quote only to the 2 people, and others see "From a private 1:1". Section A adds a 1:1 flow.

D13. **Others learn that a recording runs (critic A, blocker).** Members in the meeting get an in-app notice "Maya is recording". The recorder ticks consent, and the panel offers one line to paste into the call chat. There is still no bot.

D14. **Tab audio is offered in Chrome and Edge only (critic A, blocker).** Other browsers get microphone or upload, and the Record panel says so before recording. A call in a desktop app uses microphone or upload.

D15. **D5 is settled.** Items appear at once as "Draft, waiting for names". Any member who spoke can tap "This is me". Nothing is applied until the names are confirmed.

D16. **Mentions and comments live in the Inbox as a second tab.** The shell has no bell. Reason: rule 11 needs a home for them, and rule 8 forbids a second inbox.

D17. **A guest is told by one email with a sign-in link and no password.** It is sent when a member shares a task with the guest.

D18. **Undo has an end.** An automatic change can be undone until a person edits or finishes the task. A declined proposal can be restored from a "Declined" list for 30 days. The deletion timer removes full audio and keeps the 10-second proof clips, unless the admin picks "Delete clips too".

D19. **Scope and milestones have a creation flow.** A new project asks for milestones, and the AI proposes scope lines from the first meeting. Section A adds the flow.

D20. **Three rival claims are corrected.** Orbit's invite link is reusable (3 clicks for 8 people), Paca's revert sits on the open task, and Orbit has a guest role.

D21. **Specs over 550 words are accepted as written.**

D22. **The phone bottom bar has 3 entries: Inbox, Record, My tasks.** "Review" in section C means the Inbox.

D23. **"This is me" confirms that member's own voice.** Their own items are applied at that moment. Reason: an absent recorder must not block every task.

D24. **One table of quote times goes into `FACTS.md`.** Section C's times win where they exist (item 1 at 10:06, item 5 at 10:19, item 6 at 10:31, item 7 at 10:27). The reconciliation step fills the rest, and no decision shares a minute with a task.

D25. **The first scope set of a new project is accepted with 1 button.** This is the only "accept all", because the project is empty and each line stays editable. The Inbox still has none.

D26. **Accepted tasks join their milestone and the project total.** The boards show Thursday 3 December, with 76 tasks and the 3 proposals still open. The Friday figures (78 tasks, 15 of 24 in M3) appear only in the journeys.

D27. **The Record panel asks "Who is in this meeting?".** A series fills it in. Those members get the recording notice from D13.

D28. **A note with 2 voices and the type "Meeting" holds its drafts** until the recorder answers "Only 2 people spoke. Is this a 1:1?". Reason: rule 19.

D29. **A guest who spoke in a meeting sees its 10 items** (7 tasks and 3 decisions).

D30. **D9 is corrected: item 1 is at 10:14.** The files on disk in sections A and C both say 10:14. The table of times in `FACTS.md` is now the one source: item 1 at 10:14, item 5 at 10:19, item 6 at 10:31, item 7 at 10:27, decision 1 at 10:35. `FACTS-C.md` supplies the rest.

D31. **At 1024 the sidebar is full width while no side panel is open.** It becomes the 64 px rail only while a panel is open. Reason: the rail hides "Inbox 3" and the project list (critic B, item 8).

D32. **Status changes in the row.** The row has a status control with a 44-point target, and the rest of the row opens the panel. Reason: 2 clicks, level with Orbit.

D33. **"At risk" is a rule in code.** A project is "At risk" when a task in the current milestone is overdue or blocked, or when a proposal to move a milestone date is open. Otherwise it is "On track". The page shows the reason beside the word. The sample project is at risk for both reasons.

D34. **The timeline is rebuilt.** It has one row per milestone with its tasks under it, 2 zoom steps (weeks and months), and targets of 44 points. Reason: critic B, item 10, and Orbit's timeline is better as specified.

D35. **"My tasks" and "Activity" get specs.** Section B writes `MyTasks.md` and `Activity.md`. Reason: both are linked from the shell, and rule 11 needs the feed.

D36. **A person's own accept or decline keeps "Undo" for the visit.** The word "Undo" is used only for reversing an AI change or one's own accept or decline.

D37. **Every guest view follows D11 and D29 exactly.** The guest project home shows scope, milestones, progress counts, and decisions from meetings the guest spoke in. The proof block gives a guest the quote and clip only for those meetings, with no transcript link.

D38. **A voice memo is private to its author until shared to the project.**

D39. **Each spec splits its backend list in 2:** what the base app stores, and what the CircleAI service stores.

D40. **Every listed board must be drawable.** Columns hide in a stated order when the panel opens, and the spec gives the widths at 1440 and 1024 with the panel open and closed.

D41. **The privacy line has hosted wording and is visible to every role.** Hosted: "Hosted by CircleAI in [REGION]. Models run on CircleAI servers." Self-hosted: "Local models, no data leaves this server."

D42. **iPad portrait (768 wide) uses the rail layout.** Only `Shell.md` needs a 768 state board.

D43. **The Record panel proves that the shared tab has sound.** It shows a sound meter after sharing. With no sound for 5 seconds it says "This tab has no sound. Share again and tick 'Also share tab audio'." Reason: critic C, item 1.

D44. **A scope change is a proposal for the project lead.** In the sample, Maya accepted decision 1 at 10:50 on 1 December, so 3 proposals are still open and scope shows 2 changes.

D45. **A guest sees an item automatically only when the guest spoke it or owns it. This replaces D29 and narrows D11.** At "Confirm names" the recorder can share the other items with 1 tap. In the sample, Maya shared all 10 items with Lukas, so he sees 10. Reason: the team may talk after the guest has left the call.

D46. **The phone has no default note type.** The user picks Meeting, 1:1 or Voice memo with 1 tap. A voice memo with 2 voices holds its drafts and asks for the type, as in D28.

D47. **A 1:1 names its second person in the Record panel ("With").** The owner's "Export all data" leaves out 1:1 transcripts and states how many were left out.

D48. **Notification emails carry no meeting content.** They say that an item waits and give a link. The data map lists email, proof clips and audio still held on a device. Reason: the line "no data leaves this server" must stay true.

D49. **The "Share transcript with guests" switch is removed.** Guests never get transcripts (D11).

D50. **The Inbox has a Mentions tab and a Declined list, and no single-letter shortcuts.** Accept and decline sit in the panel only at 1440.

D51. **The speaker check is 1 tap per voice.** A single transcript line can be moved to another speaker by tapping its name. A speaker with no account is typed as a name, and that person's items become proposals for the lead.

D52. **Sample email addresses may use any `.example` domain.** Lukas is `lukas@meridianclinic.example`.

D53. **First run includes the data check with a 30-second spoken test of the model.**

D54. **Smaller points from critic C are accepted:** the separate Recordings page is cut because the notes list shows recordings, "Resume" is offered for 10 seconds after "Stop and save", guests enter only through "Share", and `MyTasks.md` gets a 390 state board.

D55. **A guest sees "At risk" with only the reason the guest may know**, such as "A date change is proposed".

D56. **"Share with guest" works on a doc too.** A guest sees only docs shared this way.

D57. **The button stays "Undo", with the line "Undo removes this task." under it.** The way back is "Restore".

D58. **The status button is enough on a touch board.** A board row gets no "Move to" button.

D59. **The task table sorts by "Due" and "Owner" in version 1**, by tapping the column header. Reason: Notion and Orbit both have it.

D60. **A per-person record of opened tasks is accepted for the "New" mark.**

D61. **Review is 6 clicks, or 7 when the recorder shares with a guest.** Meeting to tasks is 14 clicks, or 15 with the guest share.

D62. **Hosted sign-up has no password.** A member signs in with an email link, as in `Onboarding.md`. Flow 1 follows.

D63. **Dates on boards read "Fri 18 Dec".** The short form "18 Dec" is for tight table columns only.

D64. **No second email for a waiting proposal in version 1** (D48).

D65. **Accept and decline sit in the panel at 1024 too.**

D66. **The first-run spoken test uses a bundled 30-second sample**, so first run stays at 2 clicks. Flow 2 says 30 seconds.

D67. **The recorder, the project lead, an admin and the owner may delete one recording.**

D68. **Builders treat `_cross-C.md` section 7 as part of `COMPONENTS.md`.** Those 7 additions are approved.

D69. **In a side panel the action footer is pinned to the bottom and the body scrolls.** Reason: on 4 Inbox boards the accept button sat below the first screenful, which breaks rule 20.

D70. **The proof comes first in a panel.** The quote with speaker and time, and "Play 10 seconds", sit at the top of the panel body, above the fields, the comment box and the lines around the quote. The cut above the pinned footer is a 1 px line, not a gradient. Reason: with D69 the quote fell below the cut at 1024, which breaks rule 5, and the design system allows no gradient.

### After the owner's second canvas review, 3 December

D71. **The work model is project, milestone, feature, task, sub-task.** An item under a milestone is a feature or a stand-alone task. A feature holds its breakdown and one doc (PRD, BRD or another template). Progress rolls up at every level. Reason: owner's rules 22 and 24.

D72. **Features and tasks open as a full page. This overturns section B's "a task never opens as a full page".** The side panel stays as the quick look and gains "Open full page". Reason: owner's rule 23.

D73. **CircleAI is presented as a tool to manage product or any kind of work.** Recording and AI feed the work model. The overview board and the rival boards follow. Reason: owner's rule 24.

D74. **The "change accepted" state of the project home is redesigned.** Faults in the first draft, seen by the lead: the acceptance is one thin line under a heading that still says "Needs a decision", the M3 row shows 22 Dec with no trace of 18 Dec, and nothing says who was told or what else moved. Reason: owner's rule 25.

### After the owner's third review, 3 December

D75. **The work list, board and timeline are redrawn close to Orbit's.** Layout, grouping, row content, the display options and the keyboard and drag behaviour follow Orbit. Colours, type, spacing and the side panel stay CircleAI's. Where this conflicts with an earlier ruling on those 3 views (D32, D34, D58, D59), Orbit's pattern wins unless it breaks rule 10 (iPad) or rule 17 (contrast). Reason: owner's rule 27.

D76. **Every flow works with the AI off.** Templates, presets and rule-based suggestions come first, and the AI adds to them. Each screen that shows an AI suggestion also has a board for "AI off". Reason: owner's rule 29, and many privacy-sensitive teams will switch the AI off.

D77. **Each project has its own memory.** It is built from that project's notes, transcripts, tasks, features, docs and decisions, it updates when any of them changes, and it never mixes projects or crosses the privacy lines of D11, D12, D38 and D45. Every answer names its sources. Reason: owner's rules 30 and 32.

D78. **The project assistant researches, debates, suggests and recommends.** It can show the case for and against a decision, as the design debate did. It proposes and never decides, under rule 4. Reason: owner's rule 31.

D79. **Critics and reviewers run one per spec or family, in parallel.** Reason: the owner asked for more subagents to speed up the work.

### After critic D, 3 December

D80. **The AI may propose features, and never creates one alone.** It proposes a grouping of existing tasks and a feature for a new meeting task, each with its reason. A person can also move tasks into a feature by multi-select or drag. Reason: critic D blocker 1, and rule 4 allows proposals.

D81. **A feature page follows D12.** In "From meetings" and "Activity", an item from a 1:1 reads "From a private 1:1" with no title and no quote for anyone outside it. Reason: critic D blocker 2, rule 19.

D82. **A task page can hold a doc too.** It uses the same body editor and templates as a feature. Reason: the owner asked for "PRD/BRD" on each task.

D83. **The accepted receipt is short and safe.** It has at most 3 rows and no arithmetic about a later milestone (D10). Focus lands on the headline, not on "Undo". After "Tell Lukas" and then "Undo", the "Who was told" row stays and offers "Tell Lukas the date is back".

D84. **Proof comes before fields on the task page at 1024** (D70).

D85. **The feature page gives the breakdown at least 480 px at 1440**, so open rows fit. The doc sits beside it.

D86. **The work list is a tree grid** with the W3C key pattern, and its keys must not collide with other shortcuts.

D87. **A filter opens every milestone that holds a match**, the timeline keeps its tasks (D34), and a sub-task with an owner shows in that person's "My tasks".

D88. **The project link reads "Work" for members and "Tasks" for a guest.**

D89. **D33 is widened.** An overdue task makes its feature and its milestone "At risk" in any milestone. A blocked task does so only in the current milestone.

D90. **"Accept all" is allowed for a breakdown proposed into an empty feature**, when the proposed tasks have no owner and no date, the button states the count, and 1 "Undo" removes them all.

D91. **A guest sees no feature names by default.** "Share with guest" works on a milestone and on a feature. On a task the guest owns, the guest sees the description, comments made after sharing, a comment box and the status. This widens D11 and D45.

D92. **The level is named per project: "Feature", "Deliverable" or "Workstream".** It is set when the project is made and in project settings. Doc templates carry their own names, so "PRD" and "BRD" are templates and not fixed labels. One board shows a "Workstream" project.

D93. **Rule 5 wins in a meeting's side panel.** Task rows carry their quote chip, and the body scrolls above the pinned footer (D69).

D94. **The Inbox holds decisions and mentions only.** A line that needs no decision goes to Activity.

D95. **On the board, D75 wins over rule 13.** The board has Orbit-style columns of cards that drag, drawn in the light look. Rows stay the rule for lists and tables. Reason: the owner's words on Orbit's board are later and more specific than the lead's rule 13.

D96. **A level above projects is added: objectives and a portfolio (section F).** The Projects list becomes a portfolio view. It has objectives and key results per quarter and per year, each project linked to the objectives it serves, value and ROI per project, key metrics with target and actual, one timeline across all projects, a way to rank projects, and a view of problems and key improvements. Reason: owner's rule 33.

### After the 4 parallel critics of section D, 3 December

D97. **Every section D screen has an "AI off" state.** A change made by hand, such as a date moved by a person, gets the same receipt without the AI line. Reason: D76, and no section D file mentioned it.

D98. **"Told" means a system mention in the Mentions tab.** This amends D94: a line that says something of yours changed is a mention. The receipt may then say who was told. Reason: D83 against D94.

D99. **Templates carry structure, not only headings.** A feature template has doc headings and a starting breakdown. A task template has description headings and starter sub-tasks. A workspace can save its own. "New feature" and "New task" offer templates, and each feature has a quick "New task" row. Reason: rules 28 and 29, and 12 taps for 1 feature with 3 tasks.

D100. **A task has a start date and a due date, and the start is optional.** The timeline draws bars. `WorkViews.md` (area E1) decides the layout of list, board and timeline, and `Work.md` follows it where they differ. Reason: D75.

D101. **The proof names its speaker for each reader.** Only the speaker reads "You said this". Others read "Priya said this about her own work."

D102. **A sub-task is stored as a sub-issue and is not counted in any total.** The CircleAI service does the counting, because Orbit's own counts would include sub-issues.

D103. **A sub-task row has a 44-point target for its menu at touch widths.**

D104. **A feature shared with a guest shows the doc text only.** It shows no task chips, no quote chips, no comments and no live cursors. Reason: rule 19, D91.

D105. **"Delete feature" says the doc is deleted and asks about the tasks.** The default keeps them as stand-alone tasks.

D106. **The rival rows are corrected.** Orbit has milestones and nested sub-issues, and its matching screen for a feature is a parent task with sub-issues. The claim becomes "no level with its own doc and a progress roll-up".

D107. **Comments have replies and files**, as Orbit's do.

D108. **Missing states are added:** a brand-new feature with no task and no doc, a feature proposed by the AI, and "New feature" in a project with no milestone.

D109. **Every fixed string follows the project's word for the level** (D92).

D110. **On the project home, "Needs a decision" sits above "Milestones" while something waits**, so an open milestone cannot push it below the fold. Feature rows state their widths at 1440 and 1024 (D40).

D111. **Component numbers: E1 keeps C50 to C55, E2 starts at C56, E3 and F take the next free numbers after that.** Reason: E1 and E2 both used C50.

### After critic E1 (work views), 3 December

D112. **A guest gets the list only in version 1**, with no board and no timeline. Reason: a guest board shows feature names and a guest timeline shows counts and start days (D91, rule 19).

D113. **The work views get "AI off" boards** (D76, D97).

D114. **Three rival claims are corrected.** Orbit's list does have a level under a group (D106). The count "4 items against 8" is redone with Orbit's real row at each width. "Not possible by touch" becomes "Orbit has no drag by touch, and dates are edited in the task".

D115. **A board column is a filled tray, as in Orbit**, so an empty column still shows where to drop. Items keep the 1 px edge (D95).

D116. **The due picker takes a range, as Orbit's does.** No start date is filled automatically. When a task moves to "In progress" with no start, a rule-based suggestion offers "Set start to today". A task with no start draws as a diamond. A feature line on the timeline is computed from its tasks and is labelled as computed.

D117. **The work toolbar has at most 5 controls, as Orbit's does**, and it fits 716 px at 1024 on 1 row.

D118. **No custom touch drag in version 1.** Drag works with a mouse, and every drag has a button path (D58). Reason: critic E1, and the status button already moves an item in 2 taps.

D119. **Priority is an optional field, off by default as a row chip. Labels are left out of version 1.** Neither is in quick create.

D120. **Single-letter keys exist only in the 3 work views, with a setting to turn them off.** A key that changes something opens a menu first. The Inbox has none (D50).

D121. **A saved view can be updated, renamed and deleted.**

D122. **The nested timeline and the tree counts are fork work.** Each spec lists them under what the CircleAI client must change in Orbit.

### After the 2 critics of section E2 (create and templates), 3 December

D123. **The 4 data rules of a project can be changed on the "New project" page, before the project exists.** Reason: a client project was open to all members until its maker fixed it afterwards.

D124. **"AI: off" in a project stops the language model.** A recording still becomes a transcript when the speech model runs on this server. When the speech model is remote, "off" stops the transcript too. The line on screen says which case applies.

D125. **"Case or matter" starts "As the workspace" when both models are local, and with the AI off when either is remote.**

D126. **Starter tasks from a preset have no owner and no date** (D90).

D127. **Any member may make a project.** It writes an audit row, and the owner and admins have a list of every project with its lead.

D128. **A guess is offered, never applied.** A preset matched from the project name and the last-used template are suggestions with 1 button.

D129. **A preset's audio deletion value is shown and can be changed before the project is made.** No line may say that deleted audio can be changed later.

D130. **"Blank" shows the 4 data rules too.** `PrivacySettings.md` gains the workspace defaults for "Who can open it" and "Guests".

D131. **The palette shows 1 create row**, not 4.

D132. **Task create has an error state, and the create chain ends with a "Done" button**, because an iPad's on-screen keyboard has no Esc.

D133. **There are 6 presets and the row "Blank".**

D134. **A template cannot carry private content outward.** An item from a 1:1 or a voice memo can be saved only as "Only me". Moving a template to a wider scope runs the save check again and tells its maker. The save dialog flags known member, guest, client and project names by rule, with no model.

D135. **Template roles are stated.** Its maker and the project lead edit a project template, and admins edit workspace templates. A custom meeting-note outline is made by a lead or an admin only, because it instructs the AI.

D136. **A workspace can save its own preset from a project** (D99). A template is edited in the item's own editor. The table of templates is grouped by kind, and the claim "as simple as Notion" is dropped for it.

D137. **The level word comes from the fixed 3, and nobody types one** (D92, D109). Each preset's note outlines fit its work, so Hiring gets a hiring interview outline.

D138. **Section E2's parts start at C56** (D111).

### After designer D's 2 answer rounds, 3 December

D139. **`WorkViews.md` changes on 5 points to agree with `Work.md`:** the full tree-grid keys (D86), which groups a filter opens (D87), the corrected rival claim (D106), the project's word in "Display" and "Filter" (D109), and the quick "New task" row (D99).

D140. **In the list, the quick "New task" row opens on "+" or `C`. On the feature page it is always drawn.** Reason: always-drawn rows push M3 past 768 px at 1024.

D141. **Only the project lead or an admin decides a feature proposal.** Owners of regrouped tasks get a mention.

D142. **A sub-task with another owner shows in that person's "My tasks" under its parent's name, outside the count.**

D143. **A guest sees comments made from the moment the item was shared with the guest.**

D144. **On the project home the current milestone is open by default, and the others are closed.**

D145. **One more "AI off" board shows a project where the AI was switched off later.** Old proofs stay and keep their quotes.

### After critic E3a (project memory), 3 December

D146. **The memory status line is filtered per reader.** "Last change read", counts, waiting numbers and passage counts come only from what that reader may see. Reason: they leaked the end and length of a 1:1 (D12).

D147. **Permissions are checked against the source at question time.** A stored "who may read" on a passage is only a cache. A removed member fails the check at once, even while the queue is behind or a rebuild runs.

D148. **"Up to date" means the server compared source versions.** The line reads "Checked today at 09:00", not "queue empty".

D149. **A guest's palette search returns no transcript lines** (D11).

D150. **The memory page shows a private item's title only to its owner, marked "Only you".** A "Hide my private items" switch is there for showing the page to others.

D151. **A recording that waits for names has a "Name the voices" button on the memory page, and the first line says how many recordings wait.**

D152. **Deleting a recording deletes its passages.** Quotes kept in stored answers, briefs and the update log read "Source deleted". A backup restore does not read the transcript in again.

D153. **With the AI off, search is a word index only, with no embeddings.** "Nothing is sent to a model" stays true.

D154. **The memory table lists every kind that an answer can cite**, including proposals, milestone dates and features.

D155. **The data map gains 2 rows: the memory index, and stored questions and answers.** Embeddings can be inverted (Morris and others, arXiv 2310.06816), so the index is treated as sensitive as the text.

D156. **Verdicts on the 8 questions:** a guest gets no "Ask" in version 1. From the Inbox or My tasks the palette asks about the selected item's project, or offers "In another project". The audit log holds no question text. The link "Ask" stays, and "Find" is cut. "Keep out of memory" is cut from version 1. "Accept task" is not skipped for the asker's own task.

D157. **In the palette, plain Enter never starts a model call by position.** The best search match is first. The ask row is second, and moves first only when the text ends in "?". Create rows keep Ctrl+Enter (D131).

D158. **E3's 4 "Rule checks" are cut.** The project home, the Work filter, E2's fill rules and section F's insights already show them.

### After critic E3b (the assistant), 3 December

D159. **Saving or sharing an answer writes it again for the new readers.** The model gets only the passages those readers may read. A sentence-by-sentence chip check is not enough, because a sentence can carry words from passages the model read but did not cite. The "Audience check" shows what changed.

D160. **The answer store keeps source IDs, not quotes.** Deleting a recording removes the sentence that used it (D152).

D161. **Questions go before the notes pipeline in the language queue.** When the wait is long, the source rows show first and the screen says what is ahead of the question. No time figure is shown that was not measured.

D162. **The model returns passage numbers and the service supplies the quote.** The chip says "Source", never "Checked", because a quote that exists does not prove that the sentence follows from it.

D163. **The answer foot has 4 forms:** up to date (checked at a time), behind, rebuilding, and waiting for names (D148, D151).

D164. **This amends D157: in the palette the best match keeps Enter, create rows keep Ctrl+Enter, and the ask row is last** unless the text ends in "?". The trigger does not depend on spaces, so it works in languages with no spaces.

D165. **When most sentences fail the source check, the answer says "Not enough in this project's memory to answer."** A debate never lets the check pick its winner.

D166. **A debate on a typed decision ends in a proposal row to the decider, with the debate as its reason.** Research and debates have a start row and sample facts in `FACTS-E3.md`.

D167. **"Send to <person>" runs the audience check and writes a new answer for that person.** An answer to be saved is written for "the team", not "you".

D168. **At 1024 the quote shows on the row's second line, and source chips have 44-point targets.**

D169. **"Draft from a template" and "Put in the doc" stay.** Both go through the audience check, and a draft enters a doc only when a person presses "Keep" (rule 4).

D170. **With the AI off, the project link "Ask" is not drawn.** Word-index search lives in the palette and in the Notes list search (D153).

D171. **The audit log holds no question text but shows a count of questions by kind per month** (D156).

### After critics F1 and F2 (portfolio and objectives), 3 December

D172. **A quarter and a year can be closed.** A key result ends as "Achieved" or "Missed". The headline of a past quarter says how many were achieved and how many missed, and the page has a "Close quarter" step. Reason: the owner asked for each quarter and for the year.

D173. **Money follows the account role.** Owners and admins see value, cost and ROI everywhere. A project lead sees them for their own project only. Members and guests never do. "Leads and admins" is replaced in every spec.

D174. **A hidden objective never leaks.** It does not appear in mentions, comments, sums, the no-access page or any count for a reader who may not see it. Where a project serves one, the cell reads "Not shown to you", never "No objective".

D175. **The owner and "Set by" of an objective stay on screen at 1024 and beside the panel**, on a second line if they must.

D176. **A typed key result with no value yet reads "No value yet", not "At risk".** The pace rule starts only after the first value is due and never before day 14 of a period.

D177. **A value is typed by editing the Actual cell in the row.** At most 3 clicks from the objectives page.

D178. **A counted key result shows done against the project's current total.** When the total grows, a line says "Total grew from 22 to 24", and progress is never drawn going backwards.

D179. **"Serves" is the only link between a project and an objective.** "Counts from" is a source line inside the key result.

D180. **A project may serve more than 1 objective in a period.** Counts show distinct projects. This replaces the designer's "1 per period" rule.

D181. **Rank is the place among the projects the reader may open.** A rank change moves one project up or down. A call that sends the whole order is not used, so two admins cannot overwrite each other.

D182. **The page headline does not add values from different sets.** It shows no mixed sum. Amounts sit below the first screenful for everyone but owners and admins, and a "Hide amounts" switch is there for showing the page in a meeting.

D183. **On the timeline, marks never overlap and state is not colour alone.** At the Year step, marks that are closer than their width get a label offset. A timeline with the panel open has its own board.

D184. **The portfolio toolbar has at most 5 controls** (D117), and "Mine" is a switch.

D185. **The headline names the at-risk project as a link**, so it cannot sit below the fold.

D186. **Spec sums use the measured row heights of C70** (56 px and 77 px), or the component is changed to the heights the spec uses.

D187. **No pace rule for projects.** D33 stands, so Lumen stays "On track". Insights adds a plain rule line, for example "8 days left, 4 tasks open", that is not a state.

D188. **The objective presets are listed on the Templates page.** The designer for section E2 updates the count.

D189. **The default boards of the new pages show Hana, with one board as Maya and one as a member.** The sample day is still Thursday 3 December (D1).

D190. **Objectives and money get their own rows in the data map.**

D191. **The rival claim is corrected.** Orbit has Cycles, which are time boxes of tasks and not goals. The claim becomes "neither rival has objectives, key results or value".

### After critic F3 (insights and project home), 3 December

D192. **On the project home, "Objectives and value" is the last section**, after "Since the last meeting". It is drawn only for readers who may see money (D173), and for others it holds just the objective names they may see. Reason: Maya would otherwise scroll past cost and ROI in a client meeting.

D193. **A "Waiting for <name> on N" count counts only items that name can press.** The designer recomputes it with the button rules (3 versus 5).

D194. **The expected value of a typed key result is its target times the share of the period gone, rounded down.** The designer recomputes the states of P2 and P3 with it.

D195. **The Hiring project is for invited members only**, and its notes feed no Insights line for a reader who may not see them. One board shows the page as Maya.

D196. **A counted key result in a period that has not started reads "Not started".**

D197. **"Why it matters" free text is visible to the lead, owners and admins only.**

D198. **Component numbers stay as in D111:** E1 has C50 to C55, E2 has C56, E3 has C60 to C64, F has C70 to C74. The portfolio grid is split so that it fits 716 px at 1024.

D199. **The assistant's "Rule checks" are cut (D158).** Section 7 of `_cross-F.md` is corrected.

D200. **Line references and section numbers in `ProjectHome.md` and `ProjectHome-D.md` are corrected** after the new "Objectives and value" section.

D201. **The "Objectives" tab is not drawn for a team with no objectives.** The period menu governs all insight rules. The row table has grid roles. The button on a behind key result reads "Add a value" only for a typed result.

### After designer E3's answer round, 3 December

D202. **A proposal button reads "Accept <thing>"** ("Accept task", "Accept feature", "Accept change"). "Add" is for a direct add. `Create.md` follows.

D203. **A doc made from an answer keeps its text when a source is deleted.** The affected block shows "A source was deleted" and its author is told. A stored answer drops the sentence (D160).

D204. **Rewriting a saved answer for new readers costs a model run, and that is accepted.** The wait is shown (D161).

D205. **With the AI off, stored answers can be opened and read.** No new question can be asked.

D206. **The doors to the memory page are the project's More menu and the palette's "Go to: Project memory".**

D207. **No second small model is designed for version 1.**

D208. **The brief, the status update and the decision record are doc templates** on the Templates page, so they work with the AI off.

### After designer F's answer round, 3 December

D209. **Hiring's invited members are Maya Okafor, Priya Nair and Hana Kimura.** Daniel Reyes, Tomás Silva and Lukas Brandt are not invited. So Maya still sees 4 projects and the existing sidebars stay right for Maya, Priya and Hana. Boards that draw a sidebar for Daniel or Tomás drop the Hiring row. This corrects the designer's "Maya may open 3".

D210. **"Not shown to you" is accepted.** A person who may not see an objective is told that one exists, and nothing more.

D211. **A counted bar shows the true share, with a line "Total grew from 22 to 24".** The ruling means the bar is never drawn shrinking without that line.

D212. **The "Insights" link shows only when the reader has a row.**

D213. **Project dates are not dragged on the timeline in version 1.** The Portfolio timeline is read only (D118).

D214. **Money key results use "under the expected value" like every typed key result.** "Invoiced in Q4" can be "At risk".

D215. **There is no second public line next to "Why it matters" in version 1.**

D216. **The rail icon for Projects opens the Projects page for every role.**

D217. **Page padding is 24 px, so the usable width is 1132 px at 1440 and 716 px at 1024.** Specs that assume 1180 and 764 are corrected, not the boards.

D218. **The member project link reads "Work" on every member board, including the Shell reference boards.** Guests read "Tasks" (D88).

D219. **The Templates page lists 6 kinds, adding "Objective" with 5 presets (D188), and the 3 doc templates of D208.** `Templates.md` and `FACTS-E2.md` state the new counts, and the Templates board is rebuilt.

D220. **A day count never replaces a date.** The due cell shows the date and the overdue badge together when they fit, and the badge sits after the title when they do not. The design system's rule wins over `WorkViews.md` 3b.

D221. **On the timeline the name column holds the only title.** The track holds the bar, status icon, AI badge, avatar and overdue words. `WorkViews.md` 3c is corrected to say so, and its title-width figure is removed.

D222. **A feature shared with a guest has no "From meetings" section at all**, even for meetings he spoke in. He sees the doc as plain text and the items he may see (D45, D104). `FeaturePage.md` is reworded.

D223. **A link suggestion says "AI suggests a link to requirement N", and its source line reads "Requirement N is in <doc>"**, so it does not imply a link exists.

D224. **The word "Undo" appears only after an accept.** Before it, the line reads "After you accept, Undo removes ...".

D225. **A rival board may show the nearest rival screen when its box says plainly that the rival has no such screen** (rule 21).

D226. **A data rule row on the New project page may take 2 lines for Audio.** `Create.md` is corrected: the label column is 120 px and the menu is 232 px, and the Audio line wraps. Reason: 232 px of menu plus a 310 px line does not fit 544 px.

D227. **The status update template has 5 headings:** Progress, Waiting on you, Next, Decided this week and Proposed change (from `Assistant.md` section 12). `Templates.md` is corrected.

D228. **Every New project board shows Hana in the sidebar footer.** Maya makes tasks, Hana makes projects (`Create.md` section 1).

D229. **Daniel's "My tasks" reads 3** (2 in Meridian, 1 in Lumen) and his Inbox reads 1. `FACTS-F.md` states both.

D230. **In the close-quarter dialog a counted key result is plain text.** Only a typed key result has a field.

D231. **At 1440 the Serves column of the Projects list is 284 px**, so "Deliver on the promised dates and 1 more" fits. The C70 template in `_cross-F.md` is corrected to the grid `44 1fr 284 152 96 96 44 88 56`.

D5. **Superseded by D15.** Earlier text: section A decided that no task exists until the recorder names the speakers. The critics must test this against rule 3 ("AI is in the middle") and say whether tasks should appear at once as drafts that wait for names.

D232. **A screen whose spec gives no words for loading, error or no access uses the shared pattern.** Loading is C22 (6 still skeleton rows under the real header). Error is the C23 banner "<Thing> could not load. Your changes are safe." with "Try again". No access is C24 with the lock icon, "You cannot see this <thing>." and a secondary "Ask for access". An empty list is C24: a title, 1 sentence and the screen's primary button. Reason: COMPONENTS.md already holds these, so builders invent no words.

D233. **A reader who is not in a private 1:1 sees no date or time of it**, only "From a private 1:1". This covers task proof, activity lines and comments (D146).

D234. **On Projects, Objectives and Insights the sidebar row "Projects" is highlighted, with no panel icon.** Copy the Insights default board.

D235. **Tomás has 8 open Meridian tasks** (FACTS-D and FACTS-E1 name them), so his "My tasks" reads 8. Daniel stays at D229. A language model failure on Ask reads "The language model did not answer. Your question is kept." with "Try again", which replaces D232 for that screen.

D236. **A task can link to other tasks: "Blocked by" and "Blocks"** (owner, 2026-12-13: it must show the linked items).
- Task page and task panel: a "Linked tasks" section under "Sub-tasks" with the 2 groups. Each linked row shows the status icon, title, owner and due date, opens that task, and has a remove button with Undo. "Add link" searches the tasks of the project.
- A linked blocker that is due after the task it blocks reads "Due after this task".
- Work list and board rows show a chip "Waits on 1" or "Blocks 2". The chip opens the panel at the links. The timeline draws a line between linked bars, in the danger colour when the blocker is later.
- A link never changes a status or a count. "Blocked" stays the typed status with its reason, for blockers outside the project. When the blocker is done, the chip goes.
- A link that would make a loop is refused: "This would make a loop."
- A linked task the reader may not see reads "A task you cannot see", with no title or owner. Guests see no links.
- The AI may propose a link with its quote and never adds one alone.

D237. **Decisions have their own pages** (owner, 2026-12-13: what was decided, why, by whom, when, and what was done about it).
- Per project: a "Decisions" link in the project links, after "Notes" ("Home", "Work", "Notes", "Decisions", "Activity"). Guests keep "Home", "Tasks".
- One row per decision, newest first, grouped by date: the decision, who said or made it, date and time, the meeting, and "Why" as the quote with a play button, or the typed reason when a person added it by hand.
- Under each row, "What followed": the tasks and date or scope changes it caused, each with owner, state, and who finished it and when. A row with nothing under it reads "Nothing followed yet" with "Add task".
- A decision's state is "Done", "In progress 2 of 3" or "Not started". No decision is ever edited away: a later one reads "Replaces" and the old one "Replaced by".
- Across projects: the same list at the workspace level as a "Decisions" page beside "Projects", "Objectives" and "Insights", with filters for project, person and state. The reader sees only what they may open. A decision from a private 1:1 shows only to its 2 people.
- With the AI off, decisions are added by hand with "Add decision".
- Sample decisions are the ones already in the facts files. Follow-through links between a decision and tasks are sample data, recorded in FACTS-B.md.

D238. **Each project has a "Context" page** (owner, 2026-12-13: memory, guardrails, rules, policies and project context in one place that people and the AI read and update, and decisions refer back to).
- Project link "Context" after "Decisions". Guests do not get it.
- One page with 6 sections: "Brief", "Rules" (how the team works), "Guardrails" (what the AI must never do), "Policies" (the client's and company's obligations), "Glossary", "Memory" (link to the existing Memory page). The existing 4 data rules show at the top, read from the project.
- Each entry is 1 line or short block with who changed it, when, and "Used by 3 decisions". People with edit right change it directly, with version history.
- The AI never edits alone. It proposes a change with the reason and its source quote, and the lead accepts, edits or declines it. Waiting proposals show at the top.
- The AI and the assistant read these sections before every answer, proposal and applied change, and name the entry they used.
- Each decision, proposal and AI change shows "Based on" with links to the entries. A decision or task that breaks a rule or guardrail shows "Conflicts with: <entry>" with "Open rule" and "Keep anyway" plus a reason. The AI never applies a change that breaks a guardrail.
- With the AI off the page works the same without proposals.

D239. **"Connect AI" lets a person use their own model through MCP** (owner, 2026-12-13).
- A page under Settings. Each person makes their own connection; it sees exactly what that person sees, never a private 1:1 the person is not in.
- "New connection": name, access "Read only" (default) or "Read and propose", which projects. It then shows the server address and a key once, with copy buttons and setup lines for common clients.
- No connection can apply, delete, or change people, money or settings. A proposal from it waits for a person, marked "Via <connection>".
- Each connection lists last used, what it read and proposed, and "Revoke".
- Each project has a data rule "Outside AI: not allowed / allowed", default not allowed, because a cloud model takes project text off the server. A project that does not allow it is invisible to connections unless the client is declared as running on the user's own machines. The page says this in one line.
- An admin can turn connections off for the workspace and revoke any.

D240. **The privacy line tells the truth about outside AI.** When a project allows Outside AI, it reads "Local models. Outside AI on for 1 project" (the count of projects the reader can open). The Connect boards show this; boards of the sample with no project allowing it keep the old line.

D241. **The Context page shows "Outside AI" as a 5th data rule** (D239), "Not allowed" by default.

D242. **A sidebar or rail never runs past the board.** The project list scrolls inside it, and the privacy line, Settings and the person stay pinned at the bottom. A tall board may keep the sidebar at the board height.

D243. **Connections never read a private 1:1, even one their owner is in, and never read a project with AI off.** The project lead changes the "Outside AI" rule, like the other data rules.

D244. **Each project has a "Roadmap" page** (owner, 2026-12-13: track each project on its own timeline and see linked tasks and what blocks what).
- Project link "Roadmap" after "Work". Guests do not get it.
- Rows: milestones, then their features, then tasks on open. Bars from start to due, a today line, the milestone date and any proposed date, and the launch date.
- Task links (D236) draw as lines. A blocker due later than the task it blocks draws in the danger colour. "Waiting on people outside" (typed Blocked) shows its reason on the bar.
- A "Blocking" panel beside or under the chart lists each chain in order: what is stuck, what it waits on, its owner, its due date, and how many days it pushes. Choosing a row highlights the chain on the chart. A filter shows only linked and blocked items.
- Zoom "Weeks", "Months", "Quarter". "Export as image" is not part of this.
- On 1024 the chart scrolls sideways inside its own box and the names column stays. With the AI off the page is the same.
- Projects with no links say "Nothing is blocking anything here."
- The "Timeline" view under Work stays for editing dates. Roadmap is for reading progress and blockers.

D245. **Questions can be organised, taken to a meeting and settled** (owner, 2026-12-13).
- Every question has tags, one category ("Scope", "Design", "Technical", "Client", "Legal", or a new one), linked tasks and a state: "Open", "Answered", "Needs confirming", "Decided". The AI suggests category, tags and tasks, and a person confirms.
- The Ask list groups by category, task, state or person, filters by tag, and lets the reader select questions. "Make a meeting" creates a meeting with them as the agenda, with the invitees taken from the tagged people.
- In the meeting note, each question is one agenda item with its current answer and linked tasks. A person marks it "Confirmed", "Changed" or "Still open". "Confirmed" or "Changed" records a decision (D237) with who decided and the quote, linked to the question and its tasks.
- On an answer, a person can tag people as "Subject expert" (asked to check it) or "Decision maker" (the one who settles it). A tagged person gets an Inbox item. Only the decision maker or the project lead can set "Decided".
- A guest tagged by a person sees that question and its answer only, never its private sources.
- With the AI off, questions, tags, people and meetings work the same, and answers are typed.

D246. **Scope on the project home is one list** (owner asked for a better section, 2026-12-13).
- Two groups, "In scope" and "Out of scope". Each item appears once. A change is marked on its own line: what changed, the date and a quote chip with speaker and time.
- An item moved out says where it went ("Moved to phase 2").
- Each in-scope item shows progress from the features that name it (FACTS-D section 4): bar, "9 of 13", and "At risk" when a feature in it is. A feature can name one scope line. Out-of-scope items show no progress.
- No empty columns. A short heading states the counts and the last change.
- No "Remove": a refused item stays as out of scope. "Rename" stays. "Move" between groups needs a one-line note and records a decision (D237). Members and guests read only; the AI only proposes.
- A comparison board shows the two-column option with the same data.

D247. **The one-list Scope section (D246) is chosen** (owner, 2026-12-13). Every project home board that draws Scope uses it. Scope-two-columns stays as the rejected comparison.

D248. **"Objectives and value" on the project home is a short summary** (owner approved, 2026-12-13). Header "Objectives and value" with "Details". Rows: "Serves" = the one objective most at risk with its state and "1 of 2 key results on track", then "+2 more"; "Value" = value, cost, "Return 60% (planned)", rank, on one line; "Why" = one sentence. "At risk" shows only when true. No input boxes on the home page. "Details" opens a side panel with all objectives (quarter, key results), the 2 key results this project feeds with bars, why it matters, value, cost, return, rank, who set them and when; owner, admin and project lead edit there, with "Change" for objectives. "Return" replaces "ROI" here. Members see only "Serves" (no value, cost, why, rank) and their panel has no money. Guests see no section.

D249. **Board view follows specs\critique\Board.md items 2 to 10** (cards about 90px, one overdue chip in the date place, all 4 columns hinted at 1024, lighter chips and toolbar, drag state board "Work-board-drag-1440"). Item 1 (retiring the old Tasks-board boards) waits for the owner. No coloured status icons or project dots (D119).

D250. **Timeline and Roadmap follow specs\critique\Timeline.md items 1 to 14**, one anatomy on all of them: same header, today line, bar heights, grid and label rules. Links join visible task rows only, never cross a label or another link where a route exists, and pass under bars. A closed feature with links shows a "Blocks 2" or "Waits on 1" chip instead of a line. Diamonds mean dates only. 32px rows on desktop, 44px at 1024 (RULES touch targets).

D251. **iPad fixes follow specs\critique\iPad.md** items 1 to 5, 7 and 10 to 14 (portrait: the side panel is full width below 900px, and Home, Work and Task get 768 boards; 44px row targets; older 1024 boards redrawn with the Work-* parts; quieter outlines; 24px indent per level). Item 6: Slipping shows 3 rows and "2 more" at 1024, and the Scope list stays as the owner chose (D247). Retiring boards waits for the owner. The phone side sheet uses 44px controls.

D252. **A board card has no icon-only first line** (lead, replaces Board.md item 2 line 1). Line 1 is status button, title (2 lines at most) and avatar. The "AI" chip goes in the meta line. A simple card is about 64px. The drag board puts the drop slot in "Done" (WorkViews.md) and may show Blocked empty.

D253. **The default Roadmap shows its link lines** (the owner asked to see linked tasks and what blocks what). On Roadmap-default (1440 and 1024) a feature that holds a link is open and lists only its linked tasks, with the lines drawn. Other features stay closed. Closed features keep the chips.

D254. **Quieter outlines, still readable.** Text fields, selects, checkboxes and switches keep the strong edge (#85857F, 3 to 1). Buttons that have a text label, filters and view switches may use #E4E4DF. A borderless value on the task page shows the strong edge when focused. Setup boards keep the [SPEECH MODEL] style placeholders: no made-up model names or commands.

D255. **A Blocked card shows what it waits for**, one line under the title, cut with an ellipsis. All board views.

D256. **Chips inside a row are labels, not separate touch targets.** "Waits on", "Blocks" and similar chips open with the row, so they need no 44px box of their own. A 1024 or 768 list row is one line (name and chips side by side, about 48 to 56px), wrapping only when the name needs it. Setup and Context boards: 10px corners, no 10px text.
