# Cross-screen patterns for section B

Round 2, 2026-12-03. Section B covers `DESIGN-SYSTEM.md`, `COMPONENTS.md`, `Shell.md`, `ProjectHome.md`, `Tasks.md`, `NotesList.md`, `MyTasks.md` and `Activity.md`. New facts are in `FACTS-B.md`. Rulings D6 to D42 are applied.

## 1. Patterns every B screen shares

1. One frame. The sidebar is 260 px and open at 1440, 1280 and 1024. Below 1440 it becomes the 64 px rail while a side panel is open (D31). At 768 the rail is the resting state (D42). The page header is 56 px and holds the project links "Home", "Tasks", "Notes" and "Activity" on the left and the screen's 1 primary button on the right.
2. Row, then panel. Every list is made of C7 rows. A click opens C19 on the right, 440 px at 1440 and 400 px at 1024, and the row stays marked and in view (rule 13, D8). No B screen opens a record as a full page, except "Open note" and "Open doc".
3. Status in the row. A task row has a 44 px status button, so a status change is 2 clicks from any list (D32).
4. Chips with counts, plus 1 second control. A list is narrowed by 1 line of C10b chips. A second question has 1 extra control, which is the "Mine" switch on Tasks and the "People" menu on Notes. No B screen has a filter builder or a saved view. Column sorting is left out and is the first thing to test with users.
5. Proof in 2 sizes. A row shows the quote chip. The panel shows C15 with the full quote, the note link, "Play 10 seconds" and "Undo" where it applies (rules 4 and 5).
6. One rule for Undo (D18, D36). "Undo" reverses an AI change, or the reader's own accept or decline. It stays on the item until a person edits or finishes the task. A person's accept or decline keeps "Undo" on the page until they leave it, and after that in the item's proof block. The way back from an Undo is "Restore". No confirm dialog appears where Undo exists.
7. State has 3 signals. A state is an icon, a word and a colour, in that order of importance (rule 17).
8. Counts are arithmetic. Any number on a B screen is a count of records, and "At risk" is a rule in code (D33). No model writes a number or a status sentence.
9. Drafts are not tasks. Items that wait for names show on the note row, in the note panel and in the Inbox. They are in no task table and in no count until names are confirmed (D15).
10. Every panel can be discussed. The panel of a task, a milestone, a decision, a scope line and a proposal ends with the same comment box (rule 11).
11. Four widths per list. Each spec gives its column template at 1132, 716, 692 and 512 px of usable width and says which column hides first (D40).

## 2. State boards every B screen has

| Board | Screens |
| --- | --- |
| Default at 1440 and at 1024 | All |
| Panel open at 1440 and at 1024 | All with a panel |
| Empty, loading, error | All |
| Guest | Shell, Project home, Tasks, My tasks |
| Phone 390 | Shell, My tasks (D22) |
| 1280 and 768 | Shell only (D42) |
| Drafts that wait for names (D15) | Notes list, Tasks |
| "From a private 1:1" (D12) | Tasks, Activity |
| Recording notice for other members (D13) | Shell |
| No milestones yet, scope proposed (D19, D25) | Project home |

## 3. Primary button per screen

| Screen | Primary button | When none |
| --- | --- | --- |
| Shell | None of its own | Always |
| Project home | "Accept change" on the waiting proposal, "Accept task" for a guest, "Add milestone" on a new project | No proposal waits for the reader |
| Tasks, My tasks | "New task" | Guest |
| Notes list | "New note" | |
| Activity | None | Always |

## 4. What each role sees

Who may do what is in `_cross-A.md` section 4, and section B keeps no second table. What a guest sees follows 1 rule on every B screen (D11, D29, D37).

A guest sees an item when it lands on him, when he spoke in the meeting it came from, or when a member shared it with him. He sees nothing else.

| Screen | Guest view |
| --- | --- |
| Shell | 1 project with "Home" and "Tasks", Inbox, My tasks, the privacy line. No Record, no Settings |
| Project home | Counts, launch date, milestones, "Waiting on you", scope, decisions from his meetings |
| Tasks, My tasks | Tasks that land on him and tasks from his meetings |
| Notes list, Activity | None. No guest screen links to a note page |
| Proof | Quote, speaker, time and the 10-second clip, for his meetings and shared items. The note name is plain text |

## 5. Click counts (D4)

Counts are plans from the specs, because no CircleAI screen exists. A count starts on the screen where the person already is. Rival counts come from studies 04 and 05, which did not run the apps. Flows that section A owns are in `FACTS-A.md` section 10.

