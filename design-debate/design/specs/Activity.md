# Activity

New in round 2 (D35). Parts are from `design/COMPONENTS.md`. Facts are from `FACTS-B.md` sections 6 and 10. Roles follow `_cross-A.md` section 4. It is the fourth page of a project and the 1 feed that rule 11 asks for.

1. **Who.** Maya opens it before a client call to see what changed since the last one, on a laptop or an iPad. Priya opens it to find who changed a task. The one decision is "did anything change that I did not expect".

2. **First screenful.** Lines from the newest back, grouped by day, with the marker "Since the last meeting" at Tue 1 Dec, 10:42. Everything above the marker is new since the team last spoke. A feed is rows by nature, and Orbit's Activity (`ipad-07-activity.png`) is the same form.

3. **Sections in order.**

| # | Section | Job | Part | Words on screen |
| --- | --- | --- | --- | --- |
| 1 | Header | Project links | C10a | "Home", "Tasks", "Notes", "Activity" |
| 2 | Filter line | Narrow by kind | C10b, with no counts | "All", "Decisions", "By AI", "Comments" |
| 3 | Feed | Read what changed | C9 day headers, C29 lines | "Wed 2 Dec", "Tue 1 Dec", then lines such as "Daniel Reyes marked 'Booking form validation' done", "15:40" |
| 4 | Marker | Split new from old | A `--border-strong` line with a caption | "Since the last meeting, Tue 1 Dec, 10:42" |
| 5 | Panel | See the record a line is about | C19 | The task, milestone, note or decision |

The page has no primary button, because it is for reading.

These chips carry no counts. The feed has no end, so a count would be the count of what has loaded, which is not a fact about the project.

A line names the record, never "a task". Orbit's rows read "A task was assigned to you" with no task name (`ipad-07-activity.png`).

A line made by the AI starts with the C13 badge in place of an avatar, and several changes from 1 meeting fold into 1 line, "AI added 4 tasks from Meridian weekly sync", which opens to 4 lines. Each of those has a quote chip.

A decision line shows the decision in full and its chip, such as "SMS reminders go out 24 hours before the appointment", "Maya, 10:10".

Left out: a diff view, "Mark all read", unread dots, a date picker and export. What a person must act on is in the Inbox, and this page is the record.

4. **Controls.**

| Control | Type | Changes | Default |
| --- | --- | --- | --- |
| Filter chips | Chips, 1 on | Which kinds show | All |
| Line | Row | Opens the record in C19 | Closed |
| Fold | Chevron on a folded AI line | Shows its lines | Closed |
| Undo | Quiet button on a line of an AI change | Reverses it. 1 click, because the item is on screen (D4) | Owner and lead, until a person edits or finishes the task (D18) |
| Restore | Quiet button on an "Undone" or "Declined" line | Brings it back | Declined items for 30 days (D18) |
| Quote chip | Chip | Opens the proof in the panel | |

5. **Interactions.** The page opens at the top. Older days load as the reader scrolls. `Enter` on a line opens the panel. The "Decisions" chip is where "All decisions" on the project home leads.

| Usable width | Line template | What hides |
| --- | --- | --- |
| 1132 and 716 (panel closed) | `24px 1fr 64px`, which is avatar or badge, sentence, time | Nothing |
| 692 and 512 (panel open) | same | Nothing. The sentence wraps to 2 lines |

6. **State boards.** `activity-default-1440`, `activity-default-1024`, `activity-panel-1440` (the folded AI line open, item 1 in the panel), `activity-panel-1024`, `activity-decisions` (the 3 decisions of Tue 1 Dec and the 2 of Tue 24 Nov), `activity-undone` (line "Priya Nair undid 'Fix the timezone bug in slot picker'" with "Restore"), `activity-private` (Tomás's view: "AI added 2 tasks from a private 1:1", no chip), `activity-empty` (C24: "Nothing has happened yet", "Changes to tasks, dates, scope and notes show here."), `activity-filter-empty` ("No comments yet."), `activity-loading`, `activity-error`.

A guest has no Activity page, so there is no guest board (D11). There is no phone board (D22).

7. **Edge cases.** One line shows under 1 day header. A day with 500 lines folds lines of the same kind by the same person, as in "Priya Nair marked 12 tasks done". A long task name is cut in the middle of the sentence so that the verb stays. With text 40 percent longer, sentences wrap to 2 lines.

A reader sees a line only if they may see its record. A private voice memo is in its author's feed only (D38), and a 1:1 shows to others as "from a private 1:1" (D12).

8. **Data.** The 13 lines and the marker are in `FACTS-B.md` section 10. The decision times are in `FACTS.md` and `FACTS-C.md`.

9. **Rival row.** Orbit: `ipad-07-activity.png`. Paca: `activity-diff-dialog.png`. Orbit's Activity is my notifications, with "All", "Unread" and "Mentions". Paca has a project feed of every change, and each task line offers "View diff" and "Revert" (study 05 section 6).

CircleAI is better in 2 ways. A line names its record and, for an AI change, shows the words that caused it. The marker answers "what changed since we last met", which neither rival has.

Paca is better in 2 ways. It shows a diff of what changed in a text, and it reverts any change by any person, where CircleAI undoes AI changes and a person's own accept or decline (D20, D36).

10. **Rejected.** The feed at the foot of the project home, as round 1 had it, because it repeated the sections above it. A bell with unread counts, because the Inbox is the 1 place for what needs a person (D16).

11. **Backend.**

From the base app: its activity records for tasks, docs, comments and members (Orbit has task activity and comments, study 04 section 4).

From the CircleAI service: lines for recordings, names confirmed, AI changes, proposals, decisions, scope and milestone date changes, undo and restore, with the time the last meeting ended. The page merges the 2 by time, and each side filters by the reader.
