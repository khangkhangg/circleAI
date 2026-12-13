# Shell

Round 2. Parts are from `design/COMPONENTS.md`. Facts are from `FACTS.md` and `FACTS-B.md`. Roles follow `_cross-A.md` section 4.

1. **Who.** All 4 personas open it, on every visit, on a laptop or an iPad. The one decision is "where do I go now". For Maya on Thu 3 Dec the answer is "Inbox 3".

2. **First screenful.** The sidebar shows Inbox with its count, My tasks with its count and the 4 projects. No greeting page stands between sign-in and work, because Orbit's (`web-home.webp`) repeats what the counts say.

Sign-in lands on a page by role. A person with items to decide lands on the Inbox. With none, a member lands on "My tasks" (`MyTasks.md`), a project lead lands on the home of the project they opened last, and a guest lands on the project home (D11).

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Workspace name | Say where you are, switch workspace | C4 on a quiet C1 | "Harbor & Finch" |
| 2 | Search | Find anything, run a command | C28 | "Search", "Ctrl K" |
| 3 | Record | Start a recording from any page (D6) | C36 | "Record" |
| 4 | Inbox, My tasks | What waits for me | C25 | "Inbox 3", "My tasks 8" |
| 5 | Projects | Go to a project and its docs (rule 7) | C26 | "Projects", 4 names, "New project" |
| 6 | Foot | Where data goes (rule 2, D41), people, settings, account | C18, C25 | "Local models, no data leaves this server", "Invite people", "Settings", "Maya Okafor" |
| 7 | Page header, 56 px | Name the page, hold its 1 primary button | C10a or C27, C1 | "Home", "Tasks", "Notes", "Activity" |

"Inbox 3" counts items that wait for this person's decision. A dot after the word marks applied items and mentions not yet seen (D16). The shell has no bell.

The sidebar keeps one shape on every page. Orbit swaps it per area (study 04 section 1), which hides the unread counts while you work in tasks (`web-list.webp`). The open project shows its doc tree, 3 levels deep. A doc opened from the tree marks "Notes" in the header. Recordings are not in the tree, because 25 of the 34 notes are recordings and would bury the 9 docs.

Left out: chat, mail, favourites, teamspaces, trash in the sidebar and a theme switch.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Workspace name | Menu | Workspace | Harbor & Finch |
| Search | Button | Opens the palette | Closed |
| Record | Secondary button | Opens the record panel (`Record.md`) | Idle. Members only |
| Project chevron | Tree toggle | Shows the doc tree | Open for the current project |
| Invite people | Row, opens C42 | Adds members | Owner and admin only |
| Collapse | Icon button | Sidebar to the 64 px rail | Open |

5. **Interactions.** `Ctrl K` or a tap on Search opens the palette 96 px from the top. Its groups are Do, Go to, Tasks, Notes, Said in meetings. "Do" holds "Record a meeting", "New task" and "New note". A typed date finds lines where the date was said in words.

The sidebar is 260 px and open at 1440, 1280 and 1024. Below 1440 it becomes the 64 px rail while a side panel is open, and returns when the panel closes (D31). The rail shows icons for Search, Record, Inbox with its number, My tasks and Projects, and a tap on "Projects" lays the full sidebar over the content. At 768 the rail is the resting state (D42).

While a colleague records a meeting you belong to, the C23 notice "Maya is recording Meridian weekly sync" shows under the header (D13).

6. **State boards.** `shell-default-1440`, `shell-1280-panel` (rail, list 776 px), `shell-default-1024` (sidebar open, content 764 px), `shell-rail-panel-1024`, `shell-768` (rail, panel over the list), `shell-palette-1440`, `shell-palette-ipad-keyboard`, `shell-palette-empty` ("Nothing found for 'insurnce'. Try fewer letters."), `shell-loading`, `shell-error` (C23: "CircleAI cannot reach your server. Changes are paused until it is back."), `shell-recording-1440` (C17), `shell-notice-recording-1440` (Priya's view), `shell-hosted` (C18 hosted text), `shell-guest-1024`, `shell-no-access`, `shell-phone-390` (C39: "Inbox", "Record", "My tasks").

7. **Edge cases.** One project shows no "Projects" chevron. With 500 projects the list shows the 7 last opened and "All projects", which opens the palette with projects only. Names wrap to 2 lines at most. The privacy line wraps to 2 lines in 260 px, and to 3 with text 40 percent longer.

8. **Data.** Inbox 3 and My tasks 8 are in `FACTS-B.md` section 5. The 4 projects and the privacy text are in `FACTS.md`. The 9 docs are in `FACTS-B.md` section 8.

9. **Rival row.** Orbit: `web-home.webp`, `web-palette.webp`, `web-list.webp`. Paca: `board-sprint-sidebar-shell.png`. Orbit has a sidebar that changes per area and a palette that lists commands with their keys beside page results with snippets. Paca has a 256 px sidebar where 6 project entries are for developers, and a search box with no commands (study 05 sections 1 and 7).

CircleAI is better in 3 ways. No entry is for developers and no entry changes per page. Controls are 44 px on touch, against 32 to 40 px in Orbit and 32 px in Paca (studies 04 and 05, section 5). The privacy line and the search of what was said exist in neither.

Orbit is better in 2 ways. Its palette has many more commands, and its keys can be rebound. Its per-area sidebar also gives each app a full column.

10. **Rejected.** A Record button in every page header, because it competes with the page's 1 primary button (rule 8, D6). The rail as the resting state at 1024, because it hid "Inbox 3" and the project names (D31).

11. **Backend.**

From the base app: the signed-in person and role, workspaces, projects, the doc tree, task counts, and search over tasks and docs.

From the CircleAI service: the Inbox count, the recording notice, and search over notes and transcript lines with the resolved date beside each line. The palette asks both and merges the result. Each side filters by the reader.

**Guest.** Lukas sees Search, Inbox, My tasks, 1 project with "Home" and "Tasks", the privacy line and his name. He gets no Record, no Settings, no workspace menu and no other project name, also in search and on error pages.
