# Main menu sidebar review

Written 26 Dec 2026. Nothing was driven live: no Pi, no Neo, no dev server, no app change. Boards: `Sidebar-main-1440`, `Sidebar-account-menu-1440`, `Sidebar-main-390` (3 phone states in one board, 1310 wide). Rules: `docs/build/DESIGN-SYSTEM.md` and `PANELS-SYSTEM.md`.

Read: `SidebarNav.tsx` lines 1 to 400 of 765, `UserMenu.tsx`, `Shell-default-1440.dc.html`. Not read: the rest of `SidebarNav.tsx` (project links, drag, bottom links), `sidebarMenu.ts`, `MobileDock.tsx`, `useProjectOrder`, any backend. The "Before" frame is drawn from the code, colours approximate.

## Decisions

| # | Decision | Reason |
| --- | --- | --- |
| D1 | Selected row: flat `--selected` fill, 2 px `--accent` bar on the left, radius 0, text 600, 32 px row | Same as the open row in lists (design system, C1) and the Objectives tab line the owner likes |
| D2 | No 3D icon tile, no tile shadow, icons 16 px stroke | The design system allows one shadow, only on floating layers. Tiles lift in a list |
| D3 | "Local models" note, Invite people and Settings move into the avatar menu. Sidebar ends with one 40 px avatar row | Owner ask |
| D4 | Pin a project: pinned group on top of Projects, pin button on hover and focus, "Pin to top" in the project More menu | Owner ask |
| D5 | Walbox rules apply to tokens, row size, selected state, badges, section headers. They do not justify the tile look | See "Do Walbox rules apply" |

## Do Walbox rules apply

Yes for the values: 13 px rows, `--selected` plus 2 px accent bar, `--hover`, 2 px focus ring, 12 px section header in sentence case, one floating shadow. No for the 3D tile and the pink current-row edge, because neither is in the design system. The Walbox preview URL returned only its title, so I used the repo files only.

## Pin design

- Pinned group sits above Projects. A pinned project moves, it is not shown twice. With 0 pins the group is hidden.
- Limit 5 pins (ruling 2). The 6th shows a toast "5 projects pinned. Unpin one first."
- Order inside Pinned follows the existing drag and Alt+Arrow order. Drag cannot cross the Pinned line.
- Keyboard: pin button is a tab stop on the focused row. Focused row plus `I` (ruling 3). `I` is Assign to me on a task, so the command lives in its own `sidebar-project` context.
- Phone: no hover, so the More button (44 px) opens an ActionSheet with Pin to top first. Pinned rows show a blue pin.
- Backend, not verified: the current order saves per member through `useSetProjectOrder`. If that store is per user and per workspace, add a `pinned` list next to it. If not, add a table `project_pins(user_id, workspace_id, project_id, position)` and `PUT` and `DELETE` on `/workspaces/{id}/projects/{id}/pin`. A removed project drops its pin. A guest can pin only projects shared with them.

## Findings

| ID | Sev | Finding | Fix |
| --- | --- | --- | --- |
| S01 | high | Selected row is a rounded fill plus a raised tile with a pink edge (`SidebarNavItem`, `sidebarNavTileVariants`). Owner dislikes the curve | D1, D2 |
| S02 | high | Colour: the code uses `--primary` pink for the current row, the badges and the update dot. The design system accent is blue `#2F56C8`, and boards are blue | Resolved: blue (ruling 1) |
| S03 | medium | Section header is 11 px mono capitals (`text-[0.6875rem]`, `uppercase`). Rule: 11 px only for avatar initials, sentence case | 12 px, weight 500, sentence case |
| S04 | medium | Badge text is `text-2xs` 11 px and the shortcut box is `0.6875rem` 11 px | 12 px for badge and kbd (PANELS-SYSTEM rejected 11 px keycaps) |
| S05 | medium | Counts: Inbox 170 and My tasks 302 both read as alerts, and the code caps at 99+ so 170 reads as "99+" | Inbox keeps a pill. My tasks is a total, so a plain grey number. My tasks shows its count in every state (ruling 4). Cap 999+ |
| S06 | medium | Row height: tile rows are `h-9` (36 px), flat rows `h-8`. Design system row is 32 px, 44 on touch | One 32 px row |
| S07 | medium | Focus uses `outline-1` on rows | 2 px `--shadow-focus` ring, inside the row so it is not clipped |
| S08 | low | Bottom of the sidebar has 4 rows (note, invite, settings, avatar), which pushes projects up on a 720 px screen | D3 |
| S09 | low | "Local models, no data leaves this server" wraps to 2 lines at 260 px, and the Vietnamese text is longer | Menu info block, wraps by design, links to the data page |
| S10 | low | Project name ellipsis works in the code. Vietnamese long names need the full name in a tooltip | Show the tip on hover and on focus, as the rail does |
| S11 | low | Collapsed rail has name tips already (`Tip`). Pinned projects need a pin mark in the rail | Resolved: pinned project tiles under a divider (ruling 5) |
| S12 | low | Touch: sidebar rows must be 48 px under 1200 px and the pin button 44 px | Tokens already exist (`--row-h`) |

