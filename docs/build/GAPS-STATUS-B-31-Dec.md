# GAPS status, second half (GAPS.md line 4001 to 10225), 31 Dec

## Refresh 2 Jan 2027

Checked against the current working tree (includes unpushed work), not git HEAD. Code was only read, nothing was changed or run. Each row that changed is marked in its table: the Status cell is new and the Evidence cell ends with `2 Jan:` and the reason. Rows with no `2 Jan:` note keep their 31 Dec status and evidence. The old UNCLEAR status is now OPEN (needs Pi, browser, model key or a second person). BY DESIGN counts as WONT. NEEDS OWNER means the row waits for a decision, a key or an action only the owner can make.

Builders GB, GA2, GC1, GC2 and H1-H4 (1 Jan, in GAPS.md lines 10550 to 10720) found many rows already built. I re-checked each claim I used by reading the named file.

| Status | Before (31 Dec) | After (2 Jan) |
|---|---|---|
| DONE | 55 | 73 |
| PARTLY | 24 | 27 |
| OPEN | 56 | 26 |
| NEEDS OWNER | 0 | 10 |
| WONT | 5 | 4 |
| Rows counted | 140 | 140 |

Rows with a malformed status cell are not counted. The Top lists further down are from 31 Dec and are out of date. The open work is in `GAPS-REMAINING-2-Jan.md`.


Read-only check on HEAD e698eee. No browser, no Pi, no edits. Paths are under `base/apps/web/src/features/circleai` (shortened to `W/`) or `service/circleai` (shortened to `S/`).

## How much I really read

| Lines | How |
|---|---|
| 4001-5170, 6960-7119, 7798-7910, 9735-10225 | read in full |
| 8243-9740 (Builder batch sections) | read the first lines of each batch, then checked main code |
| 5171-6959, 7120-7797, 7910-8242, 8940-9735 (other Neo and Playwright rounds) | NOT read row by row. I used the headings and the later "Code-read settlement 27 Dec" table, which already settles most of them |

So the counts below are exact for the rows I list and a floor for the rest. Most mid-file rows were fixed and re-seen in later rounds, so they are not repeated here.

## Summary (31 Dec, before the refresh)

| Status | Rows listed |
|---|---|
| DONE (code and test found) | 52 |
| PARTLY | 14 |
| OPEN | 26 |
| WONT or BY DESIGN | 5 |
| UNCLEAR (needs the Pi) | 8 |

## 1. Quality, test and release (lines 4002-4172, 4358-4772, 4992-5155)

