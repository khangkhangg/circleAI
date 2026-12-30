# GAPS status, 28 Dec 2026

Docs-only pass. GAPS.md was not edited, nothing was committed, the Pi was not touched. I read GAPS-STATUS-27-Dec.md and GAPS.md lines 6903 to 7632 (every section after it, up to Playwright verify a61b872). Line numbers are GAPS.md lines.

Rule kept from 27 Dec: FIXED needs a Pi test PASS with measured numbers or a picture. A commit message, a unit test or a code read is BUILT-UNSEEN at best.

Newest build checked on the Pi: a61b872 (28 Dec). HEAD in git is 00a3dbc, so nothing newer than the Pi build is claimed here.

Short names for the evidence column:

| Code | Section | Date | Line |
| --- | --- | --- | --- |
| CR | Code-read settlement | 27 Dec | 7004 |
| S2 | Neo sweep (round 2), build ee0cf23 | 27 Dec | 6905 |
| S3 | Neo sweep (round 3), Playwright, ee0cf23 | 27 Dec | 7102 |
| Vee | Playwright verify ee0cf23 | 27 Dec | 7164 |
| UX | Neo UX pass | 28 Dec | 7212 |
| V0b | Playwright verify 0b875c6 | 28 Dec | 7230 |
| S4 | Neo sweep (round 4), c1ec9f7 | 28 Dec | 7267 |
| Vc1 | Playwright verify c1ec9f7 | 28 Dec | 7330 |
| V2d | Playwright verify 2d12960 | 28 Dec | 7352 |
| V49 | Playwright verify 49b17fc | 28 Dec | 7424 |
| V5d | Playwright verify 5d84131 | 28 Dec | 7489 |
| V16 | Playwright verify 16dd3b5 | 28 Dec | 7549 |
| V00 | Playwright verify 00a3dbc | 28 Dec | 7584 |
| Va6 | Playwright verify a61b872 | 28 Dec | 7611 |

## 1. Counts

| Status | 27 Dec | Net change | 28 Dec |
| --- | --- | --- | --- |
| FIXED (seen on the Pi) | 281 or more (floor) | +90 | 371 or more (floor) |
| BUILT-UNSEEN | up to 439 | -32 | up to 407 |
| PARTLY | 86 | -6 | 80 |
| OPEN | 98 | -6 | 92 |
| UNKNOWN | 157 | -10 | 147 |
| WONT-FIX or by design | 18 | 0 | 18 |
| INFO | 10 | +1 | 11 |
| Total | 1,089 | +37 | 1,126 |

How the change was made:

- 37 new rows: S3-01 to S3-14 (14, from S3) and R4-01 to R4-23 (23, from S4). New rows by status: FIXED 32, OPEN 2, PARTLY 1, UNKNOWN 1, INFO 1.
- Old rows: 65 went to FIXED (50 from BUILT-UNSEEN, 15 from PARTLY, OPEN or UNKNOWN), 7 went from FIXED back to BUILT-UNSEEN (the PD rows), 13 got a code-read status, and 5 moved to PARTLY or OPEN (N4-19, UF20, UI13, 354, RG04b).
- Findings without a row id (Insights first load, My tasks two controls per row, My tasks status menu, Objectives selected band) are passed in section 2 but are not added to the total.
- FIXED and BUILT-UNSEEN stay a floor and a ceiling, for the same reason as on 27 Dec (the old 25 Dec pool was never joined to the Pi sections).
- Old status of some rows (UI13, UG19, UG17) is not stated in the 27 Dec file. I assumed BUILT-UNSEEN. If that is wrong, BUILT-UNSEEN and PARTLY shift by 1 or 2.

## 2. Rows that changed status since 27 Dec

### 2a. FIXED back to BUILT-UNSEEN (the 7 PD rows of the Code-read settlement)

CR (line 7098) says PD06 to PD10, PD12 and PD14 have no Pi line in GAPS.md, so the 27 Dec "judgement call" FIXED does not hold. CR found PD06, PD07, PD08, PD14 built, PD09 and PD10 partly built, PD12 left for the Pi. PD09 to PD12 were built later on 27 Dec (line 7195), so all 7 are BUILT-UNSEEN now. PD09 and PD10 would be PARTLY on the CR text alone.

| Row | Old | New | Evidence |
| --- | --- | --- | --- |
| PD06 | FIXED | BUILT-UNSEEN | CR 27 Dec: built, no Pi line |
| PD07 | FIXED | BUILT-UNSEEN | CR 27 Dec: built, no Pi line |
| PD08 | FIXED | BUILT-UNSEEN | CR 27 Dec: built, no Pi line |
| PD09 | FIXED | BUILT-UNSEEN | CR: PARTLY (People block pushes page); built after (7195); V0b NOT TESTED |
| PD10 | FIXED | BUILT-UNSEEN | CR: PARTLY (no Saved tick); built after (7195) |
| PD12 | FIXED | BUILT-UNSEEN | CR: left for the Pi; 44 px built 27 Dec (7195); not measured at 390 |
| PD14 | FIXED | BUILT-UNSEEN | CR 27 Dec: built, no Pi line |

Other judgement rows from 27 Dec: UG06 was contradicted (S2 FAIL part), now PASS in V0b (Start row shows Shift+S), so it stays FIXED with a measure. UL18 was FAIL in S3 and V0b, PASS in Vc1 (24 px), so it stays FIXED with a measure. UG03, UG10, UL16, UL22, UM07, UM12, N5-07 have tags. PD01, PD03, PD04, N6-04, N6-05, UG01, N5-16 stay FIXED on indirect lines (CR 7080-7096).

### 2b. BUILT-UNSEEN to FIXED (50 rows)

| Row | Evidence |
| --- | --- |
| UL01, UL02, UL03, UL06, UL08, UL10 | S2 27 Dec: pictures `05-docs-history`, `02-docs-comments`, `04-docs-pageoptions` |
| UF08, UF09, UF10, UF01, UF16 | S2 27 Dec: h1 20 px / 600, tabs, headers line up, "108 of 10 pts", Esc returns focus |
| UH01, UH02, UH08 | S2 27 Dec: key result panel 439 px, 0 px borders, 390 controls 44 px |
| UI01, UI02, UI03, UI04, UI05, UI16 | S2 27 Dec (UI05 again in S3): C opens check-in, 28 px value, crumb, chips on one line |
| UH14, UI12 | S2 27 Dec: header 64 equals 64 rows; S4: "13 of 76" equals filter 76 |
| UG05 | S2 27 Dec: "Enter to add" shows |
| UG04 | S2 FAIL (13 px); V0b PASS 28 Dec: peek headings 14 px |
| UG09 | S2 FAIL; V0b PASS 28 Dec: Due picker offers Today, Tomorrow, Next week, No date |
| UI18, UM05, UG07 | S3 27 Dec: opacity 1 / "39% behind" / "1 of 20" in the peek header |
| UL19 | S3 27 Dec, S4 28 Dec: no 10 px text, sizes 12 to 28 |
| N4-16 | S3 FAIL; V0b PASS 28 Dec: `?result=` in the URL, panel back after reload |
| N12-05 | S3 FAIL; V0b PASS 28 Dec: Who at x 1006, after Timeline x 912 |
| UG19 | S3 FAIL; V0b PASS 28 Dec: item page reads "No labels" |
| Display panel dropdowns | Vee 27 Dec: Completed tasks and Group by menus apply |
| Assign picker lists only people who can see the project, refusal names the person | Vee 27 Dec: picker list, server 422; toast text by mocked 422 (client only) |
| "Not counted yet" hint | Vee 27 Dec: pill, lane header, Who row, tooltip |
| Project panel picked objective chip, key result rows fit, one Open objectives link | Vee 27 Dec (chip, link, rows); the Key results block was 32 s, V0b PASS 6.5 s at 1440 (0.8 s at 390) |
| N10-04 | 3faf11e: Vee FAIL 15 s, V0b FAIL 8.3 s, Vc1 PASS 28 Dec: 1.6 s, 0.4 s, 1.2 s after idle (limit 3 s) |
| UI09 | S4 28 Dec: no stale `?result=` after Close |
| UJ1, UJ2, UJ3, UJ4, UJ6, UJ7 | S4 28 Dec: objective panel 439 px, 0 px borders, ring, footer pinned |
| UJ5 | S4 PARTLY (Link 55 x 24); V2d PASS 28 Dec: 55 x 32 at 1440, 59 x 44 at 390 |
| UH13 | S4 28 Dec: check-in 390, no sideways scroll, targets 44 to 48 px |
| UG18, UL20, UM08 | S4 28 Dec: "Add emoji" name; durations 0.12 to 0.2 s; ticket sheet 390 x 844 |
| UH16 | UX 28 Dec: Timeline click 0.61 s, view 0.70 s (S3 had timed out) |

### 2c. PARTLY, OPEN or UNKNOWN to FIXED (15 old rows)

| Row | Old | Evidence |
| --- | --- | --- |
| UG11 | PARTLY | S4 28 Dec: C on My tasks opens New task, focus in title; UX: C on Work |
| UG12 | PARTLY | S3 FAIL; V0b PASS 28 Dec: breadcrumb not cut at 390 |
| UI07 | PARTLY | S4 28 Dec: key result menu has Copy link and red Delete, no Archive (by design) |
| UF13 | PARTLY | S4 28 Dec: 390 Filters button 67 x 44 (sheet not opened) |
| N5-04, f99695f 8 | PARTLY | S2 27 Dec: each empty Context section is one line plus Add link |
| N5-13 | PARTLY | V5d 28 Dec: Docs row menu has Copy link, clipboard holds the link, toast shown |
| N4-05 | OPEN | V5d 28 Dec: 12 of 12 Timeline owner cells 12 px |
| N7-22 | OPEN | V5d 28 Dec: clock icon on Proposed, copy and upload icons in the palette |
| N7-23 | OPEN | V5d 28 Dec: Add access is an outline button, Add role the one solid |
| N11-07 | OPEN | Vee 27 Dec: drag caption names people |
| Objectives Actual alignment, selected band edge, My tasks grey band (one OPEN row, line 7001) | OPEN | Vc1 (band ends 976, no grey band), V2d / V49 / V16 / V00 / Va6 (numbers end at one x, 1 px spread) |
| PD11 | UNKNOWN | CR "not built"; V0b FAIL; Vc1 PASS 28 Dec: Tab reaches Open roadmap, 2 px gap + 4 px ring |
| PD19 | UNKNOWN | CR "not built"; V0b FAIL; Vc1 PASS 28 Dec: Edit, Enter saves, Delete removes |
| UI17 | UNKNOWN | S4 28 Dec: section heads 14 px / 600, title 20 px. This matches the recommended answer to owner question 7; the owner has not ruled |

