# Context, Decisions and Note screens: Walbox review

Run 26 Dec 2026 on the Pi build 36bf452 (http://localhost:5275 over the tunnel), one signed-in owner session, Playwright only. The Pi load was 6 for about 35 minutes, so the run waited until it fell to 2.6. Pictures are in `docs/build/shots-pi/2026-12-26-ctx/` and the measurements are in `results.json` there. The spec is `e2e/playwright/zz-ctx-review.spec.js`. My own data ("UX test 2026-12-26 ctx ...") was created and removed; one leftover context entry was found afterwards and deleted.

Rules used: `design-debate/project/PANELS-SYSTEM.md`, `docs/build/DESIGN-SYSTEM.md` and the rubric C08, C13, C26, C27, C43, C46, C61, C82, C85, C86. Code was read at the files named in the last column. Line numbers are from the current working tree.

## Which component renders each screen

| Screen | Route | Component | Uses PanelShell and shared parts? |
| --- | --- | --- | --- |
| Context page | `/projects/:id/context` | `features/circleai/context/ContextPage.tsx` | List yes (GroupHeader, EmptyState). Entry panel no: it uses the bare `SidePanel` at line 132. |
| Context entry panel | same, row click | `ContextPage.tsx:132-159` | No PanelShell, no PropertyRow, no menu, no breadcrumb, no expand. |
| Context add and edit | same | `ContextPage.tsx:162-182` (Dialog) | Dialog with a native select (line 171) and a "Done" button. |
| Decisions list | `/projects/:id/decisions` | `decisions/DecisionsPage.tsx` | Yes. One route, one component, so the old and the new panel are not both shown. |
| Decision detail panel | same, row click | `DecisionsPage.tsx:170-180` plus `decisions/DecisionEdit.tsx` | PanelShell yes (breadcrumb, Close X, DropdownMenu). Body no: no PropertyRow, no InlineEditableTitle, no ChoiceRow. |
| Add decision panel | same | `DecisionsPage.tsx:201-239` | PanelShell yes. Body uses native selects (lines 215-218). |
| Note page | `/notes/:id?project=` | `notes/NotePage.tsx` | A full page, no PanelShell, none of the shared parts. No comment composer exists on it, so the ":)" emoji problem is not here. |

## Findings

Severity: high means wrong against a rule the owner already stated or a job is harder. All pictures are 1440 unless the name says otherwise.

| ID | Screen | Picture | Walbox rule | Sev | One-line fix | File:line |
| --- | --- | --- | --- | --- | --- | --- |
| F01 | Context entry panel | `ctx-1440-panel.png` | Panels sit on PanelShell with breadcrumb, Close X, expand (PANELS-SYSTEM row 9, C12). This one shows the text "Close panel", the label "Context entry", no breadcrumb, no expand, no menu. | high | Replace `SidePanel` with `PanelShell` (label, crumb `Project / Context`, menu with Copy link and Remove, Close X). | ContextPage.tsx:132-134 |
| F02 | Context entry panel | `ctx-1440-panel.png`, `ctx-390-panel.png` | Properties are a PropertyRow list, label 96 px, rows 32 px (C13, row 1 of PANELS-SYSTEM). Here Section, Changed by and Project are three plain lines of the form "Section Rules" with no label column. | high | Three `PropertyRow` read-only rows: Section (ChoiceRow), Changed by, Project. | ContextPage.tsx:135-137 |
| F03 | Context entry panel | `ctx-1440-panel.png` | Delete is red with a trash icon plus Undo (E16 commit, C43). "Remove" is a grey ghost button, no icon, next to an outline Edit. Undo exists in code (line 153) but I could not confirm the toast live. | high | Move Remove into the panel menu as `DropdownMenuItem variant="destructive"` with `TrashIcon`, as ObjectivePanel does. | ContextPage.tsx:149-157 |
| F04 | Context add and edit | `ctx-1440-add-dialog.png`, `ctx-1440-edit-dialog.png` | Simple fields edit in place and a panel has 0 Save buttons (C85). Edit opens a modal with a "Done" button. Text that is autosaved still shows a Done button and "Saves as you type". The modal dims the page, which C86 allows only for delete confirm and multi-field create. | high | Edit the entry text in the panel with `RichField` and autosave. Keep the dialog for Add only. | ContextPage.tsx:162-182, 186-199 |
| F05 | Decision detail panel | `dec-1440-panel.png`, `dec-390-panel.png` | Title is the first item under the top bar, 24 px, no box (C13). The title here is a bordered input, so the text is cut ("...ctx decisior") and a bordered Why editor sits under it. The shared `InlineEditableTitle` exists and is not used. | high | Use `InlineEditableTitle` (borderless, 2-line clamp) and show the Why editor as plain text that shows its border on hover or focus. | DecisionEdit.tsx:31-38, 47 |
| F06 | Decision detail panel | `dec-1440-panel.png` | One fact, one place (C46). Why appears twice: once in the editor and again as a "Why" row below. The "Saves as you type" note is an extra line the other panels do not have. | high | Drop `facts(open)` for Why inside the panel (the list keeps it) and remove the note. | DecisionsPage.tsx:173 with DecisionEdit.tsx:47 |
| F07 | Decision detail panel | `dec-1440-panel.png` | Property rows use label 96 px, value on the right (C13). Here the order is meta line, Why, a floating "Not started" chip, "Project PW sim Hotel PMS" as one run of text, then "What followed" with a different label width. No two labels share an edge. | high | `PropertyRow` for State (ChoiceRow with the 3 states), Project, Source meeting, What followed. | DecisionsPage.tsx:174-179 |
| F08 | Decision menu | `dec-1440-menu.png` | Delete is red, with a trash icon (E16). Measured colour `rgb(180,35,24)`, no icon. The menu button is a 32 px square at the far right, away from the Close X. | medium | Add `TrashIcon` to the item and keep the red. Put the menu next to Close in the PanelShell `menu` slot. | DecisionEdit.tsx:38-45 |
| F09 | Add decision panel | `dec-1440-add.png` | Pickers use ChoiceRow with search, a check on the current value and "None" (C15). The panel uses native selects for Project, Meeting, Replaces and Based on, plus a ghost "More" button that hides three of them. | medium | `ChoiceRow` for the four pickers and show them without the "More" step. | DecisionsPage.tsx:215-218, 227-236 |
| F10 | Note page | `note-1440.png`, `note-390.png` | Type scale allows 11, 12, 13, 14, 16, 20, 28 and weights 400 to 600 (C27, C82). Page title is 28 px weight 700 (one text node at 700). Section titles "Who spoke?" and "Tasks and changes, 4 drafts" are 20 px, larger than the 14 px rows, which is allowed, but the title also has no crumb or project name, and the project tabs bar shows an empty grey pill at 1440 (C50). | medium | Title weight 600, add the `Project / Notes` crumb, check why the tab bar stays empty on this route. | NotePage.tsx:144, 129-135 |
| F11 | Note page, speakers | `note-1440.png`, `note-390.png` | One action per row, one primary (C23, C70). Each speaker row shows 7 outline buttons: Play sample, This is me, Maya, Role, Role, Role, Someone else. Three buttons carry the same word "Role", so the choice is not readable. At 390 the buttons wrap to 3 lines. | high | One `ChoiceRow` per speaker ("Who is this?") with people and "Someone else". Keep only "Play sample" as a button. | NotePage.tsx:29-70 and `components/more.tsx` SpeakerField |
| F12 | Context list | `ctx-1440-list.png` | Rows one line, 40 px (C81). Entry rows are 3 lines (about 78 px) because the text column is only about 270 px wide with a 150 px author column and a 100 px "Not used yet" column. Group headers and links measure 20 to 28 px high, under the 32 px minimum for pointer rows. | medium | Give the text column the free width, clamp to 2 lines, and use `min-h-control` on headers and links. | ContextPage.tsx:108-120 |
| F13 | Decisions list | `dec-1440-list.png` | Rows one line and quiet at rest (C69, C81). Every decision row shows an outline "Add task" button at rest, and each row is about 177 px tall (title, meta, Why, What followed, button). Date links measure 20 px high. | medium | Show "Add task" on hover and focus only. Put the facts on one line with the Why. | DecisionsPage.tsx:104-118, 156-161 |
| F14 | Context and decisions | `ctx-1440-list.png`, `dec-1440-list.png` | Same thing, same place (C29). "Add context" sits in the page body beside the title, "Add decision" sits in the top bar at the far right. | low | Put both in the top-bar `HeaderActions`. | ContextPage.tsx:86 vs DecisionsPage.tsx:133-138 |
| F15 | Context entry panel | `ctx-1440-panel.png` | `Esc` closes the top layer only (C08). Measured: `Escape` did not close the Context entry panel (the Decision panel did close). In the edit dialog `Escape` also left the dialog open after 400 ms in this run (one try, so treat as likely, not certain). | medium | Add the `usePanelEscape` hook the decisions page uses. | ContextPage.tsx (no handler), compare DecisionsPage.tsx:77 |

Measured and passing: no sideways scroll at 1440, 1024 or 390 on any of the five states (scrollWidth equals clientWidth); panel widths 439, 399 and full width, inside the 320 to 520 rule; durations only 0.17 s and 0.2 s; no unnamed buttons; the decision panel phone view has Back and the menu; the add dialog focuses its first field.

## Root cause of why these were missed

1. The panel rebuild (commits e16e1fa to 36bf452) touched the files that import `PanelShell`. A search of `src` finds 12, and `ContextPage.tsx` is not one of them because its panel was written on the bare `SidePanel`. It never entered the list.
2. The decision panel did move to `PanelShell`, so it was counted as done. Only the frame moved. `DecisionEdit.tsx` still builds its own title input, Why box and menu, and `PropertyRow`, `ChoiceRow` and `InlineEditableTitle` are used only in the objective, key result and milestone panels.
3. `NotePage.tsx` is a page, not a panel, so no panel review looked at it. It has its own headings, buttons and banners and shares no part with the rest.
4. No test checks that a panel uses the shell. `PanelShell.test.tsx` tests the shell alone.

## Top 10 by impact

1. F01 Context entry panel on `PanelShell` (also fixes F03, F15 in one move).
2. F05 and F06 Decision title and Why: borderless title, no duplicate Why.
3. F07 Decision properties as `PropertyRow`.
4. F04 Context edit in place, dialog for Add only.
5. F11 Speaker choice as one `ChoiceRow`.
6. F02 Context entry properties as `PropertyRow`.
7. F03 and F08 Red Delete with trash icon in both menus.
8. F09 Add decision pickers on `ChoiceRow`.
9. F12 and F13 Row height and rest state of the two lists.
10. F10 Note page title weight, crumb and empty tab bar.

A guard that would stop a repeat: one test that lists every file rendering `SidePanel` and fails unless it is `PanelShell` itself.

## Open questions

1. Should the Context entry open in a panel at all, or should an entry edit in its row? The rubric prefers a peek panel (C86), so I assumed a panel.
2. Is the empty project tabs bar on the note page a loading state that never ends, or a missing route entry? I saw it once at 1440.
3. Should a note page get a panel shell for its Speakers step, or stay a page?

## What I did not verify

Dark theme, Vietnamese strings, the slow-network checks C01 and C02, the Remove toast with Undo and `Ctrl+Z` live (the edit dialog stayed open and covered the Remove button), `J` and `K` keys on the two lists, and 150 ms skeleton timing. The comment composer and the ":)" emoji are not on any of these four screens, so that bug is somewhere else. Colour contrast was judged by eye from the pictures, not by pixel reading.