| Id | Title | Status | Evidence | Size, owner decision |
|---|---|---|---|---|
| 348-349 | Severity field, more relation types | DONE | `S/quality.py:72,243` (severity field and labels), relation types in 4088 passes | |
| 350-351 | Test plan and matrix templates | DONE | Test matrix, Risk register, Test plan in picker (RD01, RL14) | |
| 352-354 | Quality on Home, bugs KR count | DONE | `S/objectives.py:469-473` (`how == "bugs"`, `open_bugs`), `S/quality.py` | |
| 353 | Release gate with sign-off | DONE | `release/ReleasePage.tsx`, `release/ReleasePage.test.tsx:55,93,117` | |
| NF03, RC03 | Test matrix template empty or missing | DONE | RD01 pass, Q-specs pass | |
| NF45 | Matrix table runs past the edge | PARTLY | `features/docs/editor/DatabaseBlock.tsx:127` has `overflow-x-auto`, plain tables not shown | S, none |
| DF3 | Wide doc table squeezed | OPEN | database block scrolls, plain table block not found 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S, none |
| DF4 | RichField drops blocks | PARTLY | `W/components/RichField.tsx:56` opens from blocks, `:69` says Go side not done | M, Go change |
| DF5-DF7 | Go copy and export drop colour, page and database blocks | PARTLY | no colour handling found in `base/server/internal` outside asana import 2 Jan: collab/doc/blocknote.go handles backgroundColor and textColor; Go not compiled | M, none |
| DF1, DF2, DF8, DF9, DF10 | Docs width, full-width default, empty first paragraph, chips, MarkdownText | OPEN | PW44 and RD04 show Full width button exists, others not rechecked 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S each |
| HM01-HM06 | Project Home milestones, sizes, hierarchy | PARTLY | RD16 and RF04 show milestones expand and 2 s load, sizes still 5 | S, none |
| WB01-WB10 | Walbox slices (motion tokens, tick animation, one-line titles, tab pills, stat tiles, row chips, idle chip, palette chips, timeline pill, rail) | PARTLY | RD18-RD20, WB09 (7866), pills and chips seen. WB01, WB02, WB05, WB07 not shown as done | M, none |
| LQ1 | Project create 502 on key clash | DONE | `S/projects.py:78-81` handles 409 and 400/422 | |
| LQ2 | Quick add lost a line | DONE | zz-full2 5 rounds, none missing (5058) | |
| RC13, NF31, PW41, NF46 | Slow pages, many statuses calls | PARTLY | Server work in Builder batches AU, BM, CD, CG (portfolio copy, prefetch). Still 429 under load (N1) | L, none |
| RC14, PW28, UD01, NF63 | Quality 500 (no Sev, list cell) | DONE | `S/quality.py:13-15`, Q17-Q19, Q90 pass. No regression test for the list cell (4003 note) | S |
| RD12, RE04, RF02 | Severity label and field disagree | DONE | `S/quality.py:72`, RF02 pass | |
| RF03, RF08 | `label_ids` 422 toast on opening a Bug | DONE | RL16 not seen again, NF49 pass | |
| RL02, RH02, RI07 | Build number in gate title | DONE | RM04 pass | |
| RL04, RH08, RK12 | Blockers list has a Nudge button | NEEDS OWNER | no "Nudge" string in `W/release` 2 Jan: no Nudge in release; keep or drop is an owner call | S, owner: keep Nudge or drop |
| RJ01-RJ05 | Gate look vs board (detail lines, chips, links underlined, risk phrase) | PARTLY | detail lines and chips done (RH07, RK06), underline and risk phrase not shown | S |
| RJ06 | Past decision shows Evidence and Sign-offs | DONE | RK11 pass | |
| RJ07, RJ08, RK16 | Linked tasks look and menu order | PARTLY | six types in menu, board wants four, order differs | S, owner: 4 or 6 types |
| RJ10 | Test plan template has tables and subtitle | DONE | template still headings with bullets 2 Jan: docs/templates/qaTemplates.test.ts | S |
| RJ13 | Weekly summary shows in Inbox | DONE | `S/retention.py:91` calls `quality.weekly(db)`, job only, no Inbox item found 2 Jan: inbox/InboxPage.tsx draws quality-<project>-<week> row; inbox.py quality_notices | M, none |
| RJ14 | Release picker, Scope, Ship it | PARTLY | `S/releases.py`, `release/ReleaseScope.tsx:15,126`, status "shipped"; zz-release-scope 16 pass | S, live check |
| RJ15 | Release scope dialog | DONE | `ReleaseScope.tsx:22-35`, sign-off reset confirm works. No "52 in scope, 24 outside" line, no Sev3 toggle (UF27) 2 Jan: release/ReleaseScope.tsx shows scope and outside counts | S |
| RJ16 | Releases list page | DONE | `release/ReleasesPage.tsx:13`, `ReleasesPage.test.tsx:16,24` | |
| RJ17, RJ18 | 390 sheets for picker and scope | OPEN | `ReleaseScope.tsx:126` uses `phone-sheet`, never seen at 390 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S, Pi check |
| RJ09, BT01, RL11 | Bug page chip row | DONE | RH01 pass, RK18 pass | |
| RG04, RG04b | "on build None" | DONE | `S/portfolio.py:523-524` and `S/quality.py:349` guard the build | |
| RG05 | "What blocks" section | DONE | RL04 pass | |
| RG07, UD03, RK13, UF29, UF30 | Record go guard and grammar | DONE | `ReleasePage.tsx:147-172`, `ReleasePage.test.tsx:55,93,117` | |
| UD02 | Scope page add line | DONE | `home/ScopeSection.tsx:74,115`, `ScopeSection.test.tsx:56,58` | |
| UD05, UD04 | Home and Release at 390 wrap | OPEN | UD04 fixed in 98a231d, UD05 no note 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S, Pi check |
| UD06 | "Open Quality report" goes to /release | DONE | `home/QualityBlock.tsx:47,111` says Open Release | |
| UD07, UD08 | Matrix columns hidden, Open coverage same as Open matrix | DONE | no change found 2 Jan: docs/templates/matrix.ts, ReleasePage.test.tsx | M, none |
| UD12 | Required signers one box and Save | DONE | not changed 2 Jan: ReleasePage.tsx one picker and Save signers | S |
| UD16, UF25 | Empty Notes and Release lead action | DONE | `ReleaseScope.tsx:87`, `ReleaseScope.test.tsx:48` | |
| UD22, RH13, RI06 | Quality card flips without reload | PARTLY | RI06 flips after about 5 s | S |
| RL07 | Gate reads a matrix from any project | DONE | RI01, RI02 pass (matrix inside project) | |
| ST01 | Dedicated Quality kit page | WONT | card in project Fields is accepted (RH12, RI06) | owner |
| RK17, RL12 | Link picker search spins, "In QA" casing | DONE | RH04 pass; RK17 not seen again | |
| NF66 | Delete just-created objective sends pending id | DONE | zz-objectives-align 6/6 on 8f8a4e3 (5144) | |
| NF67, NF68, NF69, NF70 | Workload 504, Your load card, Accept and Decline 400, hand-over list empty | PARTLY | `workload/HelpInboxRow.tsx:20` now posts `{}`, test `HelpInboxRow.test.tsx:23`. NF70 (list from week entries) not checked | S |
| UF01-UF06, UF12, UF14 | Workload bars, rebalance reasons, 1024 rows, member panel | DONE | 7848-7850 pass, `S/workload.py:510-528`, `MemberPanel.test.tsx` | |
| UF02, UF18 | Home Team load vs Workload numbers, decimals | OPEN | no later line 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| UF07, UF11 | Rebalance and team row vs board | NEEDS OWNER | board has per-move cards, avatars, menu 2 Jan: how close to the board is an owner call | M, owner: how close to the board |
| UF08, UF09, UF10, UF13 | Workload header sentence, project filter, columns, 390 filters | OPEN | no fix noted | M |
| UF15-UF17 | Member panel inputs at rest, Esc twice, objectives matrix status dot | PARTLY | no fix noted (UF14 only) 2 Jan: UF15 done (MemberPanel border-transparent); UF16, UF17 not found | M |
| UF19, UF21, UF23 | Capacity focus, Ask for help list, duplicate request rows | OPEN | no fix noted | S |
| UF24 | Home shows launch date with none set | DONE | no fix noted 2 Jan: HomePage.tsx shows No launch date | S |
| UF31 | Date in task title rewritten | OPEN | no fix noted | S |
| NF69 | see above | | | |
| Q03 | /release with tracking off: Home or text | NEEDS OWNER | spec and app disagree 2 Jan: spec and app disagree; pick behaviour | S, owner: pick behaviour |