### 2d. Code-read and later changes that are not Pi passes

| Row | Old | New | Evidence |
| --- | --- | --- | --- |
| PD16, PD18, UB04, 277, 362, 357 | UNKNOWN | BUILT-UNSEEN | CR 27 Dec 7004 (357 is by design: new task goes to the first open milestone) |
| PD05 | PARTLY | BUILT-UNSEEN | CR 27 Dec: "No lead" row built |
| N4-08, N4-14 | PARTLY | BUILT-UNSEEN | Round 5 gaps builder 28 Dec 7466: already done in code (confidence words, idle chip after 14 days), needs a Pi check |
| N4-07, N9-03, Project panel part B findings 1 and 6 | OPEN | BUILT-UNSEEN | Round 5 gaps builder 28 Dec: already done in code |
| 354 (open bugs at release count), RG04b ("on build None") | UNKNOWN | OPEN | CR 27 Dec 7053: not built |
| N4-19 chat header | OPEN | PARTLY | Round 5 builds 28 Dec; V5d FAIL 1200, 1024, 390; V16 FAIL; V00 FAIL 1200 only; Va6 FAIL at 1200 only, PASS at 1440, 1300, 1100, 1024, 900, 768, 390 |
| UF20 | BUILT-UNSEEN | PARTLY | S2 PASS (skeleton rows); S4 FAIL 15.2 s; V2d FAIL (close) 3.6 s at load 9, limit 3 s |
| UI13 | BUILT-UNSEEN (assumed) | PARTLY | S4 FAIL (shift 0.80); V2d metric 0 but the list columns still narrow; round 5 skipped it |
| UF12 | PARTLY | PARTLY (fix BUILT-UNSEEN) | V5d: touch 800 pass (4 px gap), 390 not measurable because the role line is hidden |
| N5-09 | PARTLY | PARTLY | S2 PASS in Notes, FAIL in Inbox with panel open (rows 60 to 80 px); fix built; V0b NOT TESTED |
| UF03 | UNKNOWN | UNKNOWN | CR: Rebalance says why nothing moves (built), the look-past is an owner question |

### 2e. New rows

S3 rows (27 Dec round 3, then fixed and re-measured):

| Row | Status | Evidence |
| --- | --- | --- |
| S3-01 objective names cut at 390 | FIXED | S3 FAIL; V0b FAIL (3 to 4 lines); Vc1 PASS 28 Dec: 2 lines |
| S3-02 phone card title clipped | FIXED | S3 FAIL; V0b PASS 28 Dec: 154 px, 3 lines |
| S3-03 Docs tree header cut | FIXED | S3 FAIL; V0b PASS 28 Dec: 106 px |
| S3-04 to S3-11 (Roadmap, Decisions, Context, Activity, Inbox, Insights, Views, Projects: no sideways scroll, h1 20 px) | FIXED | S3 PASS 27 Dec, 1440 and 390 |
| S3-13 My tasks loading style | FIXED | S3 FAIL; V0b PASS 28 Dec: h1 and skeleton rows |
| S3-12 Home and My tasks small text | UNKNOWN | S3: pictures taken while loading, 9 nodes under 12 px not located |
| S3-14 old test projects fill the list | OPEN | S3 27 Dec 364 projects, most `PW test 2026-12-26`; data job (section 5) |

R4 rows (28 Dec round 4, then fixed and re-measured):

| Row | Status | Evidence |
| --- | --- | --- |
| R4-01 title touches value | FIXED | S4 FAIL; V2d FAIL; V49 PASS 28 Dec: 69 rows, gap 9 px, 1440 / 1024 / 390 |
| R4-03 icon buttons have names | FIXED | S4 PASS 28 Dec: 10 of 10 |
| R4-04 Docs project chip cut | FIXED | S4 FAIL; V2d partial; V49 FAIL; V5d PASS, V16 PASS 28 Dec: scroll 139 = client 139 |
| R4-05 Members at 390 | FIXED | S4 PASS 28 Dec |
| R4-06 Settings backup text | FIXED | S4 FAIL; V2d PASS 28 Dec: "Choose logo", "Backups are off..." |
| R4-08 Projects header counts all | FIXED | S4 PASS 28 Dec: 378 |
| R4-09 filter badge equals total | FIXED | S4 FAIL; V2d PASS 28 Dec: 405 and 405 |
| R4-11 dialog closes on Esc | FIXED | S4 PASS 28 Dec |
| R4-12 sidebar counts equal page counts | FIXED | S4 PASS 28 Dec: 328 and 170 |
| R4-13 active Tickets tab in view | FIXED | S4 FAIL; V2d FAIL; V49 PASS 28 Dec: tabs inside 0 to 390 |
| R4-14 ticket in the address | FIXED | S4 FAIL; V2d PASS 28 Dec: `?ticket=`, reload reopens |
| R4-15 Notes at 390 | FIXED | S4 PASS 28 Dec |
| R4-16 Activity tabs 44 px | FIXED | S4 FAIL; V2d FAIL; V49 PASS 28 Dec: 44 px |
| R4-17 11 px count badge | FIXED | S4 FAIL; V2d FAIL; V49 PASS 28 Dec: 23 badges, all 12 px |
| R4-18 assigned row names no task | FIXED | S4 FAIL; V5d PASS 28 Dec: "<Name> assigned you a task you can no longer open." (title above still generic) |
| R4-19 crumb 44 px | FIXED | S4 20 px; V5d PASS 28 Dec: 7 section links, Tasks 36 x 44 |
| R4-20 Decisions at 390 | FIXED | S4 PASS 28 Dec |
| R4-21 not-found h1 | FIXED | S4 FAIL; V2d PASS 28 Dec |
| R4-22 Inbox shortcut label | FIXED | S4 FAIL; V2d PASS 28 Dec |
| R4-23 grey bar under tab strip | FIXED | S4 FAIL; V2d PASS 28 Dec |
| R4-02 My OKRs crumb and status circles | PARTLY | crumb 57 x 44 PASS in V2d; circle words not seen on the Pi (round 5 says done in code) |
| R4-10 Projects load 11.1 s | OPEN | S4 FAIL; later numbers are in section 4 |
| R4-07 build line reads v0.6.0 and sha | INFO | S4 |

## 3. Rows still OPEN or PARTLY

Only ids named in GAPS.md or in the 27 Dec file are listed. About 25 of the 92 OPEN and 80 PARTLY rows are in the old gap closer tables and are not named in the sections I read, so they are not listed (see end of the file).

### Needs code

| Row | What is missing |
| --- | --- |
| N4-19 | Chat header at 1200 px (section 4) |
| UI13 | Objective panel is a flex sibling, so the list narrows; overlay is not a small change |
| N5-09 | Inbox rows with a panel open wrap to 3 or 4 lines; fix built, not seen |
| f99695f 17 | Expand control missing on Context and ticket panels |
| 354 | No "open tasks with label Bug" measure; key result is typed by hand (`objectives.py:20,428`) |
| RG04b | `portfolio.py:349` prints "on build None" twice with no guard |
| DF4 | Rich field loses blocks; needs a stored block form in Go |
| Audit CSV, Go side | Formula and CR guard needs Go (line 5861); web CSV formula case not tested |
| `/ai/admin/backups` 404 | Open since 27 Dec |
| deploy.sh | Still keeps every `orbit.before-*` copy (fix named at line 6830 is not marked done) |
| R4-18 | Row title is generic; task title needs a server change or lookup |
| Part B findings 3 and 5 (project panel) | Open since 27 Dec, no fix seen |
| UK12, UM14, UF32 | PARTLY; UM14 failed small in pw10. Cause not restated after 27 Dec |
| N8-04, N9-01 | Workload project picker searches only loaded projects (needs paging) |

### Needs a Pi measure

| Row | What to measure |
| --- | --- |
| N4-19 | Re-run at 1200 and 1180 to 1250 after the next code change |
| UF20 | Workload rows within 3 s on a quiet Pi (3.6 s at load 9; V16 cold 9.95 s) |
| UF12 | Role line gap at 390 (hidden there) and on a real touch device |
| R4-02 | Words on the three status circles |
| R4-10, Projects list, Workload | Section 4 |
| N6-03, PD02, PD09, PD15, PD17 | Panel pictures: a project with 1 milestone, a lead change, an empty People block |
| PD10, PD12, PD13 | Saved tick, 44 px at 390, phone panel header |
| N12-06, N12-08, N12-09 | Peek at 1613 px, Group by Owner lane, empty statuses at 390 |
| N4-07, N4-08, N4-14, N9-03, Part B 1 and 6, UK05 | Built in code, Pi check only |
| N4-20, UE23 | Live C press 6 s after load; untouched doc shows Saving |
| UG14, UG15, UL11, UF21, N4-01, N4-02, N4-17 | Round 5 said "needs a Pi measure first, a design call or a bigger change"; no measure exists |
| WG01 | 108 against 6 (owner), 17 against 0 (member); cause not measured |
| UG17 | Delete with Undo not run |
| UH11 | Check-in is a page link, not a panel (see owner questions) |
| Selected band, Objectives | V0b, V16, V00, Va6 spec cannot find the band (Vc1 measured it, so low risk) |

### Needs an owner decision

Rows are in the questions at the end of this section.

### Needs setup from the owner

| Need | Rows |
| --- | --- |
| Second member | Member and guest roles, Harbor & Finch (member1 and guest have no workspace there, 6658), assign flows as a member, about 60 GAPS-REVIEW-1 rows |
| Microphone, real model key, test model key | Real transcripts, speakers, Ask (26 Dec top item 1); AI rows in GAPS-REVIEW-1 |
| iPad or real touch device | 390 touch drag, UH09, UF12 on touch, hover rows UM01 to UM04, UK05 (Neo cannot hover; Playwright can) |
| Blocker ticket in the data | UM09 (all 63 tickets are low) |
| Release tracking turned on in a project | RJ16, UF25 to UF29, Q03 |
| Rebalance data (an over-capacity person with movable tasks) | UF04, UF05, UF06, UF22, UF23 |
| Mail provider | Invites, recovery, notices |

