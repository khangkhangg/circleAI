# Response to the critique of `ProjectHome.md`

Section B designer, 2026-12-03. 13 items: 10 accepted, 0 rejected, 0 countered, 3 kept with no objection.

| # | Objection | Answer | What changed |
| --- | --- | --- | --- |
| 1 | No rule says when a project is "At risk" | ACCEPT (D33) | The rule is in point 3, as D33 words it. The reason stands beside the word. Nobody sets the word by hand, which differs from the critic's "Set by Maya" option and from Linear. After "Accept change" the badge stays "At risk", because 2 tasks are still overdue. |
| 2 | The same fact shows up to 4 times | ACCEPT | The page has 6 sections. "Decisions" is merged into "Since the last meeting", which holds 3 decision rows and 2 done-task rows and no counts. Each fact below the status block appears once. |
| 3 | Scope is below the first screenful | ACCEPT | The status block has a third line, the link "Scope: 6 in, 3 out, 2 changed", which jumps to the section. |
| 4 | It does not fit 768 px while recording | ACCEPT | Done milestones fold into 1 group, "Done 2". My sum at 1024 is 620 px, or 676 px with the recording bar. The board `home-recording-1024` is added. Safari's bars were not measured. |
| 5 | The panel leaves 64 px for a milestone name | ACCEPT (D40, D31) | Point 5 has a width table. Under 700 px the bar hides and the count stays, so a name gets 344 or 164 px, and the scope lists stack. The board `home-panel-1024` is added. |
| 6 | 3 leaks to the guest | ACCEPT (D11, D37) | The guest gets counts and the launch date with no overdue sentence, decisions only from meetings he spoke in, and a plain-text note name in the proof. "View as guest" is in "More". |
| 7 | No state for a new project | ACCEPT (D19, D25) | Boards `home-no-milestones` (primary "Add milestone"), `home-scope-proposed` ("Accept all 8") and `home-hosted-empty` are added. |
| 8 | No way back after 10 seconds | ACCEPT (D36) | The accepted row stays with "Undo" until she leaves the page. The milestone panel keeps "Undo change" in its date history. |
| 9 | Which decisions show in month 4 | ACCEPT | Section 6 shows the 3 newest, and "All decisions" opens `Activity.md` with the "Decisions" chip. |
| 10 | "All activity" has no page | ACCEPT (D35) | `Activity.md` is written. |
| 11 | Section 3 is third | KEEP | No change. |
| 12 | Counts first, no model-written paragraph | KEEP | No change. |
| 13 | Rows replace stat cards | KEEP | No change. |

The backend note is applied: scope lines, decisions and date history are records in the CircleAI service, joined to Orbit's milestones by ID (D39).

## Still in dispute

1. The guest's badge. D33 wants the reason beside "At risk", and D37 hides overdue work from a guest. The spec shows Lukas no reason sentence. Should he see "At risk" with "A date change is proposed" only?
