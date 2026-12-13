# Critique of ScopeSection.md

Build A only if scope lines get progress. Without progress, B answers "in or out" faster.

## Layouts, read by a lead in 10 seconds

| Layout | Reading | Verdict |
|---|---|---|
| A, one list | Changes sit on their lines, but Out sits below 6 In rows. It shows no progress. | KEEP, add progress |
| B, two columns | In and Out show at once. Uneven ends cost the reader nothing. | CHANGE, the fallback |
| C, changes first | What changed is instant, but what is in scope takes a click. | CUT |

## Progress per scope item

FACTS-B cannot supply it, because no task there names a scope line. FACTS-D section 4 can, since it says M3 and M4 features "map to the 6 scope lines".

| Scope line | Tasks done | State |
|---|---|---|
| Booking | 9 of 13 | At risk |
| Reschedule and cancel | 3 of 4 | |
| SMS reminders | 1 of 2 | |
| Patient records view | 0 of 7 | Blocked 1 |
| Secure messaging | 0 of 6 | Blocked 1 |
| Staff admin | 0 of 3 | |

These cover 35 of 76 tasks, so they do not add up to the project total. The service must store which features belong to each line. SMS and Reschedule repeat their Milestones rows.

## Findings

| Spec quote | Objection and evidence | Alternative | Severity, verdict |
|---|---|---|---|
| "[Meridian weekly sync]" | Rule 5 needs speaker and time. FACTS-B has them. | "Maya, 10:12" | High, CHANGE |
| "1fr 220px 220px" | The 2 columns are unnamed and mostly empty on 7 of 9 rows. | Progress, then change with quote | High, CHANGE |
| "Panel 'Rename', 'Remove'" | Remove erases the record that something was refused. Rule 14 bans invented controls. | Cut Remove. Keep Rename, because D25 makes new lines editable. | High, CUT Remove |
| "Move out" or "Move in", "optional note" | A hand move has no quote, so an empty note leaves no reason. | Require the note. Give the D97 receipt and Undo. | Medium, CHANGE |
| "Add scope line (last row)" | With 2 groups, "last row" and the In or Out choice are unclear. | One per group | Low, CHANGE |
| "guest comments unconfirmed" | D91 gives guests comments on owned tasks, not scope lines. | No guest comments | Medium, CUT |
| "The lead sees the same badge" | Maya would read that it waits for Maya. | "Waits for you" | Low, CHANGE |
| "With a change waiting, the line shows" | A proposed new item has no line yet. | Show it last in its group, marked "Proposed" | Medium, CHANGE |
| "At 1024" | D40 also needs 1440 with the panel open (692 px). | Give its columns | Medium, CHANGE |
| "changed lines get no colour" | Correct, if words carry the change. | "Added Tue 24 Nov" | KEEP |
| "Keep it, because that section records meetings" | The 2 sections answer different questions. | None | KEEP |
| "ask in a comment" | It adds no control. | None | KEEP |

Empty, loading, error and AI-off states are KEEP. The diagnosis matches the rendered board.

On the board, Scope starts near 1,155 px, below a 900 px screen. In the first 10 seconds, the lead gets only "Scope: 6 in, 3 out, 2 changed".