### Owner questions

1. UF03: should Rebalance look past the visible range? (recommend yes)
2. UF07, UF11: judge against the board.
3. UF24: which date is launch, the Home milestone or the Release page date? (recommend the Release page)
4. UG20: empty quality fields.
5. UG21: may a plain member delete another person's task? (recommend creator, admin, owner)
6. UI08 toast style; UI11 comma as decimal mark (recommend yes); UI17 section head 14 px / 600 (it passed S4; the owner can close it).
7. OKR-5 roll-up rule.
8. G01, G02, G03, G05, G07, G08 Workload extras (recommend only G03). G09, N4-09, N7-11, UE14 to UE17 (named as owner decisions in round 5).
9. Empty board lane for a Who person with no cards (recommend no).
10. N2-04 where Switch workspace lives (recommend top menu plus one phone More row).
11. Private projects: what admins see (Q1 of 12 in PROJECTS-PRIVATE-review.md).
12. UH11: Check in as a page (now) or a panel.
13. N8-04, N9-01, N10-11, UF20, R4-10: server paging or cache for the Projects and Workload picker and lists (round 5 skipped them).
14. Workload scan: rank the 200 scanned projects by a cached task count? It changes which 50 projects show (7546).
15. Use the undocumented all-statuses endpoint `GET /api/v1/workspaces/{ws}/statuses` (7545)?
16. Rows from 26 Dec still open: name and logo, Vietnamese wording, audio deletion period, Chat and Docs switch-off.

## 4. Known failures still open

| Row | Exact symptom, latest measure |
| --- | --- |
| N4-19 chat header at 1200 px | Va6 (also V00): header 680 px, title cut 228 of 244 (16 px), search box 184 px. Fine at 1440, 1300, 1100, 1024 (icon, allowed), 900, 768, 390. The 660 px rule is not met; search should shrink to about 168 px or less, or become an icon in this band |
| UI13 | Objective panel opens: layout shift metric 0 (V2d), but the list columns narrow (Actual moves from x 657 to 489) and the Progress and Set by columns drop. Needs the panel to overlay or the columns to stay |
| Workload cold read | 604 reads (after the milestone fix, 7415). V16: 248 calls, curl 19.46 s first, tasks 25.1 s counted; 8.04 s after 60 s idle (tasks 213 calls, 26.3 s); member rows 9.95 s cold, 1.40 s second open. V49: first open 33 s at load 10 to 13. Statuses and milestones now cache for 10 minutes; tasks are read each time |
| First Projects list load after a restart | V16: 1,099 calls, curl 17.21 s (363 projects). Second and third read: 70 and 73 calls, 3.99 s and 3.70 s (tasks 63 calls, 7 to 8 s counted). Page "Showing 50 of 363" at 5.31 s first, 4.81 s second. At load 9 (V2d, V49): 29.9 s and 58 s first, 20 s and 36 s second |
| Project panel body | V2d: Milestones row 6.9, 25.8, 21.4 s (limit 5 s) at load 9. V49: 1.6, 1.3, 13.5 s. V16: 1.38, 2.51, 2.62 s at load 2.5 to 4.1 |
| One-project read | V16 4.49 s curl against 150 ms counted. V00 not reproduced (0.53 to 0.69 s in 18 calls, load 1.2 to 2.6). Likely uncounted sign-in calls or a `database is locked` retry (0.3, 0.5, 1, 2 s); not changed, not proven |
| R4-10 Projects first load | S4: 11.1 s to "Showing 50 of 378" |
| N5-09 | Inbox with a panel open: rows 60 to 80 px, title wraps to 3 or 4 lines (text 187 px wide) |
| R4-18 | Activity title above each row still reads "You were assigned a task" |
| PD12 at 390 | Open roadmap link has no touch size in code; not measured |
| Insights first load | V0b: 7.8 s and 7.0 s (was over 60 s); UX: 10.05 s on a cold load. Both build and timings differ |
| Pi load | Most 28 Dec timings were taken at load 8 to 13 from other apps on the Pi (V2d, V49, V5d); only V16, V00, Va6 ran at load under 5 |

Old failures now closed: N10-04, N4-16, S3-01, S3-02, S3-03, UL18, UG04, UG09, UG12, UG19, N12-05, S3-13, R4-01, R4-04, R4-13, R4-14, R4-16, R4-17, PD11, PD19.

## 5. Real-data hygiene jobs for the owner

The docs name these. I did not check the Pi.

1. About 50 `PW test 2026-12-2x` projects are left. V00 (7609) says about 50 of them from earlier runs, not removed. V2d archived 44 older `PW test 2026-12-1x/2x` projects, but its list call returns 100 rows, so more may remain. Project delete answers 400 on the Pi; archive needs a body `{archived: true}`. S3-14 and R4-08 show the workspace at 363 to 405 projects.
2. `UX test ...` projects (for example `UX test 2026-12-26 neo6`, `UX test 2026-12-27 board`, `UX test 2026-12-27 project/obj`) were archived, not deleted (27 Dec).
3. Chat channel `ux-test-intake-12-17-15-07`: about 31 reply messages `UX test 2026-12-25 shell reply N` and a thread root. The root is deleted, the replies remain (line 5551). Channels named `ux-test-intake-12-17-*` still show in the list (S4, UK05).
4. 63 tickets, all severity low, are test data (S4). UM09 needs one blocker ticket.
5. Pi disk: 98% was cleaned to 82% on 27 Dec (6813). Needs the owner's yes: `circleai.sqlite.before-*` (101 files, 229 MB), `circleai.sqlite-wal.before-*` (110 files, 656 MB), and `/home/khang/db_backups` (4.1 GB). Recommend delete older than 14 days, keep the newest 3, check `db_backups` first.
6. `deploy.sh` still copies the Orbit binary to `orbit.before-<sha>` on every deploy (79 MB each) and never removes the old ones. 109 were deleted by hand. Fix: keep the newest 2.
7. Other things on the Pi that belong to other apps, not CircleAI: ms-playwright cache 961 MB, `.npm` 430 MB, `.rustup` 491 MB, `/var/log` 1.3 GB.
8. Playwright cleanup specs return 400 on project and doc delete (needs `?expected_version=` for a doc, a body for project archive). Fix the spec cleanup so leftovers stop piling up.
9. Seed data in use by checks: `PW sim Ship ...` objectives and key results, and workspace members "Role Member One / Two / Guest". These are not hygiene, but the owner should know they are test data.

## Could not classify

- About 25 OPEN and PARTLY rows that sit only in the old gap closer tables (5929 to 6209) and are not named again in any section I read. Their counts carry over from 27 Dec.
- UI13, UG19, UG17 had no stated old status; I assumed BUILT-UNSEEN.
- N7-20 (Context empty sections in the body, not header) is probably closed by the same S2 pass as N5-04, but no section names it. It stays OPEN.
- DF4, UG17, N10-03, N8-07, UK12, UM14, UF32: no new evidence, left as they were.
- WG10 and G10 were passed in S2 but G10 was already FIXED and WG10's old status is not stated; no change counted.

## 30 Dec update

Docs-only pass. GAPS.md status cells were edited, nothing was committed, the Pi was not touched. I read GAPS.md from line 7611 to the end (Playwright verify a61b872 to Playwright verify 31eda0b). Rule kept: FIXED only with a Pi PASS (numbers or a picture) in a section. A code read stays BUILT-UNSEEN, a Pi FAIL moves to OPEN or PARTLY.

Newest build checked on the Pi: 31eda0b (29 Dec). Evidence sections after Va6: Neo sweep round 5 (7635), Round 5 Neo findings (7694), Playwright verify b427388 (7706), c07604f (7731), 344825b (7739), Neo sweep round 6 (7745), Playwright verify 31eda0b (7798).

### 30 Dec counts

| Status | 28 Dec | Net change | 30 Dec |
| --- | --- | --- | --- |
| FIXED (seen on the Pi) | 371 or more (floor) | +30 | 401 or more (floor) |
| BUILT-UNSEEN | up to 407 | -22 | up to 385 |
| PARTLY | 80 | +1 | 81 |
| OPEN | 92 | +2 | 94 |
| UNKNOWN | 147 | 0 | 147 |
| WONT-FIX or by design | 18 | +1 | 19 |
| INFO | 11 | 0 | 11 |
| Total | 1,126 | +12 | 1,138 |

How the change was made:

- 12 new rows: N5-20, N5-21, N5-22, N5-23 (Round 5 Neo findings) and R6-01 to R6-08 (Neo round 6 findings with no id). New rows by status: FIXED 7 (N5-20, N5-21, N5-22, R6-01, R6-02, R6-03, R6-07), OPEN 4 (R6-04, R6-05, R6-06, R6-08), WONT-FIX 1 (N5-23).
- Old rows to FIXED (23): 19 from BUILT-UNSEEN, UE07 from BUILT-UNSEEN, N4-19 from PARTLY, N7-20 and f99695f 17 from OPEN.
- Old rows from BUILT-UNSEEN to PARTLY (2): UL09, UL12.
- FIXED and BUILT-UNSEEN stay a floor and a ceiling, as on 28 Dec. The GAPS.md status cell of 5 more rows (UG16, UH05, UL14, UM06, N5-12) also changed from BUILT-UNSEEN to FIXED, but their 26 Dec rows already said FIXED (seen), so the counts do not move for them.
- Status cells in GAPS.md now match the 28 Dec file for rows that were already counted (UL01 to UL10, UF01 to UF16, UG04 to UG19, UH01 to UH16, UI01 to UI18, UJ1 to UJ7, UM05 to UM21, R4-01, R4-04, R4-13, R4-16, R4-17, R4-19, N4-05, N4-16, N5-13, N7-22, N7-23, S3-01 to S3-03, S3-13, UF13, UI07 More menu, Objectives Actual alignment): no count change.

### Owner decision

N5-23 (Docs new page template chips): WONT-FIX, kept by the owner decision of 29 Dec. The chips stay visible after typing. b427388 saw them stay when the keys go into the title, so the code that dismisses them on the first key press in the body is the open question for the builder, not a gap.

