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
| Portfolio-timeline-click-panel-1440, -1024 | Projects, bar click | d6c7667 (Neo and live6 pictures) | partly | Rows 157, 162 (1024: chart squeezed to about 100 px) | builder |
| Portfolio-timeline-click-modal-1440 | Projects | d6c7667 | no | Not reachable (row 157) | builder |
| Portfolio-timeline-objectives-picker-1440 | Projects, picker | live6 picture | match | Row 153: pinned No objective row not seen | - |
| Tasks-table-panel-1440 | Work, List, task panel | d6c7667 | partly | Row 159 (title first now, fields one column) | builder |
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
