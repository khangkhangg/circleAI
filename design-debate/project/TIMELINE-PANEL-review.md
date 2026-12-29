# Timeline panel review, 26 Dec 2026

Live Pi build, tested with Playwright (`e2e/playwright/zz-tlpanel.spec.js`, own data "UX test 2026-12-26 tlpanel", archived after). Pictures and `measure.json` are in `docs/build/shots-pi/2026-12-26-tlpanel/`. Source is `base/apps/web/src/features/circleai/work/ItemPage.tsx` (ItemPage), opened from `WorkPage.tsx:513`.

## Root cause

The URL in the brief opens a feature, not a task. The task id `01a27d9d-...` is "PW sim Billing and invoices", a feature. ItemPage has two bodies: the task body (property rows, shared PropRow and pickers) and a `featurePage` body (`ItemPage.tsx:~500-525`). The panel header was moved to PanelShell, but the feature body still uses the old page layout: two `Field` boxes at fixed widths (`w-64`, `w-72`), a full-width progress bar, and a Breakdown list of 77 px rows. That is why it looks missed. Reviews in `PANELS-work.md` only measured a task panel.

The task panel opened from Timeline is the same component as from List and Board. It is on the shell, with the gaps below that come from the Timeline view.

## Findings

| ID | Picture | Walbox rule | Sev | One-line fix | file:line |
| --- | --- | --- | --- | --- | --- |
| P01 | real-timeline-1440 | Feature panel body must use the shared Property row (label 96, value right, 32 px rows, C13/C85), not `Field` boxes. Owner and Milestone use another look and spacing | high | Render the feature properties with the same PropRow list as a task | ItemPage.tsx:517-520 |
| P02 | real-timeline-1440 | Panel order: title, property rows, then sections (C13). Feature shows a status badge, progress bar, then Owner, then "Last open task due" free text, no rows for Status, Due, Priority, Labels | high | Put At risk and "n of m tasks" in rows, keep one column | ItemPage.tsx:502-516 |
| P03 | real-timeline-1440 | Breakdown rows are 77 px tall (C81 two-line rows 64 px or less), three items in one row, status ring, overdue chip, avatar and name, date, no hover action, whole row is a click target with no menu | high | Use the 40 px sub-task row (title, due chip, avatar only) with a "..." menu | ItemPage.tsx:482-490, 520-524 |
| P04 | real-timeline-390 | At 390 the Breakdown rows wrap to 3 lines (title, chips, date) and the date drops under the name. Progress text "10 of 10 tasks done" nearly touches the right edge | medium | Same row fix as P03, put the count under the bar | ItemPage.tsx:507-509 |
| P05 | real-timeline-1440 | Breakdown heading reads "Breakdown 0 open" when 10 of 10 are done, and the "Sub-tasks" section on tasks reads "0 of 1". Two section words for one thing, and a zero count is noise | medium | Show "10 of 10" ring like Sub-tasks, hide "0 open" | ItemPage.tsx:525 |
| P06 | timeline-1440 | Task title is 28 px, 600. PANELS-work and C3 say 24 px, clamp to 2 lines. Feature title is also 28 px | medium | `text-xl` (20) or the shell title size, one line clamp | ItemPage.tsx:463 |
| P07 | timeline-1440, list-1440 | Property rows are 36 px (row box 407x36, button 32). Rubric rows are 32 px | low | Drop row padding to 32 px | ItemPage.tsx:432-433 |
| P08 | comment-box | ":)" is plain text in the Comment box. Walbox says Font Awesome icons, no emoji. The button has 64x32 box, aria-label "Add emoji", wider than an icon button (36) | high | Use a smile icon button, 36 px (44 on touch) | ItemPage.tsx:182 |
| P09 | emoji-open | The quick emoji row (thumbs up, party, check, eyes, heart) is real colour emoji and it opens above the box, pushing the box down 36 px. Breaks "no emoji" (C29) and layout shift (C04) | high | Open as a popover with icons, or remove | ItemPage.tsx:175-181 |
| P10 | comment-box | Same ":)" and "Add emoji" pattern also exists in chat Composer and the custom status dialog, so it is not only ItemPage | medium | One shared `EmojiButton` with an icon | features/chat/components/composer/Composer.tsx, realtime/components/CustomStatusDialog.tsx |
| P11 | comment-box | Comment box is 375 px wide at 1440 and 326 px at 390 (C14 wants 300 px or more, passes). It is 38 px tall with a bottom row (emoji, clip, Comment) under it, 3 controls in a row | low | Move the clip and emoji inside the box edge | ItemPage.tsx:182-185 |
| P12 | timeline-1440 | No "n of m" and no J/K in the Timeline. The list panel shows "1 of 2" and J/K move rows. Timeline bars and rows have no `role="row" data-task-id`, so ids is empty (C07, C08, C12). Measured: J left the URL unchanged in Timeline | high | Add `role="row"` and `data-task-id` to the Timeline row labels | ItemPage.tsx:216, 577; timeline/TimelineRowLabel.tsx |
| P13 | timeline-1440 | Close on Esc returns focus to the row (`[role=row][data-task-id]`). In Timeline there is none, so focus is lost | medium | Same fix as P12 | ItemPage.tsx:227 |
| P14 | timeline-1440 | Breadcrumb shows "/ TASK-1" with the project name missing for about 2 s, then fills in. Crumb flicker and a stray leading slash | low | Hold the crumb until the project loads | ItemPage.tsx:587-590 |
| P15 | timeline-1024 | Panel is 400 px and sits over the timeline with no dim layer and no back button. Close X is the only way out (C38). The Timeline behind stays clickable, which opens another task | medium | Dim layer under 1280, or push the timeline | WorkPage.tsx:513 |
| P16 | timeline-1440 | Panel is 440 px and covers the right 440 px of the Timeline. The Today marker and the bars sit under the panel, so the task you opened is not visible on the chart | medium | Scroll the selected bar into view when the panel opens, or keep the width at 400 with the same rule as the shell | WorkPage.tsx:513, timeline/TaskTimeline.tsx |
| P17 | real-timeline-1440 | The task panel has no key hints on property rows. Keys S, A, P, L, Shift+D work (checked: Status, Owner, Priority, Labels, Due open their pickers), but the row only shows the hint in a tooltip. Feature panel has no keys at all | medium | Show the key on hover in the row, as PANELS-SYSTEM item 1 | ItemPage.tsx:353, 380, 395, 413 |
| P18 | key-l | Labels picker for a project with no labels shows "This project has no labels yet" and the field "New label name..." in grey (disabled look) while it is typeable. The Labels value button is empty, with two pale dots (loading skeleton) that stay on screen | medium | Show "No labels" text, make the input look active | ItemPage.tsx:400-415, LabelPicker |
| P19 | timeline-1440 | Skeleton while loading is a 6-row list with circles, the shape of a list, not of a task panel (title, rows). Header says "Task" and "Open full page" text, not the final header | low | Use a title and property-row skeleton, same header | ItemPage.tsx:286 |
| P20 | timeline-dark-1440 | Dark theme not verified. `emulateMedia` does not switch the app theme, the screenshot only shows loading | n/a | Check with the Settings theme switch | not tested |
| P21 | timeline-vi-1440 | Vietnamese labels not verified (needs the English-screen-text setting off). Title with "Đặt lịch khám" renders correctly | n/a | Check with the setting off | not tested |
| P22 | measure.json | Motion: only 0.17 s and 0.2 s transitions inside the panel. 0.2 s is not a Walbox token (75, 120, 170, 250). Easing includes `cubic-bezier(0.4, 0, 0.2, 1)` next to `(0.2, 0.75, 0.25, 1)` | low | Use the tokens | PanelShell.tsx:30, Button transition-colors |
| P23 | measure.json | Reduced motion: the panel animation and transition read `0s` (pass) | pass | none | none |
| P24 | measure.json | No horizontal scroll at 1440, 1024, 390 (scrollWidth equals clientWidth). No unnamed controls other than the hidden checkbox inputs of sub-tasks. Small targets: the sub-task checkbox is 20x20 at 390 (C37 wants 44) | medium | 44 px hit area on touch | components/work SubtaskRow |
| P25 | timeline-1440 | Task panel has Esc behaviour right: Esc in the title field cancels the edit and keeps the panel open (measured true), Esc closes the panel | pass | none | none |