### Rows promoted to FIXED since 28 Dec (Pi PASS)

| Row | Evidence |
| --- | --- |
| UE07 | b427388 (7713): 4 rows, rest opacity 0, hover 1, focus 1, touch 1 |
| N5-20 | b427388 (7715 to 7718): `no-scrollbar`, one scroll container, 390 of 390, note ends in an ellipsis |
| N5-21 | b427388 (7719, 7720) rank 325 and 330 equal list; c07604f FAIL beyond 50; 344825b PASS "Rank 2 of 374"; 31eda0b "Rank 330 of 374" |
| N5-22 | b427388 (7723): 2 line Milestones text, Open roadmap 91 x 44 inside 390 |
| N4-19 | 31eda0b (7802): 1200 header 680, title 244 of 244, search 160; 1440 and 390 and 1024 as allowed |
| N7-20, f99695f 17 | 31eda0b (7803, 7804): empty Context sections show "Nothing in <section> yet" with an "Add to <section>" button; Context entry panel grows 440 to 787 px and the ticket panel 439 to 786 px. Judged from the row text; the N7-20 row has no status cell in GAPS.md |
| UG02, UH03, UH05, UH07, UH12, UH15, UH18, UH20 | Neo round 6 (7751 to 7759) |
| UG08, UG13 | Neo round 6 (7778, 7779) |
| UI06, UI15 | Neo round 5 (7646, 7647) |
| UL04, UL05, UL07, UL13 | Neo round 6 (7760, 7761, 7763, 7765) |
| UL15, UL17 | Neo round 5 (7657, 7658) |
| UM20, UM21 | Neo round 6 (7776, 7777) |
| R6-01, R6-02, R6-03, R6-07 | 31eda0b items 2, 7, 6, 8 (see GAPS.md "Round 6 findings, rows (30 Dec)") |

Round 5 and round 6 also gave a second PASS to rows that were already FIXED.

### Rows that moved or stayed short of FIXED

| Row | Status | Evidence |
| --- | --- | --- |
| UL09, UL12 | BUILT-UNSEEN to PARTLY | Round 5 and round 6: avatars 24 px and the 44 px touch grip CSS pass; composer position and row or column delete with Undo not tried |
| UF20 | PARTLY | Round 5: skeleton at 0.4 s but rows after 17 s (limit 3 s) |
| UI13 | PARTLY | Layout shift 0 but the list columns still narrow; round 6 adds R6-05 (sideways bar, title cut to 120 px) |
| N5-09 | PARTLY | Notes rows 40 and 48 px PASS in round 5; Inbox with a panel open not measured again |
| UF12 | PARTLY | Touch gap 4 px built, 390 role line hidden, not measured |
| PD09, PD11, PD15, PD17, PD19 | FIXED (inside the shared row, GAPS.md line 7195) | PD09 "No one yet", PD15 chevron, PD17 4 skeleton parts in round 5; PD11 and PD19 in Vc1 (already FIXED on 28 Dec) |
| PD10, PD12 | BUILT-UNSEEN | Saved tick not seen, 44 px at 390 not measured |
| UF09 | FIXED | Round 6: Team select on Workload (a 5 s lag is R6-04) |
| UH17, UM09, UI18 (round 6), N6-03, UH12 (round 5) | NOT TESTED in the round named | UH17 text has no check, UM09 has no blocker ticket, UI18 needs a read-only role, N6-03 needs a project with 1 milestone |

Note on the PD rows: PD09, PD15 and PD17 sit in the shared row at line 7195 and are not in the 19 rows above, so I left them out of the arithmetic. The FIXED floor may be 3 higher and the BUILT-UNSEEN ceiling 3 lower.

### Known failures closed since 28 Dec

N4-19 (chat header at 1200 px, 31eda0b PASS), N5-21 (rank beyond row 50, 344825b PASS), UE07 (Workload "..." at rest, b427388 PASS), R6-01, R6-02, R6-03, R6-07.

### Known failures still open

R6-04 (Workload team switch lag 5 s, cold load 12 s), R6-05, R6-06, R6-08, UF20 (rows at 17 s), UI13, R4-10, R4-18, UJ and Section 4 timing rows not re-measured, and every row in section 3 that this update does not name.

## 30 Dec evening update (2026-12-30, end of day)

Docs only. GAPS.md status cells were not edited, nothing was committed, the Pi was not touched. Rule kept: FIXED only with a Pi PASS (numbers or a picture) written on 30 Dec. Build checked: e06e043 (all sections below). Counts below are from the 30 Dec table, so FIXED is still a floor and BUILT-UNSEEN a ceiling.

Sections used: Playwright verify (30 Dec, agent v13), Playwright verify member session, Playwright verify seeded rows (agent v14), Neo visual verify e06e043, Neo firm workflow, and the e06e043 layout, redo table (called "Layout recheck" in the request). Not found in GAPS.md: a section named "Layout recheck" and one named "Docs and delete recheck". The checks 12b (Insights Try again) and 13 (project delete with Undo) sit inside Neo firm workflow and are used as the delete recheck. Four Pass bullets about Insights, delete Undo, Workload title and doc title sit under "Layout diagnosis" but count the same as the Neo visual verify list (13 screens), so I used them.

### Counts

| Status | 30 Dec | Net change | 30 Dec evening |
| --- | --- | --- | --- |
| FIXED (seen on the Pi) | 401 or more (floor) | +23 | 424 or more (floor) |
| BUILT-UNSEEN | up to 385 | -11 | up to 374 |
| PARTLY | 81 | -2 | 79 |
| OPEN | 94 | -9 | 85 |
| UNKNOWN | 147 | -1 | 146 |
| WONT-FIX or by design | 19 | 0 | 19 |
| INFO | 11 | 0 | 11 |
| Total | 1,138 | 0 | 1,138 |

Old status of some rows is not stated in any file. I took it as: OPEN for 279, 359, UA20, NF48, UD23, N4-02, N5-03; PARTLY for 45, UF32, N4-20; UNKNOWN for UA01; BUILT-UNSEEN for PD13 and UG17. If one is wrong, two buckets shift by 1.

### Rows promoted to FIXED this pass (23)

| Row | From | Evidence (build e06e043, section) |
| --- | --- | --- |
| 277 | BUILT-UNSEEN | v13: toast "Archived" with Undo, project not archived after Undo |
| 362 | BUILT-UNSEEN | v14: Owner picker opens, search empty on reopen |
| PD12 | BUILT-UNSEEN | v14: Open roadmap 91 x 44 px at 390 |
| PD13 | BUILT-UNSEEN | v14: phone panel shows Back with the Projects crumb (picture, the script rule did not match) |
| UB04 | BUILT-UNSEEN | v13: no "Saving" at open or 8 s later; Neo visual verify: Saving shows while typing, empty at rest |
| UE23 | BUILT-UNSEEN | v13: same check as UB04 (untouched doc only) |
| N4-08 | BUILT-UNSEEN | Neo visual verify: Untitled rows grey (92,92,86, 6.5:1) against titled rows in ink |
| N4-14 | BUILT-UNSEEN | Neo visual verify: phone task panel title 24 px / 600; layout redo check 7: textarea 24 px. The cut crumb is a new finding below |
| UG17 | BUILT-UNSEEN | v13: Undo button shown, comment back after Undo |
| RG04b | OPEN | v13: 0 hits of "build None" on /insights, /projects, release, / (page text only) |
| UA20 | OPEN | v13: @ in a comment lists Maya Okafor, Role Admin |
| NF48 | OPEN | v13: check-in sheet 390 x 844 at x 0, y 0 |
| N4-02 | OPEN | layout redo check 2: Due right 624 <= panel left 640, Progress hidden; Neo visual verify: Due and Progress end 10 px before the panel at 1024 |
| N5-03 | OPEN | Neo visual verify: skeleton, then "Try again" 88 x 44 at 12 to 18 s at 390; check 12b: Try again at 10.8 s |
| 279 | OPEN | v14: intake forms card lists the form, builder shows Preview and Copy link |
| 359 | OPEN | v14: Quality block 960 px wide, no overflow at 1440 |
| UD23 | OPEN | v14: Delete task gives one toast with Undo |
| 45 | PARTLY | v13: J moved `?project=` to the next row, K came back. Focus return after Esc was not re-run here |
| UF32 | PARTLY | v14: Build input at 390 is 120 x 44 px |
| N4-20 | PARTLY | layout redo check 3 and Neo visual verify: "Enter to create more" shows, 12 px, no wrap |
| UA01 | UNKNOWN | v14: Close inside the panel, 1440 right 1424 of 1440, 1024 right 1008 of 1024 (390 passed earlier, line 7679) |
| PD16, PD18 | BUILT-UNSEEN | Stale cleanup from GAPS-TRIAGE-30-Dec-2.md. The PASS is in Neo sweep round 7 (lines 7838, 7839), which is not one of the named sections |
| (Not counted) PD11, PD19, UE15 | already FIXED | Triage marks them stale. PASS exists (Vc1 28 Dec, 26 Dec). Only the UNKNOWN cell in GAPS.md is old; no count change |

Moved but not to FIXED: R6-05 from OPEN to PARTLY. Neo visual verify: Objectives with a panel open no longer scrolls sideways (1440 of 1440), but key result names still cut to about 120 px with an ellipsis.

### Stayed as they were

| Row | Status | Why |
| --- | --- | --- |
| UG21 | OPEN | member1 sees Delete task (8 menu items) |
| UF20 | PARTLY | Member session PASS only: members see "no access" on Workload. Owner cold load (17 s) has no new PASS |
| UH17 | already FIXED | Member session PASS is a second PASS (line 6322 says FIXED seen 26 Dec) |
| UI18 | UNKNOWN | Guest is the only read-only role and cannot open Objectives |
| N5-09 | PARTLY | Layout redo check 4: Tickets rows 48 px at 390 (PASS). But Neo visual verify: Tickets title cut to one letter. Inbox proposal rows not measured |
| N5-07 | FIXED | Second PASS only |
| UNK-13, UNK-16 | BUILT-UNSEEN | No PASS in the named sections; triage says live check needs a non-lead member and older items |
| UD05, UD18, NF35 | unchanged | v13 FAIL (controls 98 x 40; gone page has no link) |
| UD08, UA01 v13, 279 v13, 359 v13, UI18, PD12 v13 | n/a | NOT TESTED in v13; later v14 results used above |
| C42, C44, C49, 327-346, 319-325 | unchanged | PASS lines name rubric checks or row ranges, not single rows. Not promoted by id |