## 2. Objectives, My OKRs, Alignment, Projects header (lines 4181-4440, 9745-9825, 10188-10222)

| Id | Title | Status | Evidence | Size, owner decision |
|---|---|---|---|---|
| NF17-NF22, RC06-RC11, OP01-OP08 | Objectives keys, collapse kept, header, grid, palette item, panel rows | DONE | RD14, RC08-RC10, 8 of 8 zz-objectives-align (5144) | |
| C50 | Objectives h1 size | NEEDS OWNER | owner must choose which text is the title 2 Jan: owner picks the title text | S, owner |
| OP02 | At-risk headline clamp | DONE | RF06 and NF58 history 2 Jan: ObjectivesPage.tsx line-clamp-1 with title | S |
| A13, N2, N3 | Not aligned count cut at 200, 200 buttons | PARTLY | `planning/NotAligned.tsx:13` pages by 50 with Show more (`:77`). `AlignmentPage.tsx:91` says the name list is cut at 200, the count itself is the true total (10213 PASS) | S |
| A20, N4 | Alignment tree keyboard | DONE | `planning/AlignmentTree.tsx:99` arrows, 10213 PASS | |
| N5, N6, N8, N9, N11 | Panel overlay width, 390 header, card height, count line, two score measures | PARTLY | 10213 lists "Showing 27 / 416", panel width 1100-1280 shrinks tree 2 Jan: AlignmentPage.tsx count line done; panel width and score measures not | S each |
| B5 | "No objective" count in menu | OPEN | not rechecked after 9785 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| B3, N10 | Projects sticky block over 120 px | OPEN | 10147 finding 5: 196-390 px | M, none |
| B16, B17, N1 | 429 on cold load replaces whole page | PARTLY | `components/failure.test.tsx:15` shows busy toast text, full-screen error still seen at a032a32 (10150) | M, none |
| 10145 finding 3 | New objective vanishes on a failed write | DONE | no change found 2 Jan: ObjectivesPage.tsx optimistic remove | S |
| 10146 finding 4 | My OKRs says 0 before data | DONE | no change found, though e698eee note says "waits for data" 2 Jan: MyOkrsPage.tsx skeleton | S, check |
| 10149 finding 7 | Objectives: List and Timeline toggle, pace marker | PARTLY | `ObjectivesPage.tsx` has "Last check-in" and "Owners and admins" (`:57`), no Timeline, no pace marker 2 Jan: pace marker exists (components/okr.tsx PaceBar); List and Timeline toggle not found | L, owner: build the board parts or cut |
| 10153 finding 11 | At-risk line missing a space | OPEN | e698eee not seen on Pi 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| 10203 | 390 title column 100 px | OPEN | no fix noted | S |
| UC02, UC03, UC06, UC07 | KR edit saves on blur, check-in shows at once, direction field, add flow | PARTLY | UC06 (no "lower is better" field) has no fix 2 Jan: direction up or down is in planning/api.ts and KeyResultPanel draft; blur save not re-read | M, owner: direction field |
| UI07 | Objective menu: Copy link and Archive | DONE | Archive with confirm and Undo seen (10199), Copy link not 2 Jan: ObjectivePanel.tsx and FinalFinding.tsx have Copy link | S |
| N4-16 | KR in the address | DONE | `planning/ObjectivesPage.tsx:85-89`, `panelLinks.test.tsx` | |
| N4-02 | Work list under overlay panel at 1024 | OPEN | fix proposed at 7887, no later note | M |
| UI13, UE13, UM14 | 390 and 1024 touch size and shift | PARTLY | many fixed (batch V, Q), UI13 at 1024 failed on 7852 | M |

