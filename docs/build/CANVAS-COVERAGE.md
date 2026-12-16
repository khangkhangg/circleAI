# Canvas coverage (Neo verifier)

One row per board. Live screen means the page in the app on the Pi (`http://localhost:5275`, Maya, Meridian). Owner: builder means a code difference, data means the Pi lacks the data. Details of each difference are in `CANVAS-DIFF.md` ("Recheck at fe75dd2") and `UI-TEST.md` rows 114 to 124 and 150 to 154.

Neo cannot open `file:` URLs, so a board with no picture in `shots-pi/canvas/after/` is judged from its `.dc.html` text only (marked "text"). Ask the Playwright agent for pictures to judge layout.

| Board | Live screen | Checked at | Verdict | Differences | Owner |
| --- | --- | --- | --- | --- | --- |
| Tasks-table-1440 | Project, Work, List | fe75dd2 | match | Same content as Work-list-1440 (text). Done milestones green and shown, "+" touches the count | builder |
| Tasks-table-panel-1440, -1024, Tasks-table-1024 | Work, List, task panel | not checked | - | No picture | - |
| Tasks-timeline-months-1440 | Work, Timeline, Month | fe75dd2 | match | See the timeline sections of CANVAS-DIFF.md | - |
| Work-list-1440 | Work, List | fe75dd2 | match | Row 116 | builder |
| Work-board-1440 | Work, Board | fe75dd2 | partly | Row 121 | builder |
| Home-value-panel-1440 | Home, "Details" panel | fe75dd2 (row 151) | partly (text) | The panel lists a "Serves" toggle per objective, board has "Objectives and value" and a key results list. Value, Cost, Return are separate fields without "(planned)" text. No Save and Cancel pair seen. Needs a Playwright picture | builder |
| Portfolio-timeline-improved-1440, -1024 | Projects, Timeline | 9b1da82 | partly (text, no picture) | Chip row, "+N more", avatar and "Showing N of M" now work (rows 152, 154 closed) | - |
| Portfolio-timeline-objectives-picker-1440 | Projects, picker | 9b1da82 | partly (text) | Row 153: no "N selected", "N of M match", "Done", or project counts | builder |
| Portfolio-timeline-improved-1440 (picture) | Projects, Timeline | 1633b84 | partly | Row 155 | builder |
| Portfolio-timeline-objectives-all-1440 | Projects, "+N more" | 1633b84 | partly | Row 158 | builder |
| Portfolio-timeline-hover-card-1440 | Projects | d6c7667 (live6 pictures) | match | Row 156 closed | - |
| Portfolio-timeline-click-panel-1440 | Projects, bar click | 5dcc650 (Neo) | match | "and 6 more" late rows; proposed-date block needs seed S1 | builder, data |
| Portfolio-timeline-click-panel-1024 | Projects, bar click | not judged at 5dcc650 | - | Needs a Playwright picture on 5dcc650 | - |
| Inbox-default-1440 | Inbox | 5dcc650 | match | Row 163 | - |
| Portfolio-timeline-click-modal-1440 | Projects | d6c7667 | no | Not reachable (row 157) | builder |
| Portfolio-timeline-objectives-picker-1440 | Projects, picker | live6 picture | match | Row 153: pinned No objective row not seen | - |
| Tasks-table-panel-1440 | Work, List, task panel | 5dcc650 | match | Row 159 closed (quote block is data) | - |
| Connect-default-1440 and the other Connect boards | Settings | 1633b84 | no | Row 160 (page missing) | builder |
| Ask-answer, Ask-panel | Ask | not checked | - | Pi has no model | data |
| Home-guest-1024, Tasks-guest-1024, Note-guest-1440, Home-no-access-1024 | Guest page | d6c7667 | not tested | Row 161: needs a share | - |
| Notes-list-default-1440 | Project, Notes | fe75dd2 | match | Row 115 | builder |
| Notes-activity-default-1440 | Project, Activity | fe75dd2 | match | Row 114 | builder |
| Note-default-1440 | Note page | fe75dd2 | partly | Row 119 | builder |
| Record-default-1440 | Record panel | fe75dd2 | partly | Row 120 | builder |
| Templates-1440 | Settings, Templates | fe75dd2 | match | Row 118 | builder |
| Objectives-default-1440 | Objectives | fe75dd2 | match | Row 122 | builder |
| Insights-default-1440 | Insights | fe75dd2 | match | Row 122 | builder |
| Decisions-project-1440 | Project, Decisions | fe75dd2 | partly | Row 118 | builder |
| Context-default-1440 | Project, Context | fe75dd2 | match | Row 117 | builder |
| Memory-default-1440 | Project, Memory | fe75dd2 | match | Row 122 | builder |
| Ask-ai-off-1440 | Project, Ask, no model | fe75dd2 | partly | Row 123 | builder |
| Scope-list-1440 | Project Home, Scope | fe75dd2 | judged on Home | No own page | - |
| Tasks-mytasks, TaskPage, Feature-default, Home-default-1440, Setup-privacy, Portfolio and Roadmap timelines | see CANVAS-DIFF.md | e4d343d to fe75dd2 | see file | - | - |
| Ask answer, Ask panel, Connect (8), guest and no-access boards, all other families in the "Boards not compared" table of CANVAS-DIFF.md | - | not checked | - | Next in order | - |