### Findings from these sections with no row id (not added to the total)

1. Tickets list at 390: title cut to one letter ("P...") by the chip, owner and date (Neo visual verify, medium).
2. Phone task panel head has no Back and the crumb reads "/ MER-98 / M" (medium). Phone key result panel crumb cut to "Key res", title 20 px against 24 px (low).
3. Work list at 1024 with a panel: milestone name shrinks to "M", panel breadcrumb 99 px for 140 px of text (low).
4. Try again gives no pressed look for 1.5 s (low). Home reflows 200 px when Team load arrives after an archive (low).
5. Passes without an id: tab title Workload and "Untitled" doc, delete and archive show a toast with Undo (check 13: restore took more than 2.5 s on two earlier runs), Insights Try again.
6. Neo firm workflow: F1 to F26 are product findings (no Type field at that build, Complete project missing, KR with no Target shows Missed, toasts stack). Type field and Complete are built since (1889b2d); not in the named sections, so nothing was promoted from them.

### Known failures still open from these sections

UG21, UD05, UD18, NF35, Tickets 390 title cut, phone panel crumbs, R6-04, R6-06, R6-08, UF20 owner cold load, UI13, R4-10, R4-18, and every row in section 3 not named above.

### Promoted this pass (list)

277, 362, PD12, PD13, UB04, UE23, N4-08, N4-14, UG17, PD16, PD18, RG04b, UA20, NF48, N4-02, N5-03, 279, 359, UD23, 45, UF32, N4-20, UA01.

## 30 Dec night update

Docs only. No code, no commit, no browser, the Pi was not touched. Rule kept: FIXED only with a Pi PASS (Neo or Playwright) on a build that contains the fix. BUILT-UNSEEN means a builder says done and it is pushed, but no Pi PASS yet. Counts below start from the 30 Dec evening table, so FIXED is still a floor and BUILT-UNSEEN a ceiling.

Builds, newest first, from `git log`: ab39751 (deployed, no Pi test yet), 51fdfcb (Go delete rule, green in CI, not a Pi test), ea6e142, ad7ee7b, 1889b2d. Pi evidence exists for 1889b2d, ad7ee7b and ea6e142 only. So every fix named only in the ab39751 commit title is BUILT-UNSEEN.

Sections read in GAPS.md: Playwright responsive sweep ad7ee7b, Neo re-check ad7ee7b (and its summary), Show more diagnosis, Chat search text diagnosis, Playwright verify ea6e142, Neo thorough docs and chat, Neo thorough projects and work, UE13 Projects small controls, and the builder batches Y, R, W, Z, J, H, X, B, G, S, V, Q, T, O, E, AB, A, U, K, P, D, L, F, M, 1, N, C. Other files: GAPS-TRIAGE-30-Dec.md, GAPS-TRIAGE-30-Dec-2.md, OWNER-DECISIONS-30-Dec.md, GO-DELETE-AUDIT-30-Dec.md, WALBOX-PROPOSALS-REVIEW-30-Dec.md, VI-AUDIT-30-Dec.md.

Not found: builder batches AA, AC to AX, AY, AZ and BA have no section in GAPS.md. Batch BB exists only as `PROJECTS-HEADER-API.md` and the working tree shows it as not committed, so it is not pushed and moves no row. There is no "Mockup" heading in GAPS.md, so no mockup final report was read from there.

### Counts

| Status | 30 Dec evening | Net change | 30 Dec night |
| --- | --- | --- | --- |
| FIXED (seen on the Pi) | 424 or more (floor) | +5 | 429 or more (floor) |
| BUILT-UNSEEN | up to 374 | +19 | up to 393 |
| PARTLY | 79 | +1 | 80 |
| OPEN | 85 | -8 | 77 |
| UNKNOWN | 146 | -6 | 140 |
| WONT-FIX or by design | 19 | +1 | 20 |
| INFO | 11 | 0 | 11 |
| Total | 1,138 | +12 | 1,150 |

How the change was made:

- 18 old rows moved: 5 to FIXED, 7 from OPEN to BUILT-UNSEEN, 4 from UNKNOWN to BUILT-UNSEEN, 1 from UNKNOWN to PARTLY, 1 from UNKNOWN to WONT-FIX.
- 12 new rows: PS-01 to PS-10 (Playwright sweep ad7ee7b), SM-01 (Show more), CS-01 (chat search text). New rows by status: BUILT-UNSEEN 8, OPEN 4.
- Old status was not written down for RJ17, RJ18, UM14, 354, R6-04 and R6-08 in any file after the evening update. I took it as OPEN (the triage files say OPEN for 354, RJ17, RJ18, UM14). For UF03, G03, OKR-5, UK12, UF24 and UG20 I took UNKNOWN (triage class NEEDS-OWNER). If one is wrong, two buckets shift by 1.
- Findings that have only a finding number (Neo docs, chat, projects and work, firm workflow F-numbers) are not rows and are not added to the total, as in the earlier updates. They are listed in the last table of this section.
- Nothing fell back from FIXED. The two FAILs in ea6e142 (board scrollers, task page words) are findings without a row id.

### Rows promoted to FIXED (5)

| Row | From | Evidence |
| --- | --- | --- |
| R6-06 | OPEN | Neo re-check ad7ee7b, Screen 3 and the summary scorecard line 3: name column 256 px or more at 640 to 1440, names not cut, panel at 1024 keeps names. Builder S. 390 is still PARTIAL (192 px) |
| UE13 | OPEN | Playwright responsive sweep ad7ee7b, last row: /projects at 768 and 390 has only the 1 px skip link under 44 px (was 51 and 55 on 1889b2d). Neo re-check Screen 5 on ea6e142: Rank 44 x 44, name 44, header buttons 44. Builders S and V |
| UD05, UD18 | OPEN | Builder batch C section, "(16) My tasks title buttons at 390 px: PASS" on 1889b2d: 12 buttons, all 44 px or more (was 98 x 40). Builder P |
| NF35 | OPEN | Builder batch C section, "(15) Guest intake wrong link: PASS" on 1889b2d: "Go to the CircleAI home page" link shown. Builder P |

### Rows moved to BUILT-UNSEEN (11)

| Row | From | Evidence |
| --- | --- | --- |
| UG21 | OPEN | Builder K (Delete task hidden unless creator, admin, owner), Builder AB (`CanDeleteTask` in Orbit), 51fdfcb green in CI, in ab39751. GO-DELETE-AUDIT lists the one test that must change. ea6e142 (7) ran as owner only, so no member test on the Pi |
| 354 | OPEN | Builder G: `bugs` how in `objectives.py`; Builder T read it in code. ea6e142 commit "Open bugs counts the Type field". No Pi number |
| RJ17, RJ18 | OPEN | Builders D, G, T: `phone-menu` and `phone-sheet`, tests in `ReleaseScope.test.tsx`. Not seen at 390 |
| UM14 | OPEN | ab39751 "44 px Settings nav and Import buttons". The ad7ee7b sweep still shows 20 nav links under 44 px at 768 |
| R6-04 | OPEN | Builder H (side calls wait 1 s, "Loading this team", Rebalance in parallel), ea6e142 "base calls wait 20 s", ab39751 "cold Workload and Rebalance in 5 base calls". Last Pi number is the ea6e142 baseline: cold load 9.9 s, Rebalance 7.8 s (Playwright verify ea6e142 (9)), which does not include the speed-up |
| R6-08 | OPEN | Builder D: label "Last due". Not seen |
| UF03 | UNKNOWN | Builders K and Q: Rebalance includes due-soon tasks and shows the range. ea6e142 baseline says the dialog text "Looking at everyone's load"; Neo thorough (9) says the range text was NOT TESTED |
| G03 | UNKNOWN | Builder K: "Suggested" and "Everyone else" in the assignee picker. Neo thorough (8): NOT TESTED, every member of the seed is over capacity |
| OKR-5 | UNKNOWN | Builder K: key results with no value left out of the score. Service test only |
| UK12 | UNKNOWN | Builder K: the scroll border already exists in `ThreadHeader.tsx`. Code read only |

### Other moves

| Row | From and to | Evidence |
| --- | --- | --- |
| UF24 | UNKNOWN to PARTLY | Neo thorough (10): a project with no release shows "No launch date" (PASS). Builder K reads the earliest release date, which no Pi run has seen |
| UG20 | UNKNOWN to WONT-FIX | Owner took the default (Builder K): keep the one line hint with the "Set up quality tracking" link, nothing to build |

### New rows

| Row | Status | What and evidence |
| --- | --- | --- |
| PS-01 | BUILT-UNSEEN | /settings logs a 404 on `GET /ai/admin/backups` at 1440 to 768 (sweep ad7ee7b). ab39751 "Settings backups answer without a 404" |
| PS-02 | BUILT-UNSEEN | /settings at 768: 20 nav links under 44 px (sweep). ab39751 "44 px Settings nav" |
| PS-03 | BUILT-UNSEEN | Project Board at 768 and 390: 47 card buttons under 44 px (sweep). ab39751 "Board card tap size" |
| PS-04 | OPEN | Board and Work at 390: "This project, load t..." clipped with no ellipsis (sweep) |
| PS-05 | OPEN | Project Home at 768 and 390: 43 and 14 targets under 44 px, mostly milestone column buttons (sweep). No commit names it |
| PS-06 | OPEN | Objectives at 390: 15 targets under 44 px, 11 buttons and 3 inputs (sweep) |
| PS-07 | OPEN | Project Roadmap at 768 and 390: 11 row buttons under 44 px (sweep) |
| PS-08 | BUILT-UNSEEN | Workload at 768 and 1024: 2 inputs under 44 px, row and subtitle boxes overlap; Inbox row spans overlap at 768 (sweep). ab39751 "Inbox and Workload overlaps" |
| PS-09 | BUILT-UNSEEN | Chat at 768 and 390: 3 targets under 44 px (sweep). ab39751 "chat tap sizes" |
| PS-10 | BUILT-UNSEEN | Home (/) at 390: 4 or 5 targets under 44 px (sweep). ab39751 "Home tap sizes" |
| SM-01 | BUILT-UNSEEN | Projects "Show more" gave no sign for 25.9 s at 1440 and 13.2 s at 390 (Show more diagnosis). ab39751 "Show more loads with feedback and pages are slices" |
| CS-01 | BUILT-UNSEEN | Chat search results show author and time but no text (Neo re-check Screen 2 C2). The diagnosis found no field mismatch, so the cause may be an empty body. ab39751 "chat search shows Attachment for empty text". Check with `GET /chat/search` on the Pi |