## 3. Docs, panels, shell and roles (lines 4239-4256, 4774-4990, 5157-5300)

| Id | Title | Status | Evidence | Size, owner decision |
|---|---|---|---|---|
| UB01, UB02, UE01, UE02, UD21, UC01 | Slow cold loads, skeleton | PARTLY | batches AU, BM, CD, CG. Still 14 s portfolio at 3ee03b0 (9797) | L, none |
| UB03 | Emoji in Add icon, Add cover | OPEN | not checked 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| UB04, UE23 | Saved or Saving at rest | PARTLY | `components/useAutosave.ts`, `useAutosave.test.tsx:5`. 7846 says "Saved" shows at rest | S |
| UB05-UB10 | Doc quote contrast, 10 px text, sidebar aria, tooltips, template ellipsis, callout slot | OPEN | UB07 `DocTreeItem.tsx:198` names "Add child page to X" so DONE for that row 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S each |
| UA01, UD10 | Panel close X off screen at 1024 and 390 | OPEN | `overlays.tsx:17` look fine, no live check 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S, Pi |
| UA02, UA03, UA05, UA06 | Work list columns with panel, property layout, headings, order | PARTLY | UG04 PANEL_HEADING 14 px done (6996), column loss at 1024 open (N4-02) | M |
| UA08, UA13 | Quick add stays open, one task count | DONE | commit 98a231d, `work/addRow.test.tsx` | |
| UA20 | @mention suggestions in a comment | OPEN | not rechecked 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| UE04, UE05 | Palette focus return, bolded match | PARTLY | not changed 2 Jan: UE05 bolded match done (CommandPalette highlightSegments); UE04 focus return not found | S |
| UE07, UE08 | `...` and "No date" at rest in All tasks, row opens a peek | OPEN | not changed | S |
| UE09, UE14, UE15 | h1 sizes, Settings two sidebars and shadows, Project access list | NEEDS OWNER | not changed 2 Jan: Settings layout is an owner call | M, owner: Settings layout |
| UE12 | Phone bottom bar | DONE | 7858 pass (5 items, More) | |
| UE16, UE17 | Inbox rows and bell count | OPEN | not changed | M |
| UE19 | Collapsed rail icons | DONE | commit 98a231d, 7868 pass | |
| UE22 | New task dialog Enter, Create more | DONE | `work/WorkPage.tsx`, `addRow.test.tsx` handle Enter and a counter. "Create more" hint missing (7889) 2 Jan: work/WorkPage.tsx Create more hint, addRow.test.tsx | S |
| UG01-UG10 | Panel overflow, Esc, headings, sub-task rows, keys | PARTLY | UG03, UG04, UG06, UG09 done and seen (6994-6998). UG05 sub-task assignee and due, UG07 crumb, UG08 label flash, UG10 Create more not shown as done | M |
| UE24, UE25, UE26 | Chat list cap, My tasks load, project panel Value | OPEN | timeouts, not retested 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |

## 4. Project panel, Notes and misc (lines 6960-7119, 7798-7910)

| Id | Title | Status | Evidence | Size, owner decision |
|---|---|---|---|---|
| PD02, PD05-PD08, PD14-PD18 | Project panel pieces | DONE | `planning/ProjectPanel.tsx`, `ProjectPanel.test.tsx` (7014-7024) | |
| PD11 | Focus ring on the two links | DONE | no ring at 7057 2 Jan: ProjectPanel.tsx focus-visible:shadow-focus | S |
| PD09, PD10 | Reserved People block, quiet Saved tick | PARTLY | 7058-7059 | S |
| PD19 | Project comment menu | DONE | `planning/Comments.tsx:21-26` edit and remove | |
| PD12, PD13 | 44 px link and phone title | OPEN | needs a touch device 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S, Pi |
| 354 | Open bugs KR | DONE | `S/objectives.py:469-473` | |
| 357 | Template task lands in first open milestone | BY DESIGN | `work/WorkPage.tsx:185,390` | |
| R6-04 | Workload cold 12 s | OPEN | no fix, later measure 17 s (7891) | M |
| R6-05, R6-06, R6-08 | KR title cut with panel, roadmap labels cut, feature label cut | OPEN | no fix and no recheck | S each |
| N4-08 | Untitled docs muted | DONE | 7847 FAIL 2 Jan: docs/components/DocTreeItem.tsx muted untitled | S |
| 7875 | Project delete from the panel has no Undo | DONE | not changed 2 Jan: ProjectPanel.tsx toast has Undo | S |
| 7874 | `/workload` and doc page tab titles | DONE | not changed 2 Jan: app/shell/useDocumentTitle.ts | S |
| 7877 | Import buttons look like plain text at 390 | DONE | not changed 2 Jan: import/ImportTasksCard.tsx outline variant | S |
| N5-03 | Insights retry after 10 s | DONE | Builder AC, `planning/InsightsPage.tsx`, `InsightsPage.test.tsx` | |
| N5-09 | Ticket row at 390 two-line title | PARTLY | `intake/ticketsPeek.test.tsx:71`; phone row still 85 px (7893) | S |

## 5. Voice (lines 9864-10100, 10156-10186)