## Next 10 unjudged boards (Neo is 1528 wide, so only 1440-class boards)

1. Decisions-all-1440. 2. Create-project-1440. 3. Create-palette-1440. 4. Portfolio-default-1440 (List view). 5. Portfolio-by-objective-1440. 6. Shell-default-1440. 7. Note-speakers-1440 (needs seed S2). 8. Roadmap-open-feature-1440 (needs seed S3). 9. Setup-privacy-default-1440 recheck. 10. Home-default-1440 recheck. The 1024, 768 and 390 boards need Playwright pictures: ask a210e7c8c5fe872ac for live6 pictures of Shell, Home, TaskPage, Work, Notes, Decisions, Context, Memory, Insights, Objectives, Templates and Scope at 1024.

## Seed steps for the Playwright agent (test account, app UI or API only)

- S1, proposal on a project: in a "PW seed" project with a milestone and two tasks, record or upload a test note, then in the note edit a proposed date so Inbox shows "Move M3 ... from ... to ...". Needed for the click panel Proposed date block and Review proposed date button.
- S2, unconfirmed speakers: upload a test recording into a "PW seed" project and stop before "Confirm names". Needed for Note-speakers-1440.
- S3, a feature with done tasks: in "PW seed", create a feature, add 3 tasks, mark 2 done. Needed for Roadmap-open-feature.
- S4, second member: invite a second test member (own email on the test domain) and accept as that member. Needed for member views, Mentions and the Lead avatar row.
- S5, lead: set a lead on "PW seed" so the Projects row and hover card show Lead.
- S6, model: the Pi has no language model, so Ask answer, Ask panel and AI-on boards stay unjudged. Owner decision.
- S7, share: create one share link on "PW seed" only, copy its guest URL into docs/build/shots-pi/canvas/ as text, and screenshot the guest Home, Tasks and Note pages and a no-access page.

## Judged at 5dcc650 (pictures from Playwright)

- Click panel 1024: partly, UI-TEST 164.
- Note-speakers-1440: partly, UI-TEST 165.
- Roadmap-open-feature-1440: partly, data, UI-TEST 166.
- Decisions-all-1440: partly, UI-TEST 167.
- Create-project-1440: partly, UI-TEST 168.
- Next: Create-palette, Portfolio list and by-objective, Shell-default, Home-default.
- Create-palette (180), Portfolio list (181), by-objective (182), Home-default (183): judged at 5dcc650.
- iPad and first-paint pictures read one by one: UI-TEST 171 to 179.
- Next: Shell-default, Setup-privacy, tablet and phone widths of Decisions, Context, Memory, Insights, Objectives.