### Stayed as they were

| Row | Status | Why |
| --- | --- | --- |
| UA02 | OPEN | Neo re-check Screen 4 on ea6e142: at 1024 with a key result panel, State and Owner measure 0 x 0 (FAIL), although Builder S is in. New finding O1 |
| UI13 | PARTLY | Same FAIL as UA02 |
| R6-05 | PARTLY | Builder D built; at 1440 the list is 870 px and State and Owner show. Name cut not measured, and 1024 fails |
| UF20 | PARTLY | Cold load 9.9 s (was 17 s), still over the 3 s limit. ab39751 speed-up not tested |
| R4-10, R4-18, UF12, N5-09 | unchanged | No new Pi measure. R4-10 first load was not re-run, only the Show more page |
| UD08 | unchanged | NOT TESTED again, no test matrix doc in the seed |
| UG17, UG21 member run, UF07, UF11, UI08, UI11 | unchanged | no Pi PASS or still a ruling |

### Findings without a row id, status now (not added to the total)

| Fix or finding | Status | Evidence |
| --- | --- | --- |
| Docs title grows (W) at load, 1440 to 390 | FIXED | Neo re-check ad7ee7b Screen 1. After a resize it stays cut (D1), OPEN |
| Docs table header row, line below a last table, slash menu at the edge, quiet Delete forever, doc list at 768 | FIXED | Neo re-check ad7ee7b Screen 1 |
| Docs block menu Duplicate, Move up, Move down (Z) | FIXED | Neo re-check ad7ee7b (menu is narrow, D6 low) |
| Tab in the last cell (D2), callout icon (D3), Link a page parent line (D4) | BUILT-UNSEEN | Failed on ad7ee7b; ab39751 titles name all three |
| Docs checklist box 44 px (W8, D5) | BUILT-UNSEEN | Not tested without a coarse pointer, 24 px at 390 in Neo |
| Docs caret after Link a page (J F9), doc title line height (J F10), one error toast at a time (J F19) | FIXED | Builder batch C section (11), (13), (12) on 1889b2d |
| Chat delete with replies asks, "..." toolbar below 900 px, emoji "thumbs" order (Y) | FIXED | Neo re-check ad7ee7b Screen 2 (toolbar button is 36 px, so tap size stays BUILT-UNSEEN) |
| Chat header icons with a long topic (C1), search text (C2), Reconnecting pill, 390 tap sizes | BUILT-UNSEEN | Failed or not tested on ad7ee7b; ab39751 titles name them |
| Team filter works on the server (F3) | FIXED | Playwright verify ea6e142 (1). Neo thorough (3) had failed it on 1889b2d |
| Complete project, Reopen project labels, dialog closes at once, one Undo toast (F14) | FIXED | Playwright verify ea6e142 (2), (3). 1889b2d (1) had failed |
| Archive asks first | FIXED | Neo thorough (2) on 1889b2d |
| Title length limit 255 with counter, task panel title grows | FIXED | Playwright verify ea6e142 (4), (5) |
| Done toast shortens the title to 40 characters | FIXED | Playwright verify ea6e142 (8). The open blocker warning text (J F23) was not tested |
| Ticket Type field (F1), channel Project field (F4), required key result Target in service and form (F15), guest gone link | FIXED | Neo thorough (5), (4), (7), (15) on 1889b2d |
| "Set a target first" composer hint (J F18), one project count (F22), one vocabulary (Backlog, Sub-tasks) | BUILT-UNSEEN | ea6e142 (7) failed the words on the task page; ab39751 names the fix |
| Board columns with their own scrollbar | OPEN | Playwright verify ea6e142 (6) FAIL: 2 inner scrollers at 1440; ab39751 changes only the card tap size |
| Task page menu says "Delete task" with no confirm, not "Move to trash" | OPEN | Playwright verify ea6e142 (7) FAIL; owner decision needed on the wording |
| Roadmap at 390 is a list of arrows, chart unusable | OPEN | Responsive walk Roadmap [high]; name column is only PARTIAL at 390 |
| Work list title column and header chrome (8 controls, 140 to 230 px) | OPEN | Neo thorough and responsive walks; Walbox proposals 16 and 17 |

### Known failures still open

UA02, UI13, R6-05, UF20 (9.9 s cold), R4-10 (first load of Projects, 11 s), R4-18, N5-09, UD08 not tested, PS-04, PS-05, PS-06, PS-07, board scrollers, Roadmap at 390, docs title after a resize (D1), and every row of section 3 that this update does not name.

### The 15 highest-value open items

1. One Neo and Playwright pass on ab39751. It decides 19 BUILT-UNSEEN rows at once (all PS rows with a fix, SM-01, CS-01, UM14, Docs D2 to D4, chat header and search, one vocabulary).
2. Objectives at 1024 with a key result panel: State and Owner hidden (UA02, UI13, R6-05, finding O1). Failed twice after fixes.
3. Workload cold load and team switch (R6-04, UF20): 9.9 s cold, Rebalance 7.8 s. Re-measure on ab39751 against the 3 s limit.
4. Projects first load (R4-10, 11 s) and Show more (SM-01): the server still rebuilds every project per page unless the ab39751 slice change works. Measure both.
5. UG21 with a real member login: Delete task hidden and the service answers 403 (the Pi test has only run as owner).
6. Board columns with their own scrollbars (ea6e142 (6) FAIL), up to four bars on one screen.
7. Roadmap at 390: a chart of arrows with no bar or date.
8. PS-05, PS-06, PS-07 touch targets on Project Home, Objectives and Roadmap at 768 and 390 (no fix built).
9. Work list at 390 and 1024: no owner shown on a phone, title column cut, 5 toolbar rows (Walbox proposals 16, 17 and 23).
10. Task page against task panel: same words, same order, "Delete task" with no confirm (ea6e142 (7), proposal 21).
11. Chat search text (CS-01): confirm with `GET /chat/search` whether the body is empty or the old build was running.
12. Docs title cut after a resize (D1) and checklist box size at 390 (D5).
13. UF03, G03, OKR-5, UF24: need one over-capacity person with movable tasks and one project with a release date on the Pi to see them at all.
14. N5-09 Tickets and Inbox rows at 390 and 768 (title cut to one letter, row spans overlap).
15. R4-18 Activity title "You were assigned a task", and PS-04 (clipped text on Board and Work at 390), which has no builder yet.

### Owner decisions still waiting

Applied by "take the defaults" and built, so not waiting: Workload extras (only G03), Rebalance range, launch date, who deletes a task, empty quality fields, key result roll-up, thread header, paging and cache, Complete project, Type field, Teams link, required Target.

From OWNER-DECISIONS-30-Dec.md, no ruling yet:

- Q9 UF07: Rebalance dialog against its board (accept or send a list).
- Q10 UF11: Workload team view against its board.
- Q11: empty lane for a Who person with no cards (recommend no).
- Q12 UI08: toast style, global white card or the dark pill.
- Q13 UI11: comma as decimal mark in check-ins (recommend accept both).
- Q1 rest: G01, G02, G05, G07, G08 stay unbuilt. Confirm "build none".
- N2-04 where Switch workspace lives. UH11 check-in as a page or a panel.
- Home header and Settings look: N4-09, N7-11, UE14 to UE17, G09.
- Own words needed: product name and logo, audio deletion period (saving deletes audio), Chat and Docs switch-off (UNK-1).
- Things only you can give: a second member and a guest login, a model key and microphone, an iPad or touch phone, a project with release tracking, an over-capacity person with movable tasks, a blocker ticket, a yes to delete old Pi backups (DB-COPIES), the keep-2 rule for old binaries, a yes to purge `PW test` and `UX test` projects, a mailbox for NF39 to NF42.

From WALBOX-PROPOSALS-REVIEW-30-Dec.md (29 proposals: ADOPT 9, MERGE 14, REWORD 5, DROP 1), none applied to DESIGN-SYSTEM.md:

- P21 property order: Part C3 item 3 (Status, Priority, Owner, Due, Start, Labels, Feature, Milestone) or the proposal's order (Status, Owner, Due, Start, Priority, Points, Labels, Feature, Milestone).
- P24: is a Cancel button for slow loads wanted.
- A yes or no on the whole list (the 9 ADOPT, 14 MERGE, 5 REWORD, 1 DROP).

From GO-DELETE-AUDIT-30-Dec.md:

- Should "purge" also need the creator check. Today only a live task moved to the trash is checked; a task already in the trash is not. Say which in the PR text.

Board decisions in docs/build (Projects, Objectives, Alignment, My OKRs):

- PROJECTS-PRIVATE-review.md section 13, questions 2 to 12: who counts as management (custom role), admin Done or transfer, merge Lead into Owner, retire the service Archive, does Done lock a project, tasks in a Done project, who invites an Editor, integrations on private projects, removed members, sidebar cap, one-person private project. Question 1 is answered.
- PROJECTS-HEADER-review.md section 10, questions 1 to 6 (headline wording, Done in the total, drop the 7 stat cards, count per load, Decisions count pill, key result meter). The 30 Dec "Projects header v2" mockup and batch BB supersede most of it, but the answers are not written down. The v2 questions the owner raised (all objectives drop-down, Rank "Move to top") need a short written ruling.
- OKR-ANALYSIS.md, 6 questions with defaults: committed or stretch, weekly or monthly nudge, who adds a key result to a team objective, meeting-made check-in, who sets a team, confidence for guests.
- BOARD-assignment-review.md, 6 questions: numbers or words for teammates' load, warn or block over capacity, who may re-assign, must the new owner accept, Group by Person as a Display option or a tab, where Mine lives.
- Objectives, Alignment and My OKRs v2 mockups (`alignment-v2.dc.html`, `my-okrs-v2.dc.html` are not committed): GAPS.md has no "Mockup" heading and no final report, so no decision from them is recorded.

