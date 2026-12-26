# Next Pi test plan

Built from `GAPS.md` (Neo round 6, Playwright roles round on c3cc713, Neo round 5 on 2c4b02a, "Implemented 26 Dec", "Gap closer 26 Dec"). Nothing here is seen on the Pi yet. Written 26 Dec 2026, read only, the Pi was not touched.

## How to use it

1. Deploy the new build and read the build id on `/settings` first. Write it in the report.
2. Run it when the Pi load is under 2 (check `uptime`). Several rows failed only because of load 5 to 9.
3. Use only data named `PW test <date> ...` or `UX test <date> ...`. Delete it after, archive projects.
4. Tool column: PW is Playwright (hover, drag, touch, 1024 and 390 widths, role contexts). Neo is the BrowserOS browser at about 1600 px, owner account.
5. After a pass, set the row in `GAPS.md` to `FIXED (seen) <date> <build>`. If it fails, write `FAILED <date> <build>` and the picture name. The ID in the first column is the GAPS row id.
6. Roles needed: owner (Maya Okafor), admin, member, guest. The guest and member runs are PW, one browser context per role.

Format: `ID | tool | steps | expected`.

## 1. Projects list and project panel

- [ ] N6-01 | Neo | Open `/projects`, click a row, then open `/projects?project=<id>` | Only the page header shows, no second bar with Home / Work / Roadmap and no "New task" button.
- [ ] N6-02 | Neo | In the panel click the Lead cell | Popover has a solid fill, a search box, avatars and "N open" per person; typing filters the list.
- [ ] N6-03 | Neo | Open a project with 1 milestone | Text reads "1 milestone", not "1 milestones"; Details shows a count.
- [ ] N6-04 | PW 390 | Open the panel at 390 | Header has a menu button with visible dots, and it opens Archive and Delete.
- [ ] N6-04b | Neo | Look at the panel "..." at rest at 1600 px | Three dots are visible without hover.
- [ ] N6-05 | PW 1440 and 390 | Measure rows on `/projects`, view at 390 | Rows are 40 px high; at 390 the filters sit behind one "Filters" button and the first project starts in the top third.
- [ ] N6-05b | PW 390 | Measure the Rank 1/2/3 buttons | Each is at least 44 x 44 (was 32 x 44).
- [ ] UH17 | Neo | Open the panel by row click | Panel keeps its own PanelShell header, "..." menu with hints (O, S, C, A, red Delete) and the page header stays above it.
- [ ] PD01 | PW 900 high and 390 | Open the panel in a window shorter than the panel | Title keeps its height, it does not collapse to 0 px.
- [ ] N6-13 | Neo | Open `/projects/workload` | A "Project not found" page, not "Scope did not load".
- [ ] N6-14 | Neo | Open and close the panel and a board card, read the durations | Only 75, 120, 170 or 250 ms, no 0.2 s.
- [ ] Esc | PW | Open the panel by URL and by click, press Esc once, then again | The first Esc closes a menu if open, the second closes the panel; focus returns to the row (`data-project-row`) for admin and member.

## 2. Board, assign and load strip

