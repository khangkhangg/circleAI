# Response to the critique of `COMPONENTS.md`

Section B designer, 2026-12-03. 18 items: 15 accepted, 0 rejected, 1 countered, 2 kept with no objection.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | The rail's 6 px dot says nothing | ACCEPT | In the rail the Inbox icon carries "3" or "9+" in 12 px text on a `--surface` pill with a `--border-strong` edge. Only the Inbox gets it. D31 also means the rail shows only while a panel is open. |
| 2 | The AI badge is cut with a long title | ACCEPT | In C7 the title is its own cell with an ellipsis, and badges sit after it in `flex:none` cells. |
| 3 | `role="row"` outside a grid, nested buttons, 76 tab stops | ACCEPT | C7 is a `role="grid"` with rows and grid cells, 1 tab stop and arrow keys. The title is the row's link. Buttons in a row are cells, not nested. |
| 4 | "Blocked" has no word for sighted touch users | ACCEPT (D32) | A blocked row shows the "Blocked" badge after the title, and an overdue row its badge. The status icon is now C43, a 44 px button whose menu has the 4 words. |
| 5 | A person's accept has no Undo after 10 seconds | ACCEPT (D36, D18) | The collapsed C16 row keeps "Undo" until the reader leaves the page. C15 has the state "Accepted by Maya Okafor, 3 Dec" with "Undo". A declined item goes to the "Declined" list for 30 days. |
| 6 | C15 lacks the private 1:1, guest and draft states | ACCEPT (D12, D11, D37, D15) | C15 has 5 new states: "From a private 1:1" with nothing else, the guest state with a plain-text note name, "Guest, any other item", "Draft, waiting for names" with "This is me", and "Undo no longer offered". C12 has "Draft, waiting for names". |
| 7 | "Undo" is used for 3 acts | COUNTER | D36 rules that "Undo" is the word for reversing an AI change and for a person's own accept or decline, and sections A and C use it on applied items. So C15 keeps "Undo", and I did not rename it "Remove task". The other 2 uses are fixed: the toast and the undone state say "Restore", a hand-made task is removed with "Delete", and a line under the button says "Undo removes this task." or "Undo sets the date back to 18 Dec." Rule 7 in section 0 states the 3 words. |
| 8 | Nobody else sees that a recording runs | ACCEPT (D13) | C23 has the recording notice, "Maya is recording Meridian weekly sync", with the red dot, for members of that meeting. C17 points to it. |
| 9 | No hosted text for the privacy line | ACCEPT (D41) | C18 has 3 texts. Hosted reads "Hosted by CircleAI in [REGION]. Models run on CircleAI servers." Every role sees the line. |
| 10 | The "on" chip differs by colour only | ACCEPT | The chip that is on has a check icon. Chips that are off have a `--border-strong` edge. |
| 11 | Tabs used for 3 pages | ACCEPT | C10a "Project links" is a `nav` of links with `aria-current="page"`. C10 stays for panels on 1 page. The task views became C44. |
| 12 | "A word ending in ing" is an English rule | ACCEPT | Rule 4 says "the progress form of the verb in the reader's language". |
| 13 | A bar at 0 looks like no bar | ACCEPT | The C14 track has a 1 px `--border-strong` edge. |
| 14 | Names in an avatar stack are unreachable on touch | ACCEPT, as the critic's CUT | The stack is gone. A cell reads "5 people" or up to 2 first names. An avatar alone carries `aria-label`, and the panel shows the name. |
| 15 | The iPad keyboard covers the palette list | ACCEPT | The list height follows the visible viewport. I did not measure the keyboard. `Shell.md` has the board `shell-palette-ipad-keyboard`. |
| 16 | C39 and C36 disagree with D22 | ACCEPT (D22) | C39 has 3 entries, "Inbox", "Record", "My tasks". "Record" is a 56 px circle that rises 16 px above the bar. C36 no longer has a 72 px button. |
| 17 | Section 9, where parts come from | KEEP | The table gained rows for C43, C44, C45, C41 and C42. |
| 18 | C5 and C20 | KEEP | No change. |

## Added for other sections

- C41 Share dialog and C42 Invite people dialog (`_cross-A.md` needs list).
- C33 states "This is me", "Suggested from the series" and "1 outside speaker" (D15, D23, D2).
- C45 Timeline row (D34).
- C12 words "Started", "Not started", "On track", "New", "Accepted", "Declined", "Undone".

## Still in dispute

1. Item 7. Is "Undo" with the line "Undo removes this task." clear enough, or should the button on an AI-made task read "Remove task"?