From VI-AUDIT-30-Dec.md (Status: needs a native review, nothing is final):

- Task: "Công việc" (156 lines) or "nhiệm vụ" (135 lines) or "việc" (45). Recommended: Công việc. About 135 lines would change.
- Sub-issue and issue: "công việc con" (recommended) against "nhiệm vụ con" and "vấn đề".
- Key result: "Kết quả chính" (41) against "kết quả then chốt" (7). Recommended chính; owner decides.
- Workload: "Khối lượng việc" (7) against "khối lượng công việc" (1).
- Release: "Bản phát hành" as noun, "Phát hành" as verb (16 against 10 now).
- Ticket: "Phiếu" (13) against "yêu cầu" (1).
- Owner of an item: "Người phụ trách"; owner of the workspace: "Chủ sở hữu".
- Workspace: "Không gian làm việc", short "Không gian" under 16 characters.
- Also: the 40 term glossary, the 12 lines with a wrong meaning (section 2c), "…" against "..." in 62 lines, and the 35 shorter forms for narrow controls (section 2f).

## 30 Dec late update (after builds 6abc02a and gate 13)

Docs only. No code, no commit, no browser, the Pi was not touched. Rule kept: SEEN-PASS-ON-PI needs a Neo or Playwright section on the Pi that says PASS for that exact behaviour.

Status words used here:

| Word | Meaning | Old name |
| --- | --- | --- |
| SEEN-PASS-ON-PI | A Pi section says PASS for it | FIXED |
| FIXED-UNSEEN | It is in a build that was tested on the Pi, but no section tested that behaviour | BUILT-UNSEEN |
| FIXED-IN-CODE | A commit title names the fix, and no Pi-tested build holds it yet | BUILT-UNSEEN |
| STILL-OPEN | A Pi section says FAIL, or nothing built | OPEN or PARTLY |
| NEEDS-OWNER | It waits for a ruling | part of UNKNOWN |

Sections read (all in GAPS.md, after "Neo re-check ab39751"): Neo re-check ab39751 (pictures in `docs/build/shots-pi/2026-12-30-neo12/`), Neo verify Projects header v2 on build 357b691 (`.../2026-12-30-neo13/`), Neo verify 6abc02a (`.../2026-12-30-neo14/`). No section is named "gate 13". I took it as the neo13 run, the Projects header check. The newest commit, 5967b51a, is on no tested build, so everything it names is FIXED-IN-CODE at best, taken from its commit title only. GAPS.md has no sections for builder batches BG to CC (the last ones are batches R, W, Z, J, H, X, B, G, S, V, Q, T, O, E, AB, A, K, P, D, L, F, M, 1, N, C), so no row moves from them.

### 1. Status moves

Rows with an id (counted in the totals):

| Row | Old | New | Evidence |
| --- | --- | --- | --- |
| PS-01 Settings 404 on backups | FIXED-UNSEEN | SEEN-PASS-ON-PI | Neo re-check ab39751, Settings: `/ai/admin/backups` answers 200, no console warning, text "Backups are off..." |
| SM-01 Show more gives no sign | FIXED-UNSEEN | SEEN-PASS-ON-PI | Neo re-check ab39751, Projects: "Loading 50 more..." at 161 ms, focus on the first new row (`neo12/40-showmore-1.png`). Neo verify 6abc02a item 1: 3.9 s then 2.4 s |
| CS-01 Chat search rows show no text | FIXED-UNSEEN | SEEN-PASS-ON-PI | ab39751 FAIL (`neo12/32-chat-search.png`). 6abc02a item 5 PASS: name, time and a 2 line snippet with the match marked, at 1440 and 390 (`neo14/05-chat-search-1440.png`, `05-chat-search-390.png`) |
| PS-09 Chat tap sizes at 390 | FIXED-UNSEEN | FIXED-IN-CODE | ab39751 FAIL: Members icon 32 x 32, author link 73 x 16 (`neo12/33-chat-390.png`). Commit 5967b51a "Members button and author link 44 px on phone". Not seen |
| PS-05 Project Home targets at 768 and 390 | STILL-OPEN | FIXED-IN-CODE | Commit 5967b51a "44 px targets on Project Home". Not seen |

Findings with no row id (not in the totals, as in the earlier updates):

| Finding | Old | New | Evidence |
| --- | --- | --- | --- |
| Docs: Tab in the last table cell adds a row (D2) | FIXED-UNSEEN | SEEN-PASS-ON-PI | ab39751 FAIL (`neo12/05-table.png`). 6abc02a item 6 PASS: third row added (`neo14/06-table-tab-1440.png`) |
| Docs: callout shows a line icon (D3) | FIXED-UNSEEN | SEEN-PASS-ON-PI | ab39751 PASS (`neo12/03-callout.png`) |
| Docs: Link a page shows the parent line (D4) | FIXED-UNSEEN | SEEN-PASS-ON-PI | ab39751 PASS (`neo12/11-linkparent.png`) |
| Docs: table is the width of the text column | FIXED-UNSEEN | STILL-OPEN | ab39751: 361 to 658 px against 824. 6abc02a 6b: 793 px against 824, starts 9 px right (`neo14/06-table-tab-1440.png`) |
| Docs: no caret under a table (6c) | new | STILL-OPEN | 6abc02a 6c: typing there fired global shortcuts and opened New task |
| Docs: trashing the open page lands on the Docs index | STILL-OPEN | FIXED-IN-CODE | FAIL on both ab39751 and 6abc02a (`neo14/10-trash-landing-1440.png`). Commit 5967b51a "trashing the open doc lands on the Docs index" |
| Docs: slash menu rows in Vietnamese | STILL-OPEN | SEEN-PASS-ON-PI | ab39751 FAIL, 6abc02a item 8 PASS, 40+ rows (`neo14/08-slash-vi-1440.png`) |
| Docs: slash group labels and block menu aria names in Vietnamese (8b, 8d) | STILL-OPEN | STILL-OPEN | 6abc02a: 6 group labels stay English, aria names English |
| Docs: `@` picks pages as an inline link | FIXED-UNSEEN | SEEN-PASS-ON-PI | 6abc02a item 7: group "Pages", 4 rows, inline link (`neo14/07-mention-1440.png`). No parent line and a 769 px popup stay STILL-OPEN (7, 7b) |
| Chat: header icons stay on screen with a long topic (C1) | FIXED-UNSEEN | SEEN-PASS-ON-PI | ab39751: last icon right edge 1428 of 1440, 1268 of 1280, 1012 of 1024, 760 of 768, 382 of 390 (`neo12/30-chat-hdr-*.png`) |
| Chat: 390 message "..." covers text | new | STILL-OPEN | 6abc02a R1: about 16 px buttons on message text (`neo14/r-chat-390.png`) |
| Chat: search says "just now" for old messages (5b), panel focus and channel name (5c) | new | STILL-OPEN | 6abc02a 5b, 5c |
| Projects: Show more keeps rank order | STILL-OPEN | SEEN-PASS-ON-PI | FAIL on ab39751 and on 357b691 (page 1 was ranks 368-417). 6abc02a item 1 PASS: ranks 1-50, then 150 rows strictly ascending (`neo14/01-projects-1440.png`) |
| Projects: "Still working..." after 4 s | STILL-OPEN | SEEN-PASS-ON-PI | 357b691 item 9 FAIL (not in build). 6abc02a item 2 PASS: hint at 4.96 s |
| R4-10 Projects first load | STILL-OPEN | STILL-OPEN | 6abc02a 2b: cold open 18 s at low load |
| Insights: "N of M projects serve an objective" counts every project | STILL-OPEN | SEEN-PASS-ON-PI | ab39751 FAIL ("0 of 50"). 6abc02a item 3 PASS: "13 of 417" (`neo14/03-insights-1440.png`) |
| Insights: first load error and 400 copies of the sentence (3b) | new | STILL-OPEN | 6abc02a 3b |
| `/projects/<id>/board` redirects | STILL-OPEN | SEEN-PASS-ON-PI | ab39751 FAIL (blank body). 6abc02a item 9 PASS (`neo14/09-board-redirect-1440.png`) |
| Work list: task rows have one height per width | STILL-OPEN | SEEN-PASS-ON-PI | 6abc02a item 4: 40 px at 1440 and 1280, 48 px at 1024, 768, 390, 0 wrapped dates (`neo14/04-work-*.png`). ab39751 had rows of 40 to 74 px |
| Work list: "No tasks yet" wraps (4b), 390 titles cut and 4 toolbar rows (4c), "Blocks 1" chip cut (4d), Show more under the sticky bar (4e) | new | STILL-OPEN | 6abc02a 4b to 4e |
| Board status names are Title Case ("In Progress", "Todo") | STILL-OPEN | NEEDS-OWNER | ab39751 and 6abc02a 4c still show them. Needs the seed ruling (table 2, row 8) |
| Board columns scroll as one | FIXED-UNSEEN | FIXED-UNSEEN | ab39751 says rule 17 followed but has no measure. Commit 357b691 "Board scrolls as one" is in 6abc02a, not tested |
| Vietnamese: one word for sub-tasks | STILL-OPEN | FIXED-IN-CODE | ab39751 FAIL: "việc con" and "Công việc con". Commit 5967b51a "one Vietnamese word for sub-tasks". Which word is table 2, row 2 |
| Language switch label ("English screen text") | STILL-OPEN | FIXED-IN-CODE | ab39751 and 6abc02a 8g FAIL. Commit 5967b51a "language switch label". Moving it to Account settings per person is table 3, proposal 44 |
| Vietnamese trash text ("Đã xóa 4 giờ" lacks "trước", heading says "Tài liệu") | new | STILL-OPEN | 6abc02a 8f |
| Settings nav at 390 is 48 px | FIXED-UNSEEN | SEEN-PASS-ON-PI | ab39751: 21 links, 339 x 48 (`neo12/50-settings-390.png`). Only 390. The 768 check (PS-02) and the Import buttons (UM14) are still unseen |
| Projects header v2: Move to top in the Rank menu | new | SEEN-PASS-ON-PI | 357b691 item 7: rank 1, disabled items on rank 1 (`neo13/1440-17-moved-to-top.png`). It took 24 s with no toast, so the speed stays STILL-OPEN |
| Projects header v2: lead avatar stack filters, URL keeps lead and objective, phone Filters sheet, 44 px targets | new | SEEN-PASS-ON-PI | 357b691 items 3, 5, 10 (`neo13/1440-08-lead-filtered.png`, `390-12-filters-sheet.png`) |
| Projects header v2: objective menu counts say "0 projects" (server count needed) | new | STILL-OPEN | 357b691 item 2, `neo13/1440-02-objective-menu.png` |
| Projects header v2: list shows old rows 8 s after a filter, count line already new | new | STILL-OPEN | 357b691 items 2 and 3 |
| Projects header v2: empty filter result says "No projects yet" | new | STILL-OPEN | 357b691 item 8, `neo13/1440-20-empty-result.png` |
| Projects header v2: sticky block height, no shadow, 164 px at 1024 and 768, 231 px pinned on the phone | new | STILL-OPEN | 357b691 item 4 and item 5 sticky lines (`neo13/1024-10-sticky.png`) |
| Projects header v2: dropdown says "Objectives", not "All objectives" | new | STILL-OPEN | 357b691 item 1 |
| Projects header v2: "Lead" and "State" against the board's "Owner" and "Status" | new | NEEDS-OWNER | 357b691 item 1. Table 2, row 3 |