| Id | Title | Status | Evidence | Size, owner decision |
|---|---|---|---|---|
| Voice 1 | No invented transcript with no model | DONE | "Not transcribed" seen at a032a32 (10165) | |
| Voice 2 | Real transcript and proposals | NEEDS OWNER | no model run yet. `service/circleai/voice.py`, `transcript.py` exist 2 Jan: needs the model and key | L, owner: pick the model and key |
| Voice 3, PV-3 | Audience radio, narrowest first, project search | DONE | `notes/UploadPage.tsx:10` (SearchPicker), 10161 pass. Picker search: 10163 FAIL on a032a32, fixed after in e698eee (commit text) | S, check on Pi |
| Voice 4, PV-2 | Audience chip on note and list | DONE | `notes/VisibilityChip.tsx`, 10166 pass | |
| Voice 5, PV-4 | Delete a note | DONE | 10184 pass. Make private or Move: OPEN | S |
| Voice 6, PV-5 | Consent reason line | DONE | 10164 pass | |
| Voice 7, PV-6 | Provider named on the page | DONE | e698eee "provider-aware privacy line" | |
| Voice 8 | Ask finds notes with no model | NEEDS OWNER | 9889, no model 2 Jan: needs the model and key | owner: model |
| Voice 9, 10152 | Ask microphone | PARTLY | `ask/AskPage.tsx` has no mic. `settings/VoiceSettingsPage.tsx:269` hides the setting until the mic exists 2 Jan: ask/AskMic.tsx exists and AskPage.tsx uses it; real microphone run not done | L, owner: build the mic or cut |
| Voice 11 | Player shows duration before Play | DONE | 10168 FAIL low 2 Jan: notes/AudioPlayer.tsx preload metadata | S |
| PV-1 | Sample chip per row | DONE | `notes/NotePage.tsx:43,152` SampleChip and banner | |
| PV-7, 10144 | Test with a sample | PARTLY | route `S/voice.py:172`, `VoiceSettingsPage.tsx:73`. 38 s then wrong message in a032a32, e698eee adds draft values | S, Pi check |
| 10143 | Card saves on click | DONE | e698eee "Voice settings need Save" | |
| 10148 | Upload picker 686 projects | DONE | SearchPicker | |
| 10151 | Notes list chip cuts title at 390 | OPEN | not rechecked 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) | S |
| 10154 | Danger confirm style | DONE | e698eee "red delete confirm" | |
| P3-5, speaker panel default | Panel closed by default | DONE | commit 9345e6ef | |
| /recordings | Redirect | DONE | commit 9345e6ef, 10170 pass | |
| Real microphone, Vietnamese | Not tested anywhere | NEEDS OWNER | owner has microphone 2 Jan: owner has the microphone | owner |
| Private files left | Two test notes 5911977d and 5e3e7b91 | NEEDS OWNER | data on the Pi 2 Jan: owner removes the two test notes on the Pi | S, owner removes |

## 6. Builder batches 29 to 31 Dec (lines 8243-9740)

All were checked in main code by name. Most are marked BUILT-UNSEEN in the text.

| Batch | Claim | Status | Evidence |
|---|---|---|---|
| G | 354 bugs key result | DONE | `S/objectives.py:469` |
| K, N, Q | Owner defaults, Team link, touch targets | DONE | per commit messages, Team filter in `portfolio.py` |
| AU, BM, CD, CG | Portfolio row copy, prefetch | DONE | `S/portfolio.py`, `S/bench_portfolio.py`, `test_portfolio_paging.py` |
| BU | Private project ids not leaked | DONE | `test_portfolio_privacy_edge.py` |
| BV | Private data audit | DONE | `service/tests/test_private_data_audit.py` |
| AR | Proposal duplicate detection | DONE | migration `20270126000000_proposal_duplicate.sql` |
| BW | All-milestones route | DONE | Python done, Go patch "not compiled, not applied" (8062). L, needs Go build and an owner OK 2 Jan: tasks/routes_meta.go milestones/query with test; not seen on the Pi |
| UG21 | Delete task is creator, admin or owner | NEEDS OWNER | finding only, no code change, Go not installed (8470) 2 Jan: who may delete a task is an owner call, then Go work |
| X, BL, BI, AV | Chat and header fixes | DONE | tests named in text |
| AW | Vietnamese sub-tasks word | DONE | `vi.ts` |
| W | Doc block edits | OPEN | worktree cut from HEAD, table edits not present at the time 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) |
| Z | Block menu Duplicate, Move | DONE | `editor/blockActions.ts` |
| BO | Walbox decision table | WONT | docs only |
| CF | Self-host audit | WONT | analysis only |
| BT | Pi spec `zz-verify-6abc02a` | OPEN | written, never run on a stable Pi 2 Jan: needs Pi, browser, key or a second person (was UNCLEAR) |

