# Project detail panel review, 26 Dec 2026

## Owner rulings 26 Dec

- Header is simplified to two plain lines: "nn projects. nn on track." and "Q4 2026, 5 days left. 13 of 77 key results on track." No bar, chips, names row or owner chips.
- Project status lives on each project row, in a hover (and focus) card that says why, and in the project detail panel under the title.
- Filter by status is a control in the list toolbar, not in the header. Switch workspace stays in both the sidebar and the avatar menu.
- Workspace admins see private projects in full. Panels keep one width, the same as every other panel (440, 400 under 1200).
- Panel: rebuilt on PanelShell with breadcrumb, copy link, "..." menu (Open project, Settings, Archive, Delete for owner), J and K, borderless property rows, pinned comment box. See the panel boards.
- New boards (canvas y 83000 and 85000): Projects-header-simple-1440 and -390, Projects-panel-1440, -states-1440 and -390. They replace Projects-header-1440, -states-1440 and -390 (marked in canvas.json). Sections 4 to 7 below are superseded where they conflict; the numbers still need the API counts (PH01).

Tested on the Pi through `http://localhost:5275` with Neo (viewport emulation worked for 390, 1024 and 1440 x 900). Project opened from `/projects?project=01a2ad44-785f-79c2-9cc5-032746b15a4e` (read only, no edits). All edits were made on my own `UX test 2026-12-26 projpanel` project (id `01a2b0d0-119c-7ee2-b6e3-2d99663bf6f6`, now archived, title ends in "b"). Build commit: not read (the /settings page showed no commit text in Neo); another reviewer's note says the Pi runs f99695f. Pictures: `docs/build/shots-pi/2026-12-26-projpanel/`. Not compared live with the key result, objective, feature, context and decision panels, only against the written rules (WALBOX-COMPONENTS, PANELS-SYSTEM, DESIGN-SYSTEM rubric).

## What I saw, top to bottom (1440 wide, picture pd-02)

The panel is 440 px wide, white, with a 1 px left border. The header is the word "Project" in 13 px grey, with a close X. Under it sit two grey 14 px rows, "Open project" and "Project settings", with no icon, key or border, so they read as disabled text. The title is 20 px bold and is the loudest thing. "On track" is a small green chip, then a thin 120 px progress bar with "0 of 0". Lead and Dates are label plus value (label column 112 px). Then "Serves" with a bordered box, "Milestones" with a bordered "Open roadmap" button, a bare "Archive" row, a grey "Details" chip, and four rows (Rank as text, three bordered inputs), then the comment box. Left edges: rows start at x=1190 but the title button starts at x=1182 and the Serves box at x=1195 (three left edges). Controls use four looks: bare text, outlined button, grey chip, bordered input.

## Findings