## Top 10 (by impact)

1. P01 and P02: the feature body needs the shared property rows (the owner's panel).
2. P03 and P04: Breakdown rows too tall, 3 lines at 390.
3. P08, P09 and P10: ":)" text and the emoji row become icons, one shared component.
4. P12 and P13: Timeline rows need `role="row" data-task-id` so J, K, "n of m" and focus return work.
5. P06: title 24 px, one line.
6. P15 and P16: panel over the Timeline hides the bar, no dim layer at 1024.
7. P17: key hints on rows.
8. P18: empty labels state.
9. P05: "0 open" and the Breakdown heading.
10. P14 and P19: crumb and skeleton shape.

## What was not verified

Dark theme, Vietnamese strings, hover states, drag, the 768 px width, panel width drag and pin (the panel is fixed at 440 here), motion at 75 ms level, contrast pixel values, and whether the deployed Pi build equals the local commit 36bf452. Only the owner role was used. The Timeline bars all showed "arrow" markers for the tester's tasks because the dates sit off the visible month, so the bar-to-panel link was not tested for a task with a visible bar. Opened questions below.

## Open questions

1. Should the feature panel show the same rows as a task (Status, Owner, Due, Milestone) or a smaller set?
2. Should the Timeline panel push the chart instead of covering it?
3. Remove the quick emoji row, or keep it behind the smile icon?