Rows that stayed as they were, because none of the three sections tested them: PS-02, PS-03, PS-08, PS-10, UM14 (FIXED-UNSEEN), PS-04, PS-06, PS-07 (STILL-OPEN, the 5967b51a title names "Objectives source" and "Roadmap panel" targets, which is not enough to move them), UG21, 354, RJ17, RJ18, R6-04, R6-08, UD08, UA02, UI13, R6-05, UF20, R4-18, N5-09, UF12, and every UNKNOWN and NEEDS-OWNER row of the night update.

### 2. Totals

Net change in the old names. Moves of rows with an id: 3 to SEEN-PASS-ON-PI, 1 FIXED-UNSEEN row to FIXED-IN-CODE (no bucket change), 1 STILL-OPEN row to FIXED-IN-CODE. No new row ids, so the total stays 1,150.

| Status (old name) | 30 Dec night | Net change | 30 Dec late |
| --- | --- | --- | --- |
| FIXED, seen on the Pi (SEEN-PASS-ON-PI), floor | 429 or more | +3 | 432 or more |
| BUILT-UNSEEN (FIXED-UNSEEN and FIXED-IN-CODE), ceiling | up to 393 | -2 | up to 391 |
| PARTLY | 80 | 0 | 80 |
| OPEN | 77 | -1 | 76 |
| UNKNOWN (holds the NEEDS-OWNER rows and the needs-Pi rows) | 140 | 0 | 140 |
| WONT-FIX or by design | 20 | 0 | 20 |
| INFO | 11 | 0 | 11 |
| Total | 1,150 | 0 | 1,150 |

In the new words: SEEN-PASS-ON-PI 432 or more, FIXED-UNSEEN plus FIXED-IN-CODE up to 391 (2 rows with an id are FIXED-IN-CODE for sure, PS-09 and PS-05, the split of the older ones was never written down), STILL-OPEN 156 (PARTLY 80 plus OPEN 76), NEEDS-OWNER and needs-Pi rows 140 (not split), WONT-FIX 20, INFO 11.

The finding rows above have no id and are not in these counts. By their own status: SEEN-PASS-ON-PI 14, FIXED-IN-CODE 3, FIXED-UNSEEN 1, STILL-OPEN 14, NEEDS-OWNER 2 (34 in all).

### 3. Owner decisions pending

Table 1 has the rulings you can give in one line each. Defaults are mine, from the files named.

| # | Question | Recommended default | Where described |
| --- | --- | --- | --- |
| 1 | Vietnamese word for task: "Công việc", "nhiệm vụ" or "việc" | Công việc (about 135 lines change) | VI-AUDIT-30-Dec.md |
| 2 | Vietnamese word for sub-task and issue (commit 5967b51a already picked one word, not stated in its title) | "công việc con" | VI-AUDIT-30-Dec.md; Neo re-check ab39751 (two forms seen) |
| 3 | Key result wording: "Kết quả chính" or "kết quả then chốt" | Kết quả chính | VI-AUDIT-30-Dec.md |
| 4 | Workload: "Khối lượng việc" or "khối lượng công việc" | Khối lượng việc | VI-AUDIT-30-Dec.md |
| 5 | Release, ticket, owner and workspace words | Bản phát hành (noun) and Phát hành (verb), Phiếu, Người phụ trách for an item and Chủ sở hữu for the workspace, Không gian làm việc (short: Không gian) | VI-AUDIT-30-Dec.md |
| 6 | Last two columns of the Projects table: Lead and State, or Owner and Status | Keep Lead and State (the live words match the rest of the app), change the board | Neo verify Projects header v2, item 1 |
| 7 | Walbox proposals 1 to 45: approve by number | ADOPT 2 3 8 9 13 20 25 26 29 30 32 36. MERGE 1 6 7 10 11 14 16 17 18 19 22 23 24 27 31 33 34 35 37 38 40 42 43 45. REWORD 4 5 12 15 21 39 41 44. DROP 28. Also pick the property order in 21 (Part C3 item 3 against the proposal) and say if 24 gets a Cancel button | WALBOX-PROPOSALS-DECISION-SHEET.md |
| 8 | Seed board status names: "In Progress" and "Todo" or sentence case | Sentence case ("In progress", "To do"), seed change plus one data fix for existing workspaces | Neo re-check ab39751 (terms section), Neo verify 6abc02a 4c, proposal 21 |
| 9 | Objectives, Alignment and My OKRs: 22 decisions | Take the default written after each question. Three need a real look: 2 (sticky height, 357b691 measured 160 px against the 120 px limit on Projects), 18 (admin may check in for another owner) and 19 (check-in rhythm) | OBJECTIVES-ALIGNMENT-MYOKRS-BUILD-PLAN.md, Section C |
| 10 | Apply the Go all-milestones route patch (one call replaces 417 milestone calls) | Yes, after `go vet` and the tests on a machine with Go (Go is not on this PC). A cold Projects open is still 18 s | GO-ALL-MILESTONES-ROUTE-DESIGN.md, `docs/build/patches/all-milestones.patch` |
| 11 | Scrub the Pi Tailscale IP, key file name and login name from the public repo | Yes. Replace them with environment variables in `e2e/playwright/run.sh` (line 6 and lines 19 to 25), GAPS.md (lines 4900 and 7453) and docs/PLAN.md (line 65, a host name). Rewriting git history is a separate ruling | SELF-HOST-AUDIT-30-Dec.md (secrets table) |
| 12 | Licence | One licence file at the repo root, the same as `base/LICENSE`, because the README already points there and `service/` has none | SELF-HOST-AUDIT-30-Dec.md, first finding |
| 13 | Four private-project leak checks (calendar feed, guest share pages, public intake forms, workspace templates) | Yes to all four, built as one hook `on_project_access_changed` that runs when a project turns private or a member is removed | PROJECTS-PRIVATE-review.md, audit rows 7 to 10 and the hook at line 175 |
| 14 | Older rulings still waiting (Rebalance and Workload team view boards, toast style, comma decimal, empty Who lane, Switch workspace place, check-in page or panel, Home and Settings look, product name, audio period, Chat and Docs switch-off, private-project questions 2 to 12, Projects header review questions, OKR-ANALYSIS, BOARD-assignment) | Defaults as written in each file | "Owner decisions still waiting" in the 30 Dec night update above |

Table 2 has Walbox proposals 46 to 61, from `## Proposed Walbox additions (2026-12-30)` in DESIGN-SYSTEM.md. They are not in the decision sheet. The recommendation is my own read and I did not check each against all of Part C. Counts: ADOPT 8, MERGE 8.

| # | Question | Recommended default | Where described |
| --- | --- | --- | --- |
| 46 | Sticky block counted from the top of the window, under 25 percent of its height, filters in a sheet below 1100 px, shadow when stuck | ADOPT (merge the numbers into 17) | DESIGN-SYSTEM.md rule 46, Neo verify Projects header v2 item 4 |
| 47 | Choice menus show counts computed on the server, options with a count first | ADOPT | rule 47, header v2 item 2 |
| 48 | A server-filtered list shows loading at once and the count line waits for the answer | MERGE with 24 | rule 48, header v2 items 2 and 3 |
| 49 | Ranked list pages are slices from rank 1, Show more adds below | ADOPT | rule 49, header v2 item 6, passed on 6abc02a |
| 50 | Empty filtered result says "No ... match these filters" with Clear filters | ADOPT | rule 50, header v2 item 8 |
| 51 | Move commands show at once with an Undo toast, impossible ones are greyed | MERGE with 8 and 19 | rule 51, header v2 item 7 |
| 52 | Trash or delete sends you to the list, never to a neighbour | MERGE with 7, 38 and 42 (same rule) | rule 52, ab39751 and 6abc02a docs trash |
| 53 | Sticky bar gives its scroll area `scroll-margin-top` equal to its height | ADOPT | rule 53, 6abc02a 4e |
| 54 | An empty row keeps the row height of its siblings | MERGE with 16 and 45 | rule 54, 6abc02a 4b |
| 55 | Labels and aria names inside the editor go through the locale dictionary | MERGE with 41 | rule 55, 6abc02a 8b and 8d |
| 56 | A relative time uses the item's own time, "just now" only under 1 minute | ADOPT | rule 56, 6abc02a 5b |
| 57 | A popup list is at most 480 px wide and truncates long titles | MERGE with 6 and 34 | rule 57, 6abc02a item 7 |
| 58 | Click under the last block puts the caret in the last block, a stray letter fires no global shortcut | MERGE with 3 | rule 58, 6abc02a 6c |
| 59 | Page links are stored as relative paths and open in the same tab | ADOPT | rule 59, 6abc02a 7b |
| 60 | On a phone, a row "..." has a 44 px target in its own column and never covers text | MERGE with 11 and 40 | rule 60, 6abc02a R1 |
| 61 | A list that can reach hundreds of cards shows 20 first with "Show all", the repeated sentence once | ADOPT | rule 61, 6abc02a 3b |
