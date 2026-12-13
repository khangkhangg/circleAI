# Cross-screen patterns for section F

2026-12-03, round 2, after the 3 critics of section F. Section F covers `Portfolio.md`, `Objectives.md`, `Insights.md` and `ProjectHome-F.md`. New facts are in `FACTS-F.md`. It applies rule 33 and rulings D96 and D172 to D216, and keeps D33, D76, D77, D89, D117, D147 and D158. Section 7 lists every line in earlier specs that this section changes. Answers to the critics are in `response/`.

## 1. The objects

| Object | Has | Does not have | Made by |
| --- | --- | --- | --- |
| Objective | Name, owner, a period (1 quarter or 1 year), "Visible to", its key results, and for a quarter objective the year objective it serves or none | A status field, a percent of its own, a team | Owner or admin |
| Key result | Name, owner, unit (number, percent, money, or done and not done), start, target, actual, and how the actual is set. After its period is closed: "Achieved" or "Missed" (D172) | A status field, a weight, key results of its own | Owner or admin |
| Check-in | 1 typed value of a key result, with who, when and an optional note | | The key result's owner |
| "Serves" | A link from 1 project to 1 objective. A project may have several in a period (D180) | A weight | Owner, admin, or that project's lead |

1. **A key result is the metric.** The owner asked to "measure key metrics for each quarter and annually". A key result already holds a start, a target and an actual, so a metric as a second record would hold the same 3 numbers twice (rule 8).
2. **Objectives sit at company level only.** CircleAI has no team object. An objective has an owner, and the "Mine" switch shows 1 person's objectives.
3. **A quarter serves a year.** A quarter objective may name 1 year objective. A year key result is typed, counted, or the sum of its quarter key results.
4. **An objective has no percent.** It reads "1 of 2 key results on track". Google averages scores from 0.0 to 1.0 (https://www.whatmatters.com/faqs/okr-meaning-definition-example, fetched). An average of 68% of a money target and 0% of a hiring target means nothing (rule 18).
5. **"Serves" is the only link between a project and an objective (D179).** "Counts from" is a source line inside 1 key result and links nothing. Counts use distinct projects, so "3 of 4 projects serve an objective" adds up when Meridian serves 2. When a key result is set to count from a project that does not serve its objective, a C56 line offers the link with 1 button: "Lumen brand refresh does not serve this objective.", "Link it". So nobody links twice by hand.

## 2. How a key result gets its actual, its pace and its state

| How the actual is set | Who or what | Sample |
| --- | --- | --- |
| Typed | The owner edits the "Actual" cell in the row. Each value is a check-in (D177) | Invoiced in Q4, $122,400, typed by Hana on Mon 30 Nov |
| Counted: tasks done in a project | Arithmetic, as on the project home | Lumen brand refresh tasks done, 20 of 24 |
| Counted: tasks done in a milestone | Arithmetic | M3 Booking flow tasks done, 14 of 22 |
| Counted: milestones done by their date in a project | Arithmetic | Lumen: 2 of 3 |
| Sum of its quarter key results | Arithmetic, for a year | Invoiced in 2027 |

No model writes an actual, a share or a state, and no model reads value, cost, ROI or a money key result (D190).

**A counted target is live (D178).** The target is the source's total today, and the panel says "Target: all tasks of M3 Booking flow, 22 today". When the total grows, the row gets the line "Total grew from 22 to 24, so the share is 58%, not 64%." for 7 days, and "History" keeps that day. The bar shows the true share, 58%, and is never drawn shorter without that line (D211).

Share is actual minus start, over target minus start, from 0% to 100%. Pace is the share of the period that is gone: 70% on Thu 3 Dec. The expected value is the target times that share, rounded down (D194).

| State | Rule | Shown as |
| --- | --- | --- |
| Not started | The period has not begun. This holds for a counted key result too (D196) | C12 "Not started", with "Starts Fri 1 Jan 2027" |
| No value yet | Typed, and nobody typed a value (D176). It is never "At risk" | C12 with the to-do icon and the words "No value yet" |
| On track | Typed, any unit: the actual is at or over the expected value (D194, D214). Counted: the source is "On track". Any typed key result before day 14 of its period (D176) | C12 "On track" |
| At risk | Typed, any unit: the actual is under the expected value. "Invoiced in Q4" at $122,400 against $125,217 is at risk. Counted: the source is "At risk" (D33, D89) | C12 "At risk", with the reason beside it: "$122,400 of $180,000. $125,217 was expected by today." |
| Reached | The actual is at or past the target | C12 "Done". It counts as on track in every headline |
| Achieved, Missed | Set when a person closes the period (D172): at or past the target, or not | C12 with the done icon and "Achieved", or the close icon and "Missed" in `--text-2` |

A counted key result takes its source's state, so the Objectives page never says "On track" about M3 while the project home says "At risk". Nobody picks a state. A project gets no pace rule (D187).

**Closing a period (D172).** After the last day, the page of that period has the primary button "Close quarter" for owners and admins. It opens a C20 dialog with 1 row per key result: the last value, a field to correct it, and the word it will end as. "Close Q4 2026" stores the words and makes the page read only. "Reopen" is in the More menu for 14 days. A year closes in the same way.

## 3. Value and ROI

| Field | Kind | Who types it | Sample |
| --- | --- | --- | --- |
| Why it matters | 1 line of text, 120 letters | The project's lead, owner, admin | "First healthcare client. A launch on time brings the phase 2 contract." |
| Value | Money | Owner, admin | $240,000 |
| Cost | Money | Owner, admin | $150,000 |
| Expected ROI | Computed: value minus cost, over cost, in whole percents | Nobody | 60% |
| Rank | A place among the projects | Owner, admin | 1 of 4 |

"ROI" is the owner's own word (rule 33). The column header reads "ROI". The foot of the list and the panel say "Expected ROI is value minus cost, over cost. Both numbers were typed, so this is a plan." The panel adds who typed them and when.

A studio like Harbor & Finch types the fee as the value and the planned cost as the cost. CircleAI has no time sheet, so it does not compute a cost.

A team that does not track money types nothing. Then no screen has a money column, row or button, and nothing shows "$0". The rank and the key results still say what a project is worth.

## 4. Rules first, AI second (rules 4, 5, 29, D76, D158)

Every screen in this section works with the AI off. The Insights page is the one home of rule checks across projects, since D158 cut the 4 "Rule checks" of the assistant. The period menu governs every rule (D201): a rule reads the projects whose dates touch the period and the objectives of that period.

| # | Section | Rule | Sentence |
| --- | --- | --- | --- |
| 1 | Problems | A project is "At risk" (D33, D89) | "Meridian patient portal is at risk" |
| 2 | Problems | A typed key result is "At risk" | "People hired is behind" |
| 3 | Problems | A project's due date has passed and tasks are open | "Lumen brand refresh is 3 days late" |
| 4 | Improvements | A project serves no objective, while the period has at least 1 objective. Skipped when it serves one the reader may not see (D174), and after "Needs none" | "Q1 planning serves no objective" |
| 5 | Improvements | An objective has no project | "Hire for a fourth project has no project" |
| 6 | Improvements | A typed key result has no new value for 14 days, or no value at all after day 14 | "Engineer interviews held has no new value for 17 days" |
| 7 | Improvements | An objective has no key result, or a key result has no target | |
| 8 | Improvements | A project has no lead or no due date | |
| 9 | Due soon | A project is due in 14 days or fewer and has open tasks. A plain line, not a state (D187) | "Lumen brand refresh is due in 8 days", "8 days left, 4 tasks open" |

A counted key result that is at risk is 1 line in the row of its project, so 1 cause shows once.

| What the AI adds | Applied or proposed | Source shown |
| --- | --- | --- |
| A cause line under a problem | A line. It changes nothing | The task or quote, from that 1 project's memory |
| A new value for a typed key result | A C56 suggestion line (`_cross-E2.md` section 3) on the key result, with 1 button for its owner. Not in the Inbox (D94) | The notes or tasks it counted |
| An objective for a project that serves none, or "No objective fits" | A C56 line with 1 button | The project's brief |
| Key results for a new objective | C16 rows in the objective's panel, from 1 project that the person picks | The doc it read |

The AI never types an actual, never links a project and never changes the rank (rule 4). A value that a person takes from a suggestion reads "Typed Thu 3 Dec by Hana Kimura, from an AI suggestion" (rule 5). Round 1 let the AI propose a rank order. That is cut, because D181 makes a rank change 1 move by 1 person.

**Memory stays in 1 project (D77).** No model reads 2 projects in 1 call. An AI line comes from 1 project's memory and shows only to a reader who can open its sources, checked at that moment (D147). A reader who may not open Hiring, such as Daniel or Tomás, gets no AI line from it and no line that names it (D195, D209). Maya, Priya and Hana are its invited members.

## 5. Who sees what (rules 2, 19, 28, D173, D174, D197)

"Lead" means the lead of the project in that row. It is not a workspace role.

| Thing | Owner or admin | Lead of that project | Member who can open the project | Guest |
| --- | --- | --- | --- | --- |
| See the project's row, in the list and the timeline | Yes | Yes | Yes | No |
| See its rank, as a place among the projects they may open (D181) | Yes | Yes | Yes | No |
| Change the rank | Yes | No | No | No |
| Link the project to an objective | Yes | Own project | No | No |
| See "Why it matters" (D197) | Yes | Own project | No | No |
| Edit "Why it matters" | Yes | Own project | No | No |
| See value, cost and ROI in the list | Yes | No | No | No |
| See value, cost and ROI in the panel and on the project home | Yes | Own project | No | No |
| Type value and cost | Yes | No | No | No |

| Thing | Owner or admin | Any other member | Guest |
| --- | --- | --- | --- |
| See an objective "Visible to: Everyone" with its key results and check-ins | Yes | Yes | No |
| See an objective "Visible to: Owners and admins" | Yes | No | No |
| See a key result whose unit is money | Yes | No | No |
| Make, edit, close or delete an objective. Pick the owner of an objective or a key result | Yes | No | No |
| Type the value of a key result | Yes | Yes, when they are its owner | No |
| See an Insights row | Yes | Yes, when they may see the thing it is about | No |
| Press the button of an Insights row | Yes | Yes, when the tables above let them do that step. Otherwise the row reads "Waiting for Hana Kimura" (D193) | No |

1. **Money follows the account role (D173).** "Leads and admins" is gone from every spec. A money key result shows to owners and admins only, whatever its objective says. So a lead of 1 small project cannot read the studio's income.
2. **Counts are "for you".** Priya reads "2 of 4 key results on track". A project the reader cannot open is in no row, no count and no objective's project list.
3. **A hidden objective never leaks (D174).** It is in no count, no sum, no mention list, no comment feed, no palette result and no activity line for a reader who may not see it, and its address shows the no-access state with no name. The owner menu of a hidden objective or key result lists only people who may see it. A comment on it can mention only those people. A year key result that sums a hidden key result is hidden too. A quarter objective's "Serves" line is not drawn when the year objective is hidden.
4. **A project that serves only hidden objectives** reads "Not shown to you" in `--text-2` for that reader, never "No objective" (D210). It counts as serving, and rule 4 skips it. A project that serves 1 visible and 1 hidden objective shows the visible name only.
5. A guest gets none of this section. A text written "For: Lukas Brandt" never holds an objective or a money figure (D159).
6. A change to a value, a cost or "Visible to" adds 1 row to the audit log. Money is in no activity feed.
7. The data map of `PrivacySettings.md` gains 2 rows (D190): "Objectives and check-ins", read by the people in the tables above, kept on this server. "Project value and cost", read by owners, admins and the project's lead, kept on this server, with the line "No model reads value, cost or ROI."
8. D127 gives owners and admins a list of every project with its lead. That list stays on "Privacy and data", where area E2 put it. The Projects page shows a reader only the projects they may open, an owner included, so that its counts and ranks follow 1 rule.

## 6. Parts to add to `COMPONENTS.md`

Section F has C70 to C74 (D198). C56 is the suggestion line of area E2. Row heights below are measured (`FACTS-F.md` section 8).

| Icon | Paths inside the wrapper |
| --- | --- |
| objective | `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>` |
| improve | `<path d="M5 19L19 5"/><path d="M9 5h10v10"/>` |

Every list in this section has `role="treegrid"` or `role="grid"` on its container, `role="row"` on each row and `role="gridcell"` on each cell (D201).

### C70 Project row

A C7 row for 1 project. It has no padding above and below, so a row with 1 line is 41 px and a row with 2 lines is 69 px, and 49 and 77 px on touch. Line 2 holds the reason of "At risk", or the "days left" line of D187.

```html
<div role="row" aria-selected="false" tabindex="-1" style="min-height:var(--row-h);padding:0 var(--s-3);display:grid;grid-template-columns:44px 1fr 216px 168px 96px 104px 44px 96px 56px;align-items:center;gap:0 var(--s-3);border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text);cursor:pointer">
  <span role="gridcell"><button aria-label="Rank 1 of 4. Change rank" aria-haspopup="menu" style="width:44px;height:var(--row-h);margin-left:calc(-1 * var(--s-3));border:1px solid var(--border-strong);border-radius:var(--r-control);background:transparent;color:var(--text);font:inherit;font-variant-numeric:var(--num);cursor:pointer">1</button></span>
  <span role="gridcell" style="min-width:0"><a href="#" tabindex="-1" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:var(--w-medium);color:var(--text);text-decoration:none">Meridian patient portal</a></span>
  <span role="gridcell" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Deliver on the promised dates <span style="color:var(--text-2)">and 1 more</span></span>
  <span role="gridcell"><!-- C14 with width:72px: 41 of 76 --></span>
  <span role="gridcell"><!-- C12 badge: At risk --></span>
  <span role="gridcell" style="font-variant-numeric:var(--num)">12 Feb 2027</span>
  <span role="gridcell"><!-- C11 Avatar MO, aria-label "Lead: Maya Okafor" --></span>
  <span role="gridcell" style="text-align:right;font-variant-numeric:var(--num)">$240,000</span>
  <span role="gridcell" style="text-align:right;font-variant-numeric:var(--num)">60%</span>
  <span role="gridcell" style="grid-column:2 / -1;padding-bottom:var(--s-2);font-size:var(--t-small);line-height:var(--lh-small);color:var(--text-2)">2 tasks overdue and 1 blocked in M3 Booking flow, and a date change is proposed</span>
</div>
```

| Usable width | `grid-template-columns` | Name | What moves |
| --- | --- | --- | --- |
| 1132, owner or admin | `44px 1fr 216px 168px 96px 104px 44px 96px 56px` | 188 px | |
| 1132, others, or "Hide amounts" on | `44px 1fr 216px 168px 96px 104px 44px` | 364 px | No money cells |
| 716 and 692 | `44px 1fr 88px 96px 104px` | 312 and 288 px | The bar hides and "41 of 76" stays. "Serves", the lead and the money are in the panel. Line 2 holds only the reason or the "days left" line, which is 473 px against 600 px or more |
| 512 | `44px 1fr 96px` | 324 px | Count and due date join line 2: "41 of 76, due 12 Feb 2027". The reason wraps under it, so the row is 97 px on touch |

| State | Look |
| --- | --- |
| Reader cannot set the rank, or the list is sorted or grouped | The number is plain text in `--text-2`, with no button and no edge |
| No objective | The cell reads "No objective" in `--text-2` |
| Serves only objectives the reader may not see | "Not shown to you" in `--text-2` (D174) |
| No value | The cell reads "Not set" in `--text-2`. "ROI" is empty |
| On track, due in 14 days or fewer | Line 2 reads "8 days left, 4 tasks open" |
| Open in the panel | As C7 |

The rank button has a visible edge, so a mouse user can tell it is a button.

### C71 Key result row

A tree grid row at level 2 under an objective row (D86 keys). The "Actual" cell of a typed key result is a button that turns into a number field (D177).

```html
<div role="row" aria-level="2" tabindex="-1" style="min-height:var(--row-h);padding:0 var(--s-3) 0 calc(var(--s-3) + 24px);display:grid;grid-template-columns:1fr 200px 176px 96px 140px 44px;align-items:center;gap:0 var(--s-3);border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text);cursor:pointer">
  <span role="gridcell" style="min-width:0;min-height:var(--row-h);display:flex;align-items:center"><a href="#" tabindex="-1" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text);text-decoration:none">People hired</a></span>
  <span role="gridcell"><button aria-label="Actual: 0 of 2. Type a new value" style="height:var(--control-h);min-width:44px;margin-left:calc(-1 * var(--s-2));padding:0 var(--s-2);border:1px solid var(--border-strong);border-radius:var(--r-control);background:var(--surface);color:var(--text);font:inherit;font-variant-numeric:var(--num);cursor:text">0</button> of 2</span>
  <span role="gridcell"><!-- C72: 0%, pace 70% --></span>
  <span role="gridcell"><!-- C12 badge: At risk --></span>
  <span role="gridcell" style="font-size:var(--t-small);color:var(--text-2)">Typed Mon 23 Nov</span>
  <span role="gridcell"><!-- C11 Avatar HK --></span>
  <span role="gridcell" style="grid-column:1 / -1;padding-bottom:var(--s-2);font-size:var(--t-small);line-height:var(--lh-small);color:var(--text-2)">0 of 2. 1 was expected by today.</span>
</div>
```

| Usable width | `grid-template-columns` | Name | Line 2, always drawn below 1132 (D175) |
| --- | --- | --- | --- |
| 1132 | `1fr 200px 176px 96px 140px 44px` | 368 px | Only the reason of "At risk" |
| 716 and 692 | `1fr 96px 176px 96px` | 264 and 240 px | "Typed Mon 23 Nov by Hana Kimura." then the reason. The bar and its pace mark stay |
| 512 | `1fr 96px 96px` | 248 px | The same line, with the share in words first: "0%, pace 70%." |

The "Set by" cell reads "Typed Tue 24 Nov", "From M3 Booking flow", "Sum of quarters", or "Typed Thu 3 Dec, from an AI suggestion". A counted row's source is a link. A reader who is not the owner sees the actual as plain text. An objective row is a C9 header at level 1 with the objective icon, the name in weight 600, "1 of 2 on track", its projects, the owner's avatar, a 44 px "+" button and a More button.

### C72 Pace bar

C14 with 1 mark for the pace. Every key result has the mark, counted ones too.

```html
<div style="display:flex;align-items:center;gap:var(--s-3);font:var(--t-body)/var(--lh-body) var(--font);font-variant-numeric:var(--num);color:var(--text)">
  <div role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="68" aria-label="Invoiced in Q4: 68% of target. 70% of the quarter is gone" style="position:relative;width:96px;height:var(--s-2);box-sizing:border-box;border:1px solid var(--border-strong);border-radius:var(--r-full);background:var(--hover);flex:none">
    <div style="width:68%;height:100%;border-radius:var(--r-full);background:var(--text)"></div>
    <span aria-hidden="true" style="position:absolute;left:70%;top:-5px;width:2px;height:calc(var(--s-2) + 8px);background:var(--text);box-shadow:0 0 0 1px var(--bg)"></span>
  </div>
  68%
</div>
```

The mark is a 2 px line in `--text` with a 1 px ring in `--bg`, so it shows inside the fill and beside its end. It stands 4 px above and below the track. The side panel says it in words: "Pace today: 70%. Expected by today: $125,217."

### C73 Insight row

```html
<div role="row" tabindex="-1" style="min-height:var(--row-h);padding:0 var(--s-3);display:grid;grid-template-columns:24px 1fr 44px auto;align-items:center;gap:0 var(--s-3);border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text)">
  <span role="gridcell" style="color:var(--warn);display:inline-flex"><!-- alert icon --></span>
  <span role="gridcell" style="min-height:var(--row-h);display:flex;align-items:center"><a href="#" tabindex="-1" style="font-weight:var(--w-medium);color:var(--text);text-decoration:none">People hired is behind</a></span>
  <span role="gridcell"><!-- C11 Avatar HK --></span>
  <span role="gridcell"><!-- C1 secondary: Add a value --></span>
  <span role="gridcell" style="grid-column:2 / -1;padding-bottom:var(--s-2);font-size:var(--t-small);line-height:var(--lh-small);color:var(--text-2);font-variant-numeric:var(--num)">0 of 2. 1 was expected by today. Its project Hiring is on track by its tasks, 2 of 8.</span>
</div>
```

The container is `role="grid"`. A problem has the alert icon in `--warn`. An improvement has the improve icon and a "Due soon" row has the calendar icon, both in `--text-2`. The section title carries the kind in words. A row may hold 1 C56 line under line 2. When the reader may not press the button, the cell holds "Waiting for Hana Kimura" in `--text-2`. Beside the panel the template is `24px 1fr auto`, and the owner's name joins line 2.

### C74 Project timeline row

C45 with a project bar. The strip holds a bar from the start to the due date, `--s-2` high, filled to the done share, with the count after it.

```html
<div role="row" tabindex="-1" style="min-height:var(--row-h);display:grid;grid-template-columns:44px 280px 1fr;align-items:center;border-bottom:1px solid var(--border);font:var(--t-body)/var(--lh-body) var(--font);color:var(--text);cursor:pointer">
  <span role="gridcell" style="text-align:center;color:var(--text-2);font-variant-numeric:var(--num)">1</span>
  <span role="gridcell" style="padding:0 var(--s-3);min-width:0">
    <span style="display:flex;align-items:center;gap:var(--s-2);min-height:var(--row-h)"><a href="#" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:var(--w-medium);color:var(--text);text-decoration:none">Meridian patient portal</a><!-- C12 badge: At risk, flex:none --></span>
    <span style="display:block;padding-bottom:var(--s-2);font-size:var(--t-small);line-height:var(--lh-small);color:var(--text-2)">M3 Booking flow, Fri 18 Dec, at risk. Proposed Tue 22 Dec.</span>
  </span>
  <span role="gridcell" style="position:relative;height:100%">
    <span role="img" aria-label="Mon 19 Oct to Fri 12 Feb 2027. 41 of 76 tasks done" style="position:absolute;left:16px;top:50%;width:585px;height:var(--s-2);margin-top:calc(-1 * var(--s-1));box-sizing:border-box;border:1px solid var(--border-strong);border-radius:var(--r-full);background:var(--hover);overflow:hidden"><span style="display:block;width:54%;height:100%;background:var(--text)"></span></span>
    <span aria-hidden="true" style="position:absolute;left:calc(16px + 300px - 6px);top:50%;width:var(--s-3);height:var(--s-3);margin-top:calc(-1 * var(--s-3) / 2);background:var(--text);transform:rotate(45deg)"></span>
    <span aria-hidden="true" style="position:absolute;left:calc(16px + 300px - 6px);top:2px;color:var(--warn);display:inline-flex"><!-- alert icon at 12px --></span>
    <span style="position:absolute;left:calc(16px + 585px + 12px);top:50%;transform:translateY(-50%);font-variant-numeric:var(--num);white-space:nowrap">41 of 76</span>
  </span>
</div>
```

| Mark | Drawn as | Second signal (rule 17, D183) |
| --- | --- | --- |
| Milestone | A 12 px filled diamond in `--text` on the bar | |
| Milestone at risk or late | The same diamond, with the 12 px alert icon above it in `--warn` or `--danger` | The icon is a shape, and line 2 of the name cell says it in words |
| Proposed date | The hollow diamond of C45, drawn 16 px above the bar with a 1 px stem down to it | Line 2 says "Proposed Tue 22 Dec" |

Two marks never overlap. When 2 marks are closer than 12 px, the later one moves up as the proposed mark does. At 2 px a day M3 and the proposed mark are 8 px apart, and the proposed mark is already 1 row up. With the panel open the name column is 200 px and the strip scrolls sideways under its date line.

The row is the 1 target. No bar and no mark can be dragged. Dates change in the project (D44), and the timeline is read only in version 1 (D213).

### Changes to existing parts

| Part | Change |
| --- | --- |
| C10a | A second use at workspace level: "Projects", "Objectives", "Insights 3". The count is the reader's problems, stored and counted again when a source changes |
| C12 | 3 new words, all with an icon: "No value yet", "Achieved", "Missed" |
| C14 | The variant C72 |
| C19 | 2 new labels: "Project" and "Key result" |
| C25 | The sidebar word "Projects" opens the Projects page. In the rail the "Projects" icon opens the page for every role (D216), and a chevron beside it lays the sidebar over the content |
| C28 | "Go to" gains "Projects" and "Insights" for members, and "Objectives" when the reader may see 1. "Do" gains "New objective" for owners and admins |
| C56 (area E2) | 3 new uses: the AI lines of section 4, the "Link it" line of section 1, and "Count its tasks" in `Objectives.md` |

## 7. Changes outside section F's files, for the lead

I did not edit these files. Each row is 1 change that another area must make.

| # | File | Owner | Change to make | Ruling |
| --- | --- | --- | --- | --- |
| 1 | `Shell.md` section 3, row 5 | B | The word "Projects" over the project names becomes a link to the Projects page. It adds no row. A guest keeps a plain label | D96 |
| 2 | `Shell.md` section 5 | B | In the rail the "Projects" icon opens the Projects page for every role. A chevron beside it lays the project list over the content | D216 |
| 3 | `Shell.md` section 7 | B | With 500 projects, "All projects" opens the Projects page, not the palette | D96 |
| 4 | `Shell.md` section 5, C28 | B | "Go to" gains "Projects" and "Insights" for members, and "Objectives" when the reader may see 1. "Do" gains "New objective" for owners and admins | D201 |
| 5 | Shell boards | B | Sidebars for Maya, Priya and Hana keep Hiring. A board that draws a sidebar for Daniel or Tomás drops the Hiring row | D209 |
| 6 | `_cross-B.md` section 3 | B | 3 new rows for the primary button: Projects "New project". Objectives "New objective", or "Close quarter" on an ended period. Insights none | D172 |
| 7 | `ProjectHome.md` section 3, row 1 | B | The line with the link "Scope: 6 in, 3 out, 2 changed" gains a second link, "Serves: Deliver on the promised dates" | D96 |
| 8 | `ProjectHome.md` section 3 | B | A seventh and last section, "Objectives and value". Sections 1 to 6 keep their numbers, so no line reference changes | D192, D200 |
| 9 | `_cross-A.md` section 4 | A | Add the 16 rows of section 5 above to the role table | D173 |
| 10 | `_cross-A.md` section 5 | A | What a guest sees gains: no objective, no value, no rank, no Projects page | D173 |
| 11 | `Create.md` part A, row 7 | E2 | The row "left free for section F" becomes 1 C7 row with a C4 menu, "Serves", with "None" marked. Draw it only when the maker may link and the current quarter has an objective they may see | D96, D201 |
| 12 | `Templates.md` and `FACTS-E2.md` section 6 | E2 | A sixth kind, "Objective", with the 5 presets of `Objectives.md` section 3. The count of 27 templates becomes 32 | D188 |
| 13 | `FACTS-E2.md` section 2 | E2 | Hiring is "Invited people only": Maya Okafor, Priya Nair, Hana Kimura | D195, D209 |
| 14 | `Activity.md` | B | 2 new line kinds: "Hana Kimura linked this project to the objective Deliver on the promised dates" and "moved this project to rank 1". A line about an objective shows only to readers who may see it. No money | D174 |
| 15 | `PrivacySettings.md` section 3 | C | 3 new audit row kinds: changed a project's value or cost, changed who can see an objective, closed a period | D172, D173 |
| 16 | `PrivacySettings.md` section 4 | C | 2 new data map rows: "Objectives and check-ins" and "Project value and cost", the second with "No model reads value, cost or ROI." | D190 |
| 17 | `Assistant.md` section 12 | E3 | No change to make. "Rule checks" were cut by D158, and Insights holds the rule checks across projects | D199 |
| 18 | `COMPONENTS.md` | B | Add C70 to C74, the icons "objective" and "improve", the 3 new C12 words, and the changes to C10a, C19, C25 and C28 of section 6 | D198 |
| 19 | `FACTS-C.md` section 4 or the board notes | C | Hana's sidebar reads "My tasks 10" on her boards (`FACTS-F.md` section 1). No earlier file states a number for her, so this is a new fact and not a correction | D209 |

Nothing in `Work.md`, `WorkViews.md`, `FeaturePage.md`, `TaskPage.md`, `Inbox.md`, `MyTasks.md`, `ProjectMemory.md` or the capture specs changes. No Inbox count changes, because every suggestion here is a line and not a decision (D94). The phone keeps its 3 entries (D22).

## 8. Out of the way for a team that wants no objectives

1. The sidebar gains no row.
2. The page link "Objectives" is not drawn while the workspace has no objective (D201). An owner or admin makes the first one with "Set objectives" in the More menu of the Projects page, or "New objective" in the palette.
3. Until then the Projects page has no "Serves" column, no key result line and no "By objective" switch.
4. Rules 2 and 4 to 7 need an objective, so nothing says "serves no objective" to a team with none.
5. The page link "Insights" is drawn only when the reader has at least 1 row (D212). A team with nothing late and no objectives sees 1 page, "Projects", and no row of links.
6. "Needs none" on an improvement hides it for that project for good.
7. The project home adds 1 link and 1 section only where there is something to show, and no button that asks for a value.
8. Onboarding has no step about objectives.

## 9. Research outside the study files

| Claim | Source | How read |
| --- | --- | --- |
| An initiative groups projects, has an owner and a target date. "Health" comes from the latest update. The page names no numeric target. Whether project progress rolls up into an initiative is not something I checked | https://linear.app/docs/initiatives | Fetched in round 1 |
| 3 to 5 key results per objective. Google scores each from 0.0 to 1.0 and averages them. A cycle is "typically a quarter". Andy Grove graded yes or no | https://www.whatmatters.com/faqs/okr-meaning-definition-example | Fetched in round 1. The yes or no grading supports "Achieved" and "Missed" |
| Plans show work across projects and are "only available as part of Jira Cloud Premium and Enterprise" | https://support.atlassian.com/jira-software-cloud/docs/what-is-advanced-roadmaps/ | Fetched in round 1 |
| Orbit has Cycles with a first and last day and progress counts | `research/04-orbit-ui.md`, line 179 | Read by the critic. A cycle is a time box of tasks and not a goal (D191) |
| Goal progress can be automatic from sub-goals, projects or tasks. Status is "On track", "At risk" or "Off track" | https://help.asana.com/s/article/progress-status-and-connecting-work-to-goals | Search result only |
| A portfolio list shows owner, priority, status, due date and progress. Its timeline shows milestones and no tasks | https://help.asana.com/s/article/portfolio-views | Search result only |
| A goal's owner picks the status. Progress does not roll up from linked Jira work | https://support.atlassian.com/platform-experiences/docs/use-goal-status-to-track-objectives-and-key-results | Search result only |
| A key result has a start and a target value. Expected progress is spread evenly over the time frame | https://support.perdoo.com/en/articles/4898961-understand-how-progress-is-calculated-for-okrs | Search result. The fetch returned 404 |
| An OKR set-up is 3 linked databases, and a rollup averages the key results | https://www.notion.com/help/guides/how-to-create-okrs | Search result only |

I fetched no new page in round 2.

## 10. Not verified

- No board was built. Page heights are sums of measured row heights and token heights.
- I drew C70, C71 and C73 in headless Edge and measured them at 1132, 716, 692 and 512 px, with a mouse and with touch sizes. I did not draw C72 or C74, so the pace mark and the timeline marks are plans.
- Asana, Atlassian Goals, Perdoo and Notion are known from search results only. No claim about them rests on a page I read. No claim rests on ClickUp or Productboard.
- Whether a rival has a value field was not checked on any page. The claim is now "the 2 studied rivals have no objective, key result or value field" (D191), from studies 04 and 05.
- Whether Orbit can store a rank or a value on a project was not checked. All new fields live in the CircleAI service.
- Day 14 and the 14-day rule for an old value are choices with no user test behind them.
- A straight-line pace is wrong for income that lands late in a quarter. Under D214 "Invoiced in Q4" is "At risk" while it is $2,817, or 2% of its target, short. The reason line shows both numbers so a person can judge.
- `FACTS-E3.md` section 8, which the AI line of P1 uses, was written before D158. I did not check it again.

## 11. Questions for the lead

The 7 questions of round 2 are ruled.

| Question | Ruling | Applied in |
| --- | --- | --- |
| Hiring in Maya's sidebar | D209: Maya, Priya and Hana are invited. Maya opens 4 projects | `FACTS-F.md` sections 1, 3 and 6, and every per-reader line |
| The bar when a total grows | D211: the true share, with the line | Section 2 |
| "Not shown to you" | D210: accepted | Section 5 |
| When "Insights" is drawn | D212: only with a row | Section 8 |
| Drag on the timeline | D213: read only in version 1 | C74 |
| Money and the expected value | D214: the same rule. "Invoiced in Q4" is "At risk" | Section 2, `FACTS-F.md` sections 3 and 6 |
| A public line beside "Why it matters" | D215: none in version 1 | No change |

One point is left. Under D214 a money key result that is 2% short reads "At risk" beside one that is 50% short. The reason line shows both numbers, and Insights orders by the size of the gap. If the owner finds that too loud, a floor for the gap is the fix.