- [ ] N6-06 | PW | On a board card click the 24 px owner avatar, also press Enter on it | The assign picker opens; avatar target is 44 px on touch.
- [ ] N6-06b | Neo | Open a task panel, press `A` | Picker lists people ranked by load in words ("Free", "Near capacity", "Over by 6 pts") and a "No owner" row.
- [ ] WG08 | Neo | Pick a person in the picker with the mouse, then with keys `1` to `9` | The card owner changes at once; key `A` opens the picker; the key number matches the row.
- [ ] WG08b | Neo | After a pick, press the Undo in the toast | The old owner returns and the load strip numbers go back.
- [ ] G06 | PW | Board, Group by Owner | Lanes per person plus "No owner" lane with "Drop a card here to assign"; each lane shows "N of M pts" and a load bar.
- [ ] G06b | PW | Drag a card from "No owner" to a person lane, then Undo | Owner changes, toast shows, Undo restores the old owner.
- [ ] G06c | PW | Select 2 cards (Select button, use exact names), pick a person in the bulk bar | Bulk bar shows "2 selected", both cards get the owner, one Undo restores both.
- [ ] N6-07 | Neo | Load strip pills | Pills show first name and last initial ("Maya O", "Role A"), so two people never look alike.
- [ ] G04 | Neo | Task with 3, 5 and 2 points and one with none | Cards show "3 pts" after the date, none for the empty one; column header reads "4 tasks, 10 pts".
- [ ] N6-08 | Neo | Open the task panel of a task with 3 points | Points row shows one value, not "3" and "3 pts".
- [ ] N6-15 | PW 390 | Open the board at 390 | "Mine" button shows no `M` key hint; card owner avatar is 44 px.
- [ ] Mine | PW | Press M and click Mine as admin and as member | Admin's own task hides, member's own task stays.
- [ ] Roles | PW | Member opens the board | Load strip shows only the member's own numbers, no teammate numbers; the picker shows teammates as words.
- [ ] UG16 | Neo | Click a My tasks row | Task panel opens (same peek as Work).
- [ ] UE06 | Neo | Tick a My tasks row, then Undo | Row completes with a tick animation, toast has Undo, Undo reopens it.
- [ ] N4-06 | Neo | Open the Done column | Header count matches what is shown, or says "N older, hidden".
- [ ] N4-07 | Neo | Look at the Todo cards | The "No updates" chip is not on almost every card.
- [ ] N6-16 | Neo | Work list milestone row | "0 of 4+" has an 8 px gap before the plus.
- [ ] UG06 | Neo | In a task panel press `Shift+S`, then `Shift+F` | Start picker and Feature picker open; hints show in the menu rows.
- [ ] UG09 | Neo | Open the Due picker | Today, Tomorrow, Next week, No date.
- [ ] UG10 | Neo | Open New task | "Create more" toggle with its key is present.
- [ ] UG12 | PW 390 | Open a task page with a long milestone name | The crumb wraps to 2 lines, the key (MER-31) stays.
- [ ] N4-14 | PW 390 | Task panel title at 390 | Title 24 px, crumb shows the key only.
- [ ] UG01 | PW 390 | Task panel with long property values | No value pushes past the panel edge.

## 3. Docs

- [ ] N6-09 / N5-02 | Neo | Docs, New page, type "UX test doc" at once | Focus is on the title, every letter lands in the title, no dialog opens.
- [ ] N5-11 | Neo | Docs list header | "New teamspace" is visible and clickable.
- [ ] N4-03 / N5-14 | Neo | Open the Docs comments panel and Chat Members panel | Both are the shared 440 px width; Esc closes and returns focus to the opener.
- [ ] UL04 / UL07 | Neo | Delete, resolve and reopen a comment thread | Each gives a toast with Undo.
- [ ] UL14 | Neo | Type `/` in a doc | Slash menu stops at about 360 px or 60 percent of the window and scrolls.
- [ ] UL16 | PW 390 | Open the template picker at 390 | It opens as a bottom sheet.
- [ ] UL18 | PW 390 | Doc title at 390 | 24 px.
- [ ] UL22 | Neo | Open Version history on a doc that has saved versions | List shows versions; confirm the empty state wording only if a doc has none. Needs a doc with saved versions.
- [ ] UL23 | Neo | Open the Pi browser console on a doc page | Record any inline `style` warnings and which library sets them. Info only.
- [ ] N4-08 | Neo | Look at the Docs tree and sidebar | No raw `##` in titles.

## 4. Context

- [ ] N5-02 / N6-10 | Neo | Context, Add context | Focus is on the Entry box; Section is the shared Select, not the native one; typing goes to Entry.
- [ ] N5-04 | Neo | Add one entry, look at the empty sections | One quiet "Nothing yet" line with an Add link in the section header, no 20 px titles, no extra blue buttons.
- [ ] Esc | Neo | Press Esc in the Add dialog | Dialog closes and focus is back on "Add context".
- [ ] Crash | PW | Click and fill the Add entry textarea 3 times | No "Page crashed" (Neo ran it fine, so a crash is a headless issue).