## Owner rulings, 26 Dec

| # | Question | Ruling | Where drawn |
| --- | --- | --- | --- |
| 1 | Pink or blue current row | Blue, design system. No pink | All three boards |
| 2 | Pin limit | 5. The 6th shows the toast "5 projects pinned. Unpin one first." with the five names, and the pin button on every unpinned row gets the tip "Limit reached: 5 pinned" (button stays focusable, `aria-disabled`, toast has `role="status"`) | Sidebar-main-1440, frame "The 6th pin" |
| 3 | Pin key | `I` (lower case, sidebar project row only). Shown in the hover tip, the project More menu and the shortcuts list | Sidebar-main-1440, key frame and table |
| 4 | My tasks count | Yes, in every state: 0, 302, 999+. The cap moves from 99+ to 999+ so Inbox 170 reads 170 | Sidebar-main-1440, badges frame |
| 5 | Collapsed rail | Option A, pinned project tiles under a divider (see below) | Sidebar-main-1440, rail frames and comparison |

### Key conflicts for `I` (grep of `base/apps/web/src/shortcuts`)

- `commands.ts` line 86: `task.assignMe` is `I` in context `task-target`. Same key, so pin needs its own context `sidebar-project`, active only when focus is inside a sidebar project row. Test with a task panel open.
- `commands.ts` line 44: `nav.mail` is the sequence `G` then `I`. No clash, because I is the second key.
- Not searched: components with their own `keydown` handler outside `shortcuts/`.

### Answer to question 5: collapsed rail

Pick A: pinned project tiles (24 px, project colour, initial) under a divider after Objectives, with the name in the tip.

Why: pins stay one click away, each tile is one tab stop with the name as its accessible name, five tiles take 160 px of a 720 px rail, and an unread dot fits on the tile corner. Tiles reuse the existing rail tip and the blue bar plus tint for the open project. B (one Projects icon with a popover) hides the pins behind a click. C (hover flyout) fails on iPad. D (no pins) drops the feature in the rail.

Keyboard: Tab enters the rail once, Up and Down move, Home and End jump, Enter opens, `I` on a tile unpins it and focus moves to the next tile.

Sources (public pages read 26 Dec):
- https://linear.app/docs/favorites : favorites sit in a section above the teams, remove on hover. Says nothing about the collapsed sidebar.
- https://www.notion.com/help/navigate-with-the-sidebar : Favorites section, collapse with Cmd or Ctrl and backslash. Says nothing about favorites in the collapsed sidebar.
- https://slack.com/help/articles/360043207674-Customize-your-sidebar : custom sections. No collapsed mode described.
- https://code.visualstudio.com/docs/getstarted/userinterface : activity bar icons with change-count indicators, views can be shown, hidden and reordered.

None of these pages documents how pins look in a collapsed rail, so option A is my judgement, not a copy of a competitor. Option A follows the pattern of the VS Code activity bar (icons with indicators in a narrow bar).

Not verified: Walbox preview https://walbox.teasted.com/preview/ returned only its title to my fetch (the app needs scripts), so I cannot say what Walbox does. Asana, ClickUp, Jira and Arc: Arc and ClickUp help pages returned 403, Asana and Jira not tried. The Arc and Notion hover claims in the comparison table are from memory and marked not verified.

## Still open

1. Does the rail tile show a pin mark? Drawn without one, because the divider already means pinned.
2. Should `I` on a project in the Projects list page (not the sidebar) also pin? Not drawn.
3. The 6th-pin tip on touch: the phone sheet shows the same toast, not drawn on the 390 board.
4. Backend storage for pins (see Pin design), unchanged.

## Not verified

Live look on the Pi, dark theme, drag behaviour, the Walbox preview, the 365 lines of `SidebarNav.tsx` I did not open, and all backend code. `support.js` is missing in this folder, so open the three boards once in the canvas. I looked at each board in the browser pane at a wide viewport.
