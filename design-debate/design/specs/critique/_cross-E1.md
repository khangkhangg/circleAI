# Critique of _cross-E1.md and FACTS-E1.md, and verdicts on the 6 questions

Critic for section E1, 2026-12-03. Item numbers continue from `critique/WorkViews.md`.

## The designer's 6 questions

**Question 1. The 1 px edge on board items.** Verdict KEEP, and the question is closed. D95 rules "Orbit-style columns of cards that drag, drawn in the light look". The edge is also Orbit's own: `rounded-md border bg-card` (`TaskBoard.tsx:160`). The open point is the column, which Orbit draws as a tray (`bg-muted/40`, `TaskBoard.tsx:499`) and C52 draws as nothing. See items 14 and 15. The shadow stays off at rest, because `DESIGN-SYSTEM.md` line 187 keeps `--shadow-float` for layers that float. A lifted card floats, so its shadow is allowed.

**Question 2. The default list grouped by milestone, with features nested.** Verdict KEEP. Rules 12 and 24 ask for progress at each level in the first screenful, and D86 calls the work list a tree grid. It is also closer to Orbit than the designer says. `web-list.webp` is Orbit's "All projects" page, where grouping by milestone is not offered, because a milestone belongs to 1 project (`viewState.ts:121`). On a project page Orbit offers it (`DisplayPopover.tsx:199`), and its default for sub-issues is "nested" (`viewState.ts:54`). So the default is Orbit's list with 1 setting changed. Priya, who wants status first, gets it in 1 click on the board.

**Question 3. Single-letter keys in the Inbox too.** Verdict no. D50 is binding and I was not asked to reopen it. The cases also differ. In the work views a single key moves the mark or opens a menu. In the Inbox the row's actions are accept and decline of an AI proposal, and rule 4 wants that to be a choice. The app can still have 1 rule: single keys work only in the 3 work views, and never accept, decline or delete. One key breaks that rule today: `I` assigns the task to me with no menu. Keep it only with the "Undo" toast. The larger gap is item 28: the page that turns keys off is in no spec.

**Question 4. Priority and labels.** Verdict CHANGE for priority, KEEP for labels. Both stay out of quick create, because rule 28 wants a ticket that is easy to fill and `Create.md` line 69 leaves them out. Priority should exist as an optional field in the panel and as a property chip that is off by default. The reason is cost and data. Orbit stores priority and labels, and its mobile data layer and MCP server write them (`apps/mobile/src/data/tasks.ts:118`, `apps/server/src/mcp.rs:670`). An import or an API client will set them, and CircleAI would then hold values that no screen shows. Priority is 1 field with 5 fixed values, and it gives back the key `P` and the ordering "Priority". Labels need a list to manage, colours and a settings screen, and "Feature", "Milestone" and "Source" already group the work. The spec must say what happens to labels set through the API. I did not read the MCP code for priority, only for `label_ids`.

**Question 5. "Start" at create time.** Verdict yes, in Orbit's form, and not as a new field. Orbit has no "Start" field. Its "Due date" takes 1 day or a range (`web-detail.webp`: "Oct 25, 2026 – Nov 1, 2026"), and the new-task dialog already carries the range (`NewTaskDialog.tsx:95`, `:173`, `dueStartAt`). So the "Due" picker in the panel and in the full create form takes a range, and quick create stays at 1 day. That adds 0 fields. The auto-fill rule may stay, but it fills "Start" only when it is empty (items 20 to 22). Without a planned start, 23 of 35 open tasks are diamonds and the timeline is not Orbit's roadmap. I found no code in Orbit that fills the start by itself. I searched the server for `due_start_at` and saw only fields that a client sends.

**Question 6. A read-only timeline for a guest.** Verdict no in version 1. `Tasks.md` line 81 gives Lukas about 7 rows and "no Timeline". His question, "show me scope and progress", is answered by the guest project home, which shows scope, milestones and counts (D37). A timeline for him has 3 leaks under rule 19 and D91. A feature line spans tasks he may not see. "4 of 6" counts them. An auto-filled start shows the client the day the team really began. Linear, the model for Orbit, gives a guest no workspace views (https://linear.app/docs/members-roles, fetched today). That page does not name timelines. If the owner wants it later, draw milestones as diamonds and only the tasks the guest owns.

## Further items on `_cross-E1.md`

33. Section 2, "List row within a group, ordering Manual": the path with no drag is "`Alt` with arrow up or down ... as Orbit moves projects (study 04 section 1)". I found no such command in `shortcuts/commands.ts`, which is "the single source of truth for shortcuts" (line 150). The claim rests on the study file. Add "Move up" and "Move down" to the row menu, which also works on an iPad. Severity minor. Verdict CHANGE.

34. Section 2: "On touch a drag starts after a press of 300 ms". Orbit opens its context menu from a touch on a row (`TaskContextMenu.tsx:130`, `onTouchStart`). A long press would then mean 2 things. See item 11: cut the touch drag in version 1. Severity major. Verdict CUT.

35. Section 4: "D50 ... True for the Inbox. The 3 work views have Orbit's keys". A spec cannot narrow a ruling. Ask the lead for a ruling that states the scope, and cite D86, which already says the keys "must not collide with other shortcuts". `Mod+S` and `Mod+B` are the browser's "Save" and the editor's "Bold" (D82 puts an editor in the task page). Say that they act only while the list has focus. Severity minor. Verdict CHANGE.

36. Section 3, C50: at 1024 the popover is "a C40 sheet". The 6 property chips are `--control-h` high, which is 44 px at 1024, and that meets rule 10. No objection. Verdict KEEP.

37. Section 5 counts "Add a task in a feature: Orbit 2 ... not checked for a parent row". Orbit adds a sub-issue with `Mod+Shift+O` (`commands.ts:76`) or from the task page ("Add sub-issue", `web-detail.webp`). So Orbit's count from the list is 1 key and the typed title. Severity minor. Verdict CHANGE.

## `FACTS-E1.md`

38. Section 4: "Booking form and confirmation" runs from Mon 16 Nov to Mon 30 Nov with "3 of 4". Its open task is overdue, so the line ends before today. This is the sample that shows item 23. No number is wrong. Verdict KEEP the facts.

39. Section 2: the timeline has "Ordering: Due date, ascending". Orbit's timeline has no ordering (item 10). Severity minor. Verdict CHANGE.

40. Section 3 gives each stand-alone item the milestone name as line 2. For a guest that is fine, and for a guest the feature name must be absent (D91). The facts name no guest board, which agrees with item 1. Verdict KEEP.

I checked every weekday against 2026 and 2027, the 6 bar lengths, the C53 sample pixels and the 12 track sizes. All agree.

## What the designer got right

- Section 1 rule 3, "a view never widens what a reader may see", is the right guard for saved views under rule 19.
- Section 2 gives every drag a path with no drag and names WCAG 2.5.7 correctly.
- Section 7 lists what was not verified, and each gap I tested was listed there.
- The selection bar has no delete, which keeps a bulk mistake to 1 "Undo".
- The AI never drags, reorders or regroups, which fits rule 4.