| ID | Sev | Picture | Rubric / rule | Finding and one-line fix |
|---|---|---|---|---|
| PD01 | high | pd-17-1440x900, pd-15-phone-390, pd-09-title-edit | C13, C41, PanelShell | The title (h2, class `truncate`) shrinks to 0 px high whenever the panel body is taller than the window (measured: body 979 px in a 941 px box; also at 1440x900 and at 390). The title and its edit control vanish, so a user cannot rename or even see the project name. Fix: add `shrink-0` to the h2 (and to every block in the body column), keep the body `overflow-y-auto`. |
| PD02 | high | pd-06, pd-08-lead-maya | C01, C02 | Changing Lead showed the new value after about 4.9 s (MutationObserver, click to DOM). No optimistic update, no toast, no pending state. Comment took over 2.5 s. Fix: set the value at once and roll back with "Try again" on failure. |
| PD03 | high | pd-02-panel | C44, C12, Walbox PanelShell, red Delete rule | No header controls: no breadcrumb, no copy link, no "..." ItemMenu, no key hints. Archive is a bare row, and there is no Delete (red, trash icon) for the owner. Fix: use PanelShell header with breadcrumb, copy link and ItemMenu holding Open project, Settings, Archive, Delete. |
| PD04 | med | pd-03-after-esc | C08, UG03 | Esc closes the panel but focus goes to BODY, not to the list row that opened it. Same after title Esc or Enter (focus to BODY). Fix: restore focus to the opener in PanelShell and to the title button after edit. |
| PD05 | med | pd-06-lead-picker | C20, C41 | Lead picker lists 4 people only: no "No lead" row to clear, no check mark on the current lead. Fix: add a "No lead" row and a check on the current one. |
| PD06 | med | pd-02-panel | C21, C41, C47 | Dates is plain text with a 12 px note "Dates follow the milestones" and a link, so it cannot be edited or typed ("fri"). "Open roadmap" appears twice (12 px link, 14 px high, and a button). Fix: make Dates a read-only PropertyRow with a lock icon and a single "Open roadmap" button. |
| PD07 | med | pd-02-panel | C29, C37, PropertyRow | "Open project" and "Project settings" are `<a role=button>` 14/500 grey (rgb 92,92,86), 32 px high, no icon, no key, no hover hint. Fix: give each a 16 px icon and a key hint, or move into the ItemMenu (PD03). |
| PD08 | med | pd-02-panel | C26, C61, PANELS-SYSTEM item 71 | Title is 20 px / 600 (about 30 px on the owner's zoomed screenshot); the system says 24 px, clamped to 2 lines. Title button starts 8 px left of the rows (x=1182 vs 1190). Fix: 24 px token, align with `-mx-2 px-2` hover only. |
| PD09 | med | pd-02-panel | C61, C64, C18 | Section heads "Serves", "Milestones" are 13/500 grey, smaller than the 14 px rows under them. "Milestones" holds only an "Open roadmap" button: no count, no next milestone. "People" appears after Lead is set and pushes everything down (layout shift). Fix: 14/600 heads, show "n milestones, next: ..." and reserve the People block. |
| PD10 | med | pd-12, pd-13 | C41, Walbox PropertyRow | "Why it matters", Value and Cost are always-bordered 32 px inputs (0.67 px border), not borderless rows with hover fill. Label column is 112 px (system 96). Blur saves silently (verified after reload) with no feedback, and Esc does not revert the typed text. Fix: PropertyRow with inline edit, Esc cancels, Enter or blur saves with a quiet "Saved" tick. |
| PD11 | med | pd-12 | C31 | Title button, the inline "Open roadmap" link and the "Add an objective" trigger show the browser default outline (`auto`, 0.67 px), not the 2 px accent ring that Close, Archive and the picker buttons have. Fix: one `focus-visible:shadow-focus` class on all of them. |
| PD12 | med | pd-15-phone-390 | C37, C38 | At 390 the Close button is 32x44, the title button 28 high, the inline link 14 high, the "Add an objective" trigger 24 high, the comment box 42. Fix: 44 x 44 minimum on every control with `pointer-coarse`. |
| PD13 | med | pd-15-phone-390 | C39, Walbox Sheet | On the phone the panel is a full screen page with the header "Project" and no title (PD01), not a Sheet with a pinned footer. Nothing is wider than 390 (pass). Fix: use the shared Sheet with title in the header and a pinned comment box. |
| PD14 | low | pd-02-panel | C23, C45 | A project with no tasks shows "On track" in green with an empty bar and "0 of 0". Fix: say "No tasks yet" and hide the bar. |
| PD15 | low | pd-12-details-toggled | C29 | "Details" chip is expanded by default, its label never changes and it has no chevron, so it looks like an action button. Fix: a section head with a chevron and a count. |
| PD16 | low | pd-11-serves-picker | C20, C31 | "Serves" picker is 426 px wide (wider than the 440 px panel minus padding) and covers the list. It is a multi-select with 16 px checkboxes, and the trigger still says "Add an objective" after choosing. Selecting was not tested so as not to change real objectives. Fix: show chosen objectives as chips and cap the picker at the panel width. |
| PD17 | low | pd-01-open | C25, C51 | The deep link showed only list skeletons for 3 s and the panel took more than 9 s to appear, with no panel skeleton. Fix: show the PanelShell skeleton at once. |
| PD18 | low | pd-14-archive | C43, C54 | Archive works: instant, no confirm, toast "Archived" with Undo (at least 3 s). But the panel closes while `?project=` stays in the URL, and the archived project stays in the sidebar until reload. Fix: clear the param and update the sidebar list. |
| PD19 | low | pd-13-comment | C59, C14 | Comments show author and date only, with no "..." menu to edit or delete, no time. The "Ctrl+Enter to add" hint only appears after you type. Fix: ItemMenu on each comment and a permanent hint. |

Not reproduced: the "odd highlight" on the word "Project". In the live panel the header word is plain 13 px / 400 grey, not a button, not focusable. It may be a text selection in the owner's picture.

## Passes

Width 440 at 1440 and 1440x900 (400 at 1024, per the rule). No sideways scroll at 390 or 1024. Tab order follows reading order (Close, Open project, Project settings, title, Lead, links, Serves, Archive, Details, three fields, comment). Esc in the Lead and Serves pickers closes only the picker and returns focus to its trigger. Esc in the title cancels the edit and keeps the panel open; Enter saves; the input has the name "Project name". Archive has Undo. Section is named `aria-label="Project"`.

## Counts

19 findings: 3 high, 10 medium, 6 low. Checked about 30 of the 93 rubric rows that apply to a panel (not a full pass).

## Not tested

Hover states and tooltips, drag, resize, touch (Neo has none of them; emulated width only, mouse clicks). Choosing an objective in Serves (would change a real objective). Dates editing (not editable). Value and Cost saving. Key shortcuts S, P, A, L, I in this panel. Screen reader output. The Walbox look against the key result and decision panels on the live Pi. Private project and member rules (not built).
