# GAPS status, 27 Dec 2026

Docs-only pass. No row of GAPS.md was edited, nothing was committed, the Pi was not touched. GAPS.md had 6,903 lines when I started and when I finished (re-read before saving). I read lines 5547-6903 in full. Line numbers below are GAPS.md lines.

Same rule as 26 Dec: a row is FIXED only if a Playwright or Neo section says it passed on the Pi. Built, unit tested or only named in a commit message is BUILT-UNSEEN. Rows that need a decision from the owner stay in UNKNOWN and are grouped below.

Newest build checked on the Pi is a886072 (27 Dec). Commits b43b3a8, 3faf11e and ee0cf23 came after it, so everything they fix is BUILT-UNSEEN, and no GAPS section mentions them yet (I took their fixes from the commit messages).

## 1. Counts

| Status | 26 Dec combined | Net change | 27 Dec |
| --- | --- | --- | --- |
| FIXED (seen on the Pi) | 145 or more (floor) | +136 | 281 or more (floor) |
| BUILT-UNSEEN | up to 323 | +116 | up to 439 |
| PARTLY | 69 | +17 | 86 |
| OPEN | 78 | +20 | 98 |
| UNKNOWN | 286 | -129 | 157 |
| WONT-FIX or by design | 16 | +2 | 18 |
| INFO | 7 | +3 | 10 |
| Total | 924 | +165 | 1,089 |

How the change was made:

- 165 new rows since the 26 Dec file: N4-01 to N12-09 (117 rows), PD01 to PD19 (19), G01 to G10 (10), WG08, WG08b, C06 (3), and 16 rows from the 27 Dec hunts (display panel, assign errors, load number, disk, project panel part B, audit CSV, backups 404, empty lane). New rows by status: FIXED 99, BUILT-UNSEEN 16, OPEN 26, PARTLY 10, UNKNOWN 13, INFO 1.
- 146 of the 151 "undetermined" UF to UM rows now have a status (the other 5 of the 151 I could not map to an id, they stay UNKNOWN): FIXED 25, BUILT-UNSEEN 96, PARTLY 8, OPEN 4, WONT-FIX 2, INFO 2, still UNKNOWN 9 (owner decisions).
- Older rows that moved: 8 OPEN to FIXED (f99695f findings 1, 5, 6, 7, 9, 10, 12 and WG02), 3 PARTLY to FIXED (UM10, UF14, N2-07), 1 to FIXED (UE15), 2 OPEN to PARTLY (f99695f findings 8 and 17), 5 UNKNOWN to BUILT-UNSEEN by code read (section 3).
- FIXED and BUILT-UNSEEN stay a floor and a ceiling. The 25 Dec "FIXED 448" rows were never joined to the Pi sections (GAPS-REVIEW-1 to 4 are code only), and I did not do that join either. Rows of that old pool that were seen on the Pi in 22 to 26 Dec would move from BUILT-UNSEEN to FIXED, so the true FIXED is higher and the BUILT-UNSEEN ceiling is lower.
- The 26 Dec file is inconsistent in two places: it lists 21 ids as new FIXED but says 20, and lists 19 OPEN items but says 17. I kept its totals and applied changes by id.
- Judgement calls (I read a Pi section as a pass although the GAPS row has no "FIXED (seen)" tag): UG01 (title only), UG03, UG06, UG10, UL16, UL18, UL22, UM07, UM12, PD01, PD03, PD04, PD06 to PD10, PD12, PD14, N6-04, N6-05, N5-07, N5-16. If you want the strict reading, move those 25 rows to BUILT-UNSEEN.

## 2. Rows that changed status since 26 Dec

New rows are summarised after the table. GAPS.md line in brackets.