| Flow | CircleAI at 1440 | CircleAI at 1024 | Orbit | Paca |
| --- | --- | --- | --- | --- |
| See project progress, milestones and scope | 1 click on the project | 1 click. 2 while a panel is open, because the project list is behind the rail | No such page. About 4 clicks to milestones in project settings | No such page |
| Open a task and see where it came from | 1 | 1 | 1, and the source is 1 link field | 1, no source |
| Create a task by hand for a person | 3 | 3 | 4, or 1 with keys | 3 |
| Change status from a list | 2 | 2 | 2 | 1 drag, or 2 |
| Undo an AI task from My tasks | 1 | 1 | No such flow | 1 on the open task, for any change |
| Find what was said about a date | `Ctrl K`, type "18 Dec", `Enter` | Tap Search, type, tap the line: 2 taps | Not possible | Not possible |

## 6. Where the rivals are as good or better

| Point | Rival | Evidence |
| --- | --- | --- |
| Timeline that drags, with 3 zoom steps and start dates | Orbit | `web-roadmap.webp` |
| Palette with many commands and keys you can rebind | Orbit | `web-palette.webp`, study 04 section 1 |
| Typed rows that sort and filter, with 8 views and saved views | Orbit docs database | Study 04 line 221 |
| Single-key shortcuts for status, owner and due date | Orbit | Study 04 section 1 |
| Diff and revert of any change by any person | Paca | `activity-diff-dialog.png`, D20 |
| "Waiting tasks" list of stale work | Paca | Study 05 section 6 |
| A task added in 1 click under a board list | Paca | Study 05 section 4 |

Where CircleAI's claim holds: a project page, proof on a task, the "Result" column, the privacy line, search over what was said, and 44 px targets on touch. These exist in neither rival (studies 04 and 05, section 7).

Three round 1 claims are withdrawn: "7 fixed entries against Paca's 13", "Orbit has no visible type" and the silence about Paca's revert.

## 7. Research outside the 2 study files

I opened no web page myself. The critic checked 4 pages on 2026-12-03, and the specs now cite them.

| Claim | Source | Result |
| --- | --- | --- |
| A row that opens a side panel is Notion's default | https://www.notion.com/help/views-filters-and-sorts | Supports the panel |
| Tabs belong to panels on the same page | https://www.w3.org/WAI/ARIA/apg/patterns/tabs/ | Changed C10 into C10 and C10a |
| A lightness difference of 3 to 1 counts as a second signal | https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html | Chips now also carry a check icon |
| Linear's project health is set by a person | https://linear.app/docs/initiative-and-project-updates | CircleAI computes it instead (D33) |
| `any-pointer` tests every pointer of a device | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/any-pointer | Changed the touch rule |

## 8. Questions for the lead

1. A guest's "At risk" badge. D33 puts the reason beside the word, and D37 hides overdue work from a guest. `ProjectHome.md` shows Lukas the counts with no badge sentence. Should he get the badge with only the reason he may know, "A date change is proposed"?
2. Docs for guests. D11 names no docs, so a guest now sees none, also not "Scope and changes". Should a member be able to share 1 doc with "Share with guest"?
3. "Undo" on an AI task. The critic asked for "Remove task" in its place. Section B kept "Undo", because D36 names that word for reversing an AI change and sections A and C use it, and added the line "Undo removes this task." Is that enough?
4. Column sorting. It is left out, and Notion and Orbit have it. Should version 1 sort by "Due" and "Owner" at least?
5. "New" on a task. It needs a record of which tasks each reader has opened, kept in the CircleAI service. Is that record acceptable under rule 2, given that it is per person?

## 9. Not verified

- No CircleAI screen exists, so sizes, fits and click counts are plans. The fit of the project home in 768 px at 1024 is a sum of row heights (620 px, or 676 px with the recording bar), and Safari's own bars were not measured.
- I looked at 14 rival screenshots: Orbit `web-home`, `web-list`, `web-board`, `web-roadmap`, `web-detail`, `web-docs-page`, `web-palette`, `ipad-07-activity`, and Paca `home-dashboard-project-list`, `board-sprint-sidebar-shell`, `task-table-backlog`, `timeline-roadmap`, `task-detail`, `activity-diff-dialog`. All are dark theme. I did not open `docs-page-with-ai-chat.png`.
- Whether Orbit can show a task in a side panel without a fork of `TaskDetail.tsx` is unknown. C19 is likely new code.
- Whether Orbit's timeline can take milestone headers and have drag switched off without a fork is unknown.
- Inter with Vietnamese text and with text 40 percent longer was not rendered.
- The on-screen keyboard's height on an iPad was not measured.
- Touch drag on the board was not tested, so touch uses the status button.