## Top 25 OPEN items, most valuable first

| Rank | Item | Why | Files to touch | Size, decision |
|---|---|---|---|---|
| 1 | Real speech to text run with Whisper (Voice 2, 8) | Without it no voice feature is proven. Owner has a microphone | `S/voice.py`, `S/transcript.py`, `W/notes/NotePage.tsx` | L, owner: model and keys |
| 2 | Cold load and 429 shown as a full-page error (B16, B17, N1, UB01) | Hits every screen on a busy Pi | `W/components/failure.tsx`, `S/portfolio.py`, `base/server` rate limit | L, none |
| 3 | Pinned Projects and Objectives header over 120 px (B3, 10147) | Rows start below the fold at 390 | `planning/ProjectsHeader.tsx`, `planning/ObjectivesPage.tsx`, `planning/PlanningHeader.tsx` | M |
| 4 | Ask microphone (Voice 9) | Setting is hidden until it exists | `W/ask/AskPage.tsx`, `settings/VoiceSettingsPage.tsx:269` | L, owner |
| 5 | Objectives v2 parts: List and Timeline toggle, pace marker (10149) | Board gap | `planning/ObjectivesPage.tsx`, `ObjectiveRows` | L, owner |
| 6 | Go side of rich text (DF4, DF5-DF7) | Tasks and exports lose tables, colour, blocks | `W/components/RichField.tsx`, `base/server/internal/...` | M, Go build |
| 7 | All-milestones Go route (Batch BW) | Cuts the 417-call cold load | `docs/build/patches/all-milestones.patch`, `S/objectives.py` | L, Go build |
| 8 | Weekly summary item in Inbox (RJ13) | Job runs, nobody sees it | `S/retention.py:91`, `S/quality.py`, Inbox service | M |
| 9 | Work list columns under an overlay panel at 1024 (N4-02, UA02) | Due and Progress hidden under the panel | `work/WorkPage.tsx:211`, `index.css:793` | M |
| 10 | Workload page: header, columns, member panel inputs (UF08-UF17) | Many small faults, high use | `workload/WorkloadPage.tsx`, `MemberPanel.tsx` | M |
| 11 | KR direction field, save on blur, check-in at once (UC02, UC03, UC06) | Lower-is-better results cannot be set | `planning/KeyResultPanel.tsx`, `S/objectives.py` | M, owner |
| 12 | Nudge on release blockers (RL04, RK12) | Board shows it | `release/Blockers.tsx` | S, owner |
| 13 | Test matrix: visible Result column, hide empty columns, coverage link (UD07, UD08) | QA leads edit a hidden column | `features/docs/database/*`, `release/ReleasePage.tsx` | M |
| 14 | Make private or Move a note (Voice 5) | Only delete exists | `notes/NotePage.tsx`, `S/voice.py` | S |
| 15 | New objective row vanishes on a failed write (10145) | Data loss feeling | `planning/ObjectivesPage.tsx`, `api.ts` | S |
| 16 | Project delete has no Undo (7875) | Irreversible | `planning/ProjectPanel.tsx` | S |
| 17 | Tab titles for Workload and docs (7874) | Small, quick | `App.tsx` route titles | S |
| 18 | Focus ring on two project panel links (PD11) | Keyboard users | `planning/ProjectPanel.tsx:165,194` | S |
| 19 | Test plan template with tables (RJ10) | Board gap | `docs/templates/templates.ts` | S |
| 20 | Settings layout: one sidebar, no shadows (UE14) | Looks dated | `settings/*` | M, owner |
| 21 | Inbox rows borderless and one selected (UE16) | Looks dated | `inbox/InboxPage.tsx` | M |
| 22 | Release scope summary line and Sev3 toggle (UF27) | Board gap | `release/ReleaseScope.tsx` | S |
| 23 | Alignment panel overlay below 1100, count line (N5, N9, N11) | Small | `planning/AlignmentPanel.tsx`, `AlignmentPage.tsx` | S |
| 24 | Intake File field default name (NF38) | One line | `intake/*Builder*.tsx` | S |
| 25 | Player shows duration before Play (Voice 11) | Small | `notes/AudioPlayer.tsx` | S |