| Row | From | To | Evidence |
| --- | --- | --- | --- |
| UF02 | UNKNOWN | FIXED | pw10 535a795: Home 150% 15/10 equals Workload 15 of 10 [6577] |
| UF14 | PARTLY | FIXED | pw10: titles 2 lines, dates as words, groups red [6580] |
| UF15 | UNKNOWN | FIXED | pw10: borderless estimates, Move to in row menu [6581] |
| UF18 | UNKNOWN | FIXED | Neo 1c8150a: Month "0 of 43 pts" [6351] |
| UF19 | UNKNOWN | FIXED | Neo 1c8150a: capacity dialog focus on first box [6350] |
| UF30 | UNKNOWN | FIXED | "Passed on the Pi" [6023] |
| UG01 | UNKNOWN | FIXED | pw8: 100 character title does not overflow at 390 (title only) [6426] |
| UG03 | UNKNOWN | FIXED | pw4 2c4b02a: Esc closes and returns focus on 4 panels; Neo 2c4b02a C08 pass [5798, 5835] |
| UG06 | UNKNOWN | FIXED | Neo8 bcfdb3e N7-04: Shift+S, Shift+F with key hints [6485] |
| UG10 | UNKNOWN | FIXED | Neo8 N7-05: Create more shows Ctrl+Shift+Enter [6486] |
| UG16 | UNKNOWN | FIXED | Neo 1c8150a: My tasks row opens task panel [6331] |
| UH04 | UNKNOWN | FIXED | pw10: composer pinned at panel bottom [6584] |
| UH05 | UNKNOWN | FIXED | Neo 1c8150a: red Delete, Undo restored [6355] |
| UH06 | UNKNOWN | FIXED | "Passed on the Pi" [6052] |
| UH10 | UNKNOWN | FIXED | Neo 1c8150a: scrolled into view, panel opened [6354] |
| UH17 | UNKNOWN | FIXED | Neo 1c8150a: panel header and "..." menu [6322] |
| UH19 | UNKNOWN | FIXED | Neo 1c8150a: Alignment opened in 1 s [6356] |
| UL14 | UNKNOWN | FIXED | Neo 1c8150a: slash menu 360 px, scrolls [6336] |
| UL16 | UNKNOWN | FIXED | PW11-5 f703ff4: picker is a 390 px sheet [6599] |
| UL18 | UNKNOWN | FIXED | pw14 7f175b4: 100 char title wraps 4 lines at 24 px [6761] |
| UL22 | UNKNOWN | FIXED | Neo8 N7-06: "No versions yet" sentence [6482] |
| UL23 | UNKNOWN | FIXED | Neo 1c8150a: no console warning [6337] |
| UM06 | UNKNOWN | FIXED | Neo 1c8150a: J K Enter in Inbox [6346] |
| UM07 | UNKNOWN | FIXED | PW11-6: Open profile buttons 44 x 44 [6600] |
| UM10 | PARTLY | FIXED | PW8 and Neo 1c8150a: More sheet, Esc returns focus [6424] |
| UM11 | UNKNOWN | FIXED | pw10: palette input 55 px, one Recent row [6586] |
| UM12 | UNKNOWN | FIXED | Neo8 N7-09: ? dialog lists a shared key once [6484] |
| UE15 | built | FIXED | Neo 1c8150a: 5 rows then "Show 402 more" [6344] |
| N2-07 | PARTLY | FIXED | pw10 UF14: one layout, titles 2 lines [6580] |
| f99695f 1 (My tasks "0" flash) | OPEN | FIXED | pw4 2c4b02a: no "0" badge in 5 s [5798] |
| f99695f 5 (Context Esc focus) | OPEN | FIXED | Neo 2c4b02a round 5: Esc returns focus [5921] |
| f99695f 6 (Workload member Esc) | OPEN | FIXED | pw4: Esc returns focus to member name [5798] |
| f99695f 7 (column headers) | OPEN | FIXED | Neo 2c4b02a round 5: headers render [5909] |
| f99695f 9 (raw ## titles) | OPEN | FIXED | N7-07 bcfdb3e, N8-02 535a795 [6371, 6497] |
| f99695f 10 (50 projects vs 252) | OPEN | FIXED | pw4: 251 equals "Showing 50 of 251" [5798] |
| f99695f 12 (Inbox ?) | OPEN | FIXED | N7-09 bcfdb3e [6373] |
| WG02 (badge vs header) | OPEN | FIXED | pw10: 316 and 316, 210 and 210 [6589] |
| f99695f 8 (Context empty sections) | OPEN | PARTLY | N7-20: sentence shown, Add link in body not header [6384] |
| f99695f 17 (expand control) | OPEN | PARTLY | Neo 2c4b02a: key result and task panels have it, Context and ticket do not [5840] |
| UF12, UF13 | UNKNOWN | PARTLY | pw10: fails with panel open (by design), Filters button fixed, Workload part not measured [6578, 6579] |
| UF32, UG11, UG12, UI07, UK12, UM14 | UNKNOWN | PARTLY | gap closer tables; UG11 option rows pass at 390 (pw4 [5798]); UM14 pw10 FAIL small [6587] |
| UF21, UG14, UG15, UL11 | UNKNOWN | OPEN | UF21 [6016]; pw10 FAIL: UG14 [6582], UG15 [6583], UL11 [6585] |
| UK04, UM15 | UNKNOWN | WONT-FIX | by design [6102, 6152] |
| UL24, UM19 | UNKNOWN | INFO | [6137, 6156] |
| 96 rows UF, UG, UH, UI, UJ, UK, UL, UM | UNKNOWN | BUILT-UNSEEN | code and test proof in the gap closer tables [5929-6209]; not in the table above because they are not seen on the Pi |
| NF35, UD10, UA01, UE07, UD23 | UNKNOWN | BUILT-UNSEEN | code read, section 3 |
| WG01 | OPEN | OPEN | pw10: 108 against 6 (owner), 17 against 0 (member) [6588]; cause not measured |
| N10-04 | OPEN | BUILT-UNSEEN | pw15 a886072 still failed (points edit 6.0 s [6753]); fix is commit 3faf11e (not on the Pi build) |

New rows, by group (all counted in section 1):

- FIXED on the Pi, 99: N4-03, 04, 06, 10, 11, 12, 13, 15, 18; N5-01, 02, 03, 05, 06, 07, 08, 10, 11, 12, 14, 15, 16; N6-01, 02, 04 to 16 (not 03); N7-01 to 10, 13 to 18; N8-01, 02, 03, 05, 06, 08; N9-02; N10-01, 02, 05 to 10, 12, 13, 14; N11-01 to 06, 08; N12-01, 02, 03, 04, 07; PD01, 03, 04, 06 to 10, 12, 14; G04, G06, G10; WG08, WG08b; C06. N4-15 comes from Neo 2c4b02a C21 "Overdue 6 days" [5921]. Evidence for each is the "FIXED (seen)" tag or the Pass row in lines 6316-6803.
- BUILT-UNSEEN, 16: N4-16, N6-03, N10-04, N12-05, 06, 08, 09 (commit b43b3a8), PD02, PD15, PD17, display panel dropdowns, assign picker visibility, "not counted yet" hint, project panel picked objective and key result rows and one Open objectives link (commit ee0cf23).
- OPEN, 26: N4-01, 02, 05, 07, 09, 17, 19; N7-11, 12, 19 to 23; N9-01, N9-03; N10-11; N11-07; G09; Go audit CSV tab and CR guard [5861]; /ai/admin/backups 404 [6656]; deploy.sh keeps every orbit.before copy [6830]; project panel part B findings 1, 3, 5, 6 [6889-6896].
- PARTLY, 10: N4-08, N4-14, N5-04, N5-09, N5-13, N8-04, N8-07, N10-03, PD05, web audit CSV (BOM seen [5798], formula case not tested).
- UNKNOWN, 13 (see section 4), INFO, 1 (Pi disk cleanup [6813]).

Rows that got worse or went back: N6-05 at 390 was "worse" on acb713c [6530] and passed on pw14 [6761]; N7-14 palette failed on bcfdb3e [6481] and passed on 535a795 [6549]. Neither is open now.

## 3. UNKNOWN rows a code read settled

All BUILT-UNSEEN (built, no Pi check).

| Row | What the code shows |
| --- | --- |
| NF35 Thank-you link points to /recovery | `base/apps/web/src/features/circleai/intake/PublicGone.tsx:17` links to `/` |
| UD10, UA01 Close X off screen at 1024 and 390 | `components/overlays.tsx` header is `shrink-0`, the crumb is `flex-1 min-w-16`, Close sits at the end of the header and the panel body scrolls, not the header (lines 12 to 25) |
| UE07 "..." at rest on rows | `base/apps/web/src/index.css:835-838` hides `[data-row-menu]` with opacity 0 until hover or focus |
| UD23 Delete toast text twice | `work/removeUndo.ts:33` builds one `undoToast` per delete |
| N4-16 key result panel not in the URL | `planning/FinalFinding.tsx:41`, `planning/KeyResultPanel.tsx:482` and `planning/MyOkrsPage.tsx:69` use `?result=<id>` |
| N6-03 "1 milestones" | `planning/ProjectPanel.tsx:193` uses `tn()` with a singular form |
| PD02 Lead change no instant update | `ProjectPanel.tsx:57-62` keeps `pendingLead` |
| PD15 Details looks like an action | `ProjectPanel.tsx:205-209` has `aria-expanded` and a chevron |
| PD17 deep link shows no skeleton | `ProjectPanel.tsx:296` draws `ListSkeleton` inside `PanelShell` |

Code read could probably settle these too, but I did not finish them: PD11, PD16, PD18, PD19, UB04 and UE23 (`docs/components/DocEditor.tsx:776-781` sets the "Saving..." label, I did not trace when `status` returns to idle), 277 (`planning/useArchiveProject.ts` mutation, whether the list refetches), 357 (template tasks in first milestone), 354 (service `how=project`), RG04b ("on build None", `vi.ts:3875`), 362 (template picker search reset).

## 4. UNKNOWN rows left (157), by what settles them

### Owner decision (17)

UF03 (Rebalance past the visible range), UF07 and UF11 (judge against the board), UF24 (which date is launch), UG20 (empty quality fields), UG21 (member deletes another's task), UI08 (toast style), UI11 (comma decimal), UI17 (section head size), OKR-5 (roll-up rule), G01, G02, G03, G05, G07, G08 (new workload features), and the empty lane for a Who person with no cards [6655].

### Needs a Pi test (80)

- 69 old rows from GAPS-REVIEW-1 to 3 (live checks, 390 and 1024 widths, idle Pi reruns). Listed in those files: review 2 lines 61-71, review 3 lines 41-48 and 95-112. These include the 11 rows above that a code read could also reach.
- 5 of the old "151" that I could not tie to an id.
- 5 panel rows: PD11, PD13, PD16, PD18, PD19.
- N4-20 (first C press does nothing).

### Needs setup from the owner (60)

About 60 rows of GAPS-REVIEW-1 are "needs a second member, microphone, real key, iPad or fresh server". They are not listed row by row in the review file. The same setup also blocks the 26 Dec top item 1 (real transcripts, speakers, Ask), the Member and guest roles on Harbor & Finch (member1 and guest have no workspace there [6658]) and the 390 touch drag.

## 5. Owner questions

Answers only you can give. Recommendation in each line.

1. May I delete old database copies on the Pi (`circleai.sqlite.before-*` 229 MB, `circleai.sqlite-wal.before-*` 656 MB) and old `db_backups` (4.1 GB)? Recommend: delete the copies older than 14 days, keep the newest 3, do not touch `db_backups` until you check it.
2. May `deploy.sh` keep only the 2 newest `orbit.before-*` binaries after every deploy? Recommend: yes. It filled the disk to 98 percent [6817].
3. May I purge the 49 or more archived `PW test ...` projects and the `UX test ...` projects? Recommend: yes, they slow the lists (350 projects, "Showing 50 of 335").
4. Which date is the launch date, the Home milestone date or the Release page date (UF24)? Recommend: the Release page date, and Home reads it.
5. Should Rebalance look past the visible range (UF03, question 14 of 26 Dec)? Recommend: yes, and say why when nothing can move.
6. May a plain member delete a task made by someone else (UG21)? Recommend: only the creator, an admin or an owner.
7. Which size for panel section heads, 12 px (board) or 14 px 600 (rubric) (UI17)? Recommend: 14 px 600, the Neo runs already measure against it.
8. Accept a comma as the decimal mark in check-ins (UI11)? Recommend: yes in both languages.
9. Which Workload extras do you want, out of strain streaks, time off, suggest assignee, My week, weekly digest, key result owner load (G01, G02, G03, G05, G07, G08)? Recommend: only G03 (suggest assignee), the rest wait.
10. Should the board show an empty lane for a person chosen in Who when they have no cards? Recommend: no, lanes already show every project member in Group by Owner.
11. Where does Switch workspace live (N2-04), and should the phone More sheet have it? Recommend: keep it in the top workspace menu and add one row to the phone More sheet.
12. Private projects: do admins see everything or only name, owner and numbers (Q1 of the 12 in PROJECTS-PRIVATE-review.md)? Recommend: only name, owner, status and numbers, with a logged "Add myself". The other 11 recommendations stand as written there.
13. Can you give a real model key or a speech model, a second member, a microphone and an iPad? Recommend: a real key first, because it settles the largest block of UNKNOWN rows (the 60 setup rows) and the core promise of the product.
14. Which mail provider for invites, recovery and notices? Recommend: Resend, it already sends intake mail.

The other open rulings from 26 Dec (name and logo, Vietnamese wording, audio deletion period, Chat and Docs switch-off) are unchanged and still need you.