## 5. Settings: Roles, Members, guest

- [ ] N5-01 / N6-11 | Neo | Settings, Roles | Project access shows 5 rows then "Show n more"; each button's accessible name has the person and project ("Edit Maya Okafor, ...").
- [ ] N5-06 | Neo | Settings, Members, Manage on a Guest row | No "Transfer ownership" in the menu.
- [ ] N4-18 | Neo | Look at Members avatars | Two initials, the presence dot does not cover them.
- [ ] N5-09 | Neo | Measure Members rows | 40 px each.
- [ ] N4-04 / N5-15 | Neo | Open 5 Settings pages | Page title is 20 px on each.
- [ ] N4-11 | Neo | Check inputs on Members, AI models, Privacy | Every input has a name.
- [ ] UE15 | Neo | Roles page | Same cap as above ("Show n more").
- [ ] N4-13 | PW 390 and 1024 | Measure settings nav rows and "Back to Settings" | At least 44 px on touch.
- [ ] CSV | Neo | Privacy, Download CSV | File opens with a UTF-8 BOM; Vietnamese names read right. Formula safety is a unit test (`auditCsv.test.ts`).

## 6. Inbox and shortcuts

- [ ] N5-05 | Neo | Open `/inbox` | No panel opens unless a listed row is clicked; the selected row is visible and highlighted; nudges show 5 then "Show N more".
- [ ] N5-09 | Neo | Measure Inbox and Notes rows | One line, about 40 px.
- [ ] UF22 | Neo | Help request row: click Accept once | Request succeeds (no 400), row updates.
- [ ] UF23 | Neo | Help request row, click Accept (first click) then confirm (second click) | Two clicks complete the flow; Enter on the focused Accept does the same.
- [ ] UM06 | Neo | Inbox keys J, K, Enter | Selection moves, Enter opens.
- [ ] N5-07 / UM12 | Neo | Press `?` on Inbox and on Work | A shortcut help dialog lists that page's keys, a shared key once; Esc closes it and returns focus.
- [ ] UM08 | PW 1024 and 390 | Open a ticket panel on `/inbox?tab=tickets` | Sheet below 1100 px, full screen on phone; Esc closes and focus goes back to the row.

## 7. Workload and Insights

- [ ] N5-08 / WG10 | Neo | Workload legend and bars | Legend names Blocked and Over capacity; the red segment is Over capacity; Features done cells show the number only.
- [ ] N6-12 | Neo | Open `/workload` on a loaded Pi, wait 20 s | Skeleton turns into an error with "Try again" after about 15 to 20 s if the call stalls; no endless skeleton.
- [ ] N5-03 | Neo | Open `/insights` | Skeleton has the page shape (tiles and charts), not a list; Retry after 10 s if slow.
- [ ] UF01 | Neo | Member with 22 of 10 pts | Bar shows a coloured to-do segment and a legend.
- [ ] UF05 | Neo | Rebalance, Accept | Undo toast stays 10 s; numbers refetch before the toast.
- [ ] UF19 | Neo | Open the Capacity dialog | Focus is on the first number box.
- [ ] UF18 | Neo | Month capacity | Whole numbers (173, 87), not 43.3.
- [ ] UF16 | Neo | Esc on the member panel | Closes and focus returns to the member name.
- [ ] Features done | Neo | Delivery tab with a member who has features done | "Features done" and "Trend" headers show. Needs a feature set to done first.
- [ ] UF02 | Neo with curl | Run the loop in GAPS row UF02 as admin (week with and without `project_id`) | Compare Home "Team load" (Maya 1130 percent) with Workload; check if `overdue` explains the gap. Record numbers, change nothing.
- [ ] Roles | PW | Member opens `/workload`; guest opens `/workload` | Member sees a clear refusal with a My tasks button; guest sees a refusal page too, not a silent redirect to `/chat`.

## 8. Notes, Note page

