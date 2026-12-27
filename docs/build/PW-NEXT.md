# PW-NEXT: rows one Playwright spec can check

Source: GAPS-STATUS-26-Dec.md. Only rows marked BUILT-UNSEEN or UNKNOWN. Needs one owner login, no second member, no real key. Rows that need a second member (U05, U11, U14, PROJECTS-PRIVATE 7 to 10), a real key (U04, U13, U17) or mail were left out. Rows with a bare id come from the status file's lists, so open GAPS.md for the exact wording before writing the check.

## Workload

| Id | Check | Spec to write |
| --- | --- | --- |
| WG01 | Overdue count on Home equals the Workload overdue count (20 against 9 today). | zz-count-agree |
| WG02 | Workload badge equals the number of rows it lists (220 against 213 today). | zz-count-agree |
| UM05 | The same word never shows two different numbers on one page (key results, Maya 1130%, pts). | zz-count-agree |
| UF01 | Over-capacity bar turns the over colour when load is above capacity. | zz-workload-bar |
| X03, X04, X11 | Rebalance says "Nobody is over capacity" only when true, and says why when it skips tasks. | zz-rebalance-copy |

## Sidebar and rail

| Id | Check | Spec to write |
| --- | --- | --- |
| f99695f 1, 2 | Sidebar shows no "0" flash on load and My tasks shows its count in the rail. | zz-sidebar-count |
| N2-03 | Pinned order holds and My tasks appears in the rail. | zz-sidebar-count |
| f99695f 13 | The rail shows no two purple P tiles. | zz-rail-tiles |
| N2-04 | Position of Switch workspace stays where the owner rules (assert it exists and is reachable). | zz-rail-tiles |

## Panels (Esc, focus, titles)

| Id | Check | Spec to write |
| --- | --- | --- |
| UG03, UM01, f99695f 5 | Esc closes Context, Workload member, task and objective panels and returns focus to the opener, not the page top. | zz-panel-esc |
| f99695f 3, UM08, UM09 | Ticket panel title is not clipped at 1024, and the panel has a "..." menu. | zz-ticket-panel-1024 |
| UM10, UF14 | Member panel rows show Next week and Later groups. | zz-member-panel |
| UI17 | Panel section heads are at least 14 px (rubric) or 12 px (board). | zz-panel-type |
| UM15 | Motion durations are 120, 200 or 320 ms, not the Walbox set. | zz-panel-type |

## Phone width (390 px)

| Id | Check | Spec to write |
| --- | --- | --- |
| UG11, UG12, UE13, UM07, UM10, UF13 | Status picker, sub-task checkbox and crumb meet 44 px targets; crumb is not cut to 11 characters. | zz-390-targets |
| UE01, UE02, UD21, UA10, UB01, UB02 | Cold load shows a skeleton first, with /statuses called once per page. | zz-cold-load |
| NF46, NF47 | Home and Tasks first load finish under 4 s with the shell drawn first. | zz-cold-load |

## Release and Record

| Id | Check | Spec to write |
| --- | --- | --- |
| RJ14, RJ16, RJ17, RJ18 | Release page has the Releases list, 390 sheets fit, Scope page has a primary button. | zz-release-flow |
| UD02, UF25, UF26, UF27, UF29 | Record go-anyway behaviour with waiting checks, toast and empty states. | zz-release-flow |
| Q03 | With release tracking off, /release shows "Release tracking is off" or redirects as the rule says. | zz-release-flow |

## Check-in and objectives

| Id | Check | Spec to write |
| --- | --- | --- |
| UH12, UH10, UF17 | Check-in cards stay short, a new objective lands in view, matrix shows status with a word. | zz-checkin-objectives |
| UC06 | A key result where lower is better has a direction field. | zz-checkin-objectives |
| UI11 | Check-in value accepts a comma as the decimal mark. | zz-checkin-objectives |

## Docs and first paint

| Id | Check | Spec to write |
| --- | --- | --- |
| DF3, DF4 | A table, mention, image and callout survive a save through RichField. | zz-richfield-save |
| UG08, UF20, f99695f 1 | First paint shows no wrong fact ("No labels", "Your load" jumping 56 px). | zz-first-paint-facts |
| UI12, UH14 | Same word, one number on one page (see UM05). | zz-count-agree |

## Settings

| Id | Check | Spec to write |
| --- | --- | --- |
| UG10 | A "Create more" toggle exists on the New task row. | zz-new-task-more |
| Ruling 21 | Chat, Docs, Views and the bell can be switched off in Settings then Features. Blocked until the owner rules, so check only that the toggles do not exist yet. | zz-features-toggle |
