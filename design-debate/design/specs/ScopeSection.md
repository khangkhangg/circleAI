# Scope section, project home

## Diagnosis

- The 3 columns have 2, 6 and 3 rows of 2 heights, so they end unevenly.
- "Changed" sits beside "In scope" and "Out of scope" as if it were a third kind of scope.
- SMS reminders and insurance card upload each appear twice in the section.
- The changed lines carry no mark in their own list, so you match names by eye.
- "Out of scope" drops "phase 2", which separates a delay from a refusal.

## Research

- [Linear](https://linear.app/docs/project-graph) graphs scope over time as a gray line.
- [Jira](https://confluence.atlassian.com/display/JIRASOFTWARECLOUD/Burnup+Chart), [Aha!](https://www.aha.io/blog/introducing-the-burnup-chart-to-track-the-impact-of-scope-creep) and [Shortcut](https://www.shortcut.com/help/epics/epics-overview) chart scope changes too.
- [Basecamp's Shape Up](https://basecamp.com/shapeup/3.5-chapter-14) marks optional work with `~` on the line itself.
- [Asana](https://asana.com/resources/project-scope) and [Notion](https://www.notion.com/use-case/project-management/scope-statement) advise written in-scope and out-of-scope lists.

Not verified: Productboard, the [Confluence project poster](https://www.atlassian.com/software/confluence/templates/project-poster) scope layout, Notion table layouts and Basecamp's no-go display. No product was tried live, and the Jira and Shortcut points come from search summaries.

## Options

A. One list, changes marked on the line.

```
Scope   6 in, 3 out, 2 changed since kickoff    Scope and changes
In scope 6
 Booking
 SMS reminders          Added Tue 24 Nov      [Meridian weekly sync]
 ...4 more
Out of scope 3
 Insurance card upload  Phase 2, Tue 1 Dec    [Lukas, 10:35]
 Billing
 Telehealth video
```

B. Two columns, changes marked on the line.

```
In scope 6                    | Out of scope 3
 Booking                      |  Insurance card upload
 SMS reminders                |  Phase 2, Tue 1 Dec [quote]
 Added Tue 24 Nov [quote]     |  Billing
 ...4 more                    |  Telehealth video
```

C. Changes first, full list folded.

```
Scope   6 in, 3 out
 Tue 1 Dec    Insurance card upload moved to phase 2   [quote]
 Tue 24 Nov   SMS reminders added                      [quote]
 > All 9 lines
```

## Recommendation

Build A. Each item appears once, its change and proof sit beside it, and unequal group sizes stop mattering. It is about 160 px taller than today (my estimate).

B is shorter but stays uneven, and its quotes crowd narrow columns. C is shortest but hides what is in scope behind a click.

## Layout

- The header uses C31, and rows use C7 in a `1fr 220px 220px` grid.
- Lines keep their order, and changed lines get no colour.
- The top link "Scope: 6 in, 3 out, 2 changed" still jumps here.

## Controls

| Control | Result | Who |
| --- | --- | --- |
| Row | Opens the C19 panel with history, proof and comments | Everyone, guest comments unconfirmed |
| Quote chip | Opens C15 proof | Readers allowed that meeting |
| "Scope and changes" | Opens the existing doc | Members |
| "Add scope line" (last row) | Adds a name, In or Out | Lead, owner, admin |
| Panel "Move out" or "Move in" | Moves the line, with an optional note such as "Phase 2" | Lead, owner, admin |
| Panel "Rename", "Remove" | Edits or removes the line, with Undo | Lead, owner, admin |

"Edit scope" in the More menu jumps to this section. The panel controls are new and need your approval.

## States

- Members read and comment. With a change waiting, the line shows "Proposed, waits for Maya Okafor".
- The lead sees the same badge. Accept and Decline stay in "Needs a decision", so the page keeps 1 primary button (D44).
- After acceptance, the existing change receipt appears, and the line moves groups.
- Guests see lines and dates. Quote chips appear only for permitted meetings, and note names are plain text (D37, D45). They get no doc link, edits or pending changes.
- With AI off, the lead edits by hand, and the line reads "Moved by Maya Okafor, Tue 1 Dec". There are no new proposals, and old proofs stay (D145).
- An empty project shows "No scope lines yet" and "Add scope line". Members and guests get no button.
- With kickoff lines waiting, the lead sees "Scope from Meridian kickoff, 8 lines" and "Accept all 8" (D25).
- Empty groups read "Nothing is in scope yet" or "Nothing is ruled out yet".
- While loading, show skeleton rows. On failure, show "Scope did not load" and "Try again".
- At 1024 with the panel closed (716 px), use `1fr 180px 200px`. With it open (512 px), notes and chips wrap under the name. Rows and chips have 44 px targets.

## Open points

- "Since the last meeting" still repeats the insurance decision. Keep it, because that section records meetings, unless the owner wants each fact once per page.
- Members have no "Propose change" button, so without AI they ask in a comment.