- [ ] N5-10 | Neo | Notes, click Meetings, then Docs, then reload | `?type=` is in the URL and the filter survives reload; empty People and Result columns are hidden for Docs.
- [ ] N5-12 | Neo | Open a Note | Title uses the page title size; section titles are 16 px.
- [ ] Speakers | Neo | Tab to a speaker name, press J, K, Enter | Name is a button; J and K move the tint; hint "J K to move, Enter to play" shows; Enter plays one line.
- [ ] Notes narrow | PW 390 | Notes list at 390 | When and People columns are gone, rows stay one line.

## 9. Release and planning

- [ ] UF27 | Neo | Release page, Edit scope | Dialog with milestone checklist and task counts, "N tasks in scope, M outside" line, Cancel and Save scope.
- [ ] UF26 | Neo | In the scope dialog press Enter | Saves.
- [ ] UF25 | Neo | A release with no scope | "New release" button shows.
- [ ] UF29 | Neo | Record go with a check that is not green | Confirm "Record go anyway?".
- [ ] UH10 | Neo | Create an objective | It is scrolled into view and its panel opens.
- [ ] UH05 | Neo | Key result "..." then Delete | Red Delete, Undo toast.
- [ ] UH12 | Neo | Open a key result with 4 or more check-ins | Shows 3 then "Show all".
- [ ] UH19 | Neo | Open the Alignment review and the cycle pickers | They load within 10 s. Was a timeout on the Pi, needs a live run.
- [ ] UH15 / UH18 | Neo | Open a milestone (`?milestone=`) and a decision | Both open as a side panel; Esc closes.

## 10. Phone and touch (390, 1024)

- [ ] N4-01 | PW 390 | Objectives list at 390 | Names show in full, State chip on its own line, nothing clipped.
- [ ] N4-02 | PW 1024 | Work list with the task panel open | Milestone and feature names are readable, or the panel lies over the list.
- [ ] WB03 | PW touch | Tap targets in the rail, tiles, pinned items, My tasks tick | Each hit area is at least 44 px.
- [ ] WB03b | PW | Pinned rail tiles | Two pinned items show different letters and tile colours; tile text contrast is at least 4.5.
- [ ] Phone Filters | PW 390 | Projects and Work at 390 | One "Filters" button holds the filters.
- [ ] N6-15 | PW 390 | Members "Open profile" and board avatars | 44 px.
- [ ] UG11 / UM07 | PW 390 | Select options and context menu rows | At least 44 px high.
- [ ] Chat rows | PW 390 as guest | Chat rows Unreads, Threads, channel and DM | Each is at least 44 px (were 40).
- [ ] Year tab | PW 390 | Workload "Year" tab | At least 44 px wide.
- [ ] N4-13 | PW 390 | Work feature rows, board card titles, settings rows | At least 44 px high.
- [ ] 1024 | PW | 18 page and width pairs | No sideways scroll.
- [ ] UH08 / UH09 | PW 390 | Key result panel | Back and 44 px controls; row buttons visible without hover.
- [ ] UM10 | PW 390 | Open the phone More sheet | Search, members, bell, workspaces, account; Esc returns focus to More.

## 11. Chat, home, shell

- [ ] N4-12 | Neo | First paint of `/chat` | Six skeleton rows in the sidebar, not blank.
- [ ] N4-19 | Neo | Chat title with a long name | Title keeps its room; the search box shrinks first.
- [ ] UK05 | Neo | Hover a long channel name | Tooltip shows the full name.
- [ ] UM03 | Neo | Delete a chat message | Toast "Message deleted" with Undo.
- [ ] N4-09 | Neo | Home header | One 14 px muted line (owner call if it stays 16 px).
- [ ] N4-10 | Neo | Home "Slipping" rows | Date column does not move with the owner cell.
- [ ] 191 | Neo | Home first paint | Section skeletons show before data.
- [ ] Palette | Neo | Ctrl+K | "Go to" group, Recent group, at most 5 actions.
- [ ] UL03 / UG03 | Neo | Esc inside a field in a panel | The field keeps its own Esc; Esc on the panel body closes it and returns focus.

## Count

Checklist rows: 112. Rows with a GAPS id and no new build: UL22, UL23, UH19, UF02 are the leftover unknowns and are marked above.
