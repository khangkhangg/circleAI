# GAPS triage of UNKNOWN rows, part 2, 30 Dec 2026

Docs only. No code or other doc was edited, nothing was committed, no Pi or browser was used. This file continues GAPS-TRIAGE-30-Dec.md (70 rows). It covers the UNKNOWN rows that file left out: rows named in the 27 and 28 Dec owner lists and GAPS-REVIEW-1 to 3, plus the unnamed "needs a second member, microphone, key, iPad" boxes of GAPS.md (lines 78 to 288) and the "Not tested" lines that name the same setup. Unnamed boxes got ids UNK-1 to UNK-45. Several boxes that need the same thing are grouped in one row.

Classes: BUILT-UNSEEN (code does it, no Pi check), OPEN (not built), NEEDS-OWNER (ruling, approval, key, second member, data, or a live Pi check), NEEDS-GO, NEEDS-DEVICE (a named device), WONT-FIX. One extra class, STALE, marks rows that already have a Pi PASS in GAPS.md, so only the UNKNOWN cell is out of date. Code reads are shallow where the row says "not traced". Paths are under `base/apps/web/src/features` unless they start with `service/`.

Corrections to the first file: the "release picker" of RJ17 is `circleai/release/ReleaseScope.tsx` (ReleasePage.tsx:131 passes `onSelect`), and the same file holds the RJ18 dialog. The 3015 line in GAPS.md that says `service/circleai` has no notice code is stale: `service/circleai/inbox.py:370` (`read_notices`) and `service/circleai/mail.py:135` (`accepted_for`) exist.

## Counts

| Class | Rows |
| --- | --- |
| STALE | 5 |
| BUILT-UNSEEN | 2 |
| OPEN | 1 |
| NEEDS-OWNER | 58 |
| NEEDS-DEVICE | 10 |
| NEEDS-GO | 0 |
| WONT-FIX | 0 |
| Total | 76 |

Several rows group more than one id or box, so 76 rows stand for more than 76 UNKNOWN items.

## Table A. Named rows not in part 1

| Row id | Class | File or reason | One-line fix (OPEN only) |
| --- | --- | --- | --- |
| PD11 | STALE | Open roadmap focus ring: Vc1 PASS 28 Dec, GAPS.md 7347 (2 px gap, 4 px ring). Only the UNKNOWN cell remains | |
| PD16 | STALE | Objective picker 448 x 332, no sideways scroll: PASS GAPS.md 7838 | |
| PD18 | STALE | Archive closes the panel, clears `?project=`: PASS GAPS.md 7839 | |
| PD19 | STALE | Comment edit and delete: PASS GAPS.md 7348 (Enter saves, Delete removes) | |
| UE15 | STALE | Roles cap of 5 plus "n more": FIXED seen 26 Dec, GAPS.md 6344 | |
| UH17 | NEEDS-OWNER | Round 6 NOT TESTED: the project list row text has no check; a live look at the row text is needed. Code not traced | |
| UI17 | NEEDS-OWNER | Panel section heads measure 14 px / 600 and pass; the owner has not ruled, so the row cannot close (28 Dec question 6) | |
| UH11 | NEEDS-OWNER | Check in is a page link, not a panel; built as a page (GAPS.md 6056 `ProjectPanel.tsx` test c3cc713). Owner picks page or panel (question 12) | |
| N2-04 | NEEDS-OWNER | Where Switch workspace lives; recommendation top menu plus one phone More row (question 10) | |
| PRIV-Q1 | NEEDS-OWNER | Private projects: what admins see (`docs/build/PROJECTS-PRIVATE-review.md` Q1); recommend name, owner, status, numbers, logged "Add myself" | |
| G09 | NEEDS-OWNER | Workload "Visible to you and managers" line placement in the member panel (GAPS.md 5975); owner decision | |
| N4-09 | NEEDS-OWNER | Home header is loud (45 of 92 done, Launch date at 20 px bold); round 5 named it an owner decision | |
| N7-11 | NEEDS-OWNER | Home header lines at 3 sizes against the plan's one 14 px muted line (GAPS.md 6375, 6397); same owner decision as N4-09 | |
| UE14 | NEEDS-OWNER | Settings: shadows on 21 to 29 elements, section titles 13 px underlined (GAPS.md 4954); owner decision whether to use hairlines | |
| UE16 | NEEDS-OWNER | Inbox: bordered rows, no row selected while the panel is open (GAPS.md 4956); owner decision | |
| UE17 | NEEDS-OWNER | Bell says "You're all caught up" (`inbox/pages/InboxPage.tsx:82`) while the sidebar badge says 168; owner picks the wording or a shared number | |
| Paging (N8-04, N9-01, N10-11, UF20, R4-10) | NEEDS-OWNER | Server paging or cache for the Projects and Workload picker and lists; round 5 skipped them (28 Dec question 13). Needs a service design call, not a small edit | |
| WL-SCAN | NEEDS-OWNER | Rank the 200 scanned projects by cached task count; it changes which 50 projects show (`service/circleai/workload.py:21-22`, question 14) | |
| STATUSES-EP | NEEDS-OWNER | May the app use the undocumented all-statuses endpoint `GET /api/v1/workspaces/{ws}/statuses` (question 15) | |
| DB-COPIES | NEEDS-OWNER | Delete old Pi database copies `circleai.sqlite.before-*` (229 MB), wal copies (656 MB) and `db_backups` (4.1 GB). Needs a yes, then Pi access (27 Dec question 1) | |
| DEPLOY-KEEP2 | NEEDS-OWNER | `deploy.sh` is not in this repo (`grep orbit.before` finds only docs); it lives on the Pi. Fix is "keep the newest 2" (27 Dec question 2) | |
| PURGE-TEST | NEEDS-OWNER | Purge about 50 `PW test 2026-12-2x` and `UX test` projects; project delete answers 400, archive needs `{archived: true}` (27 Dec question 3, 28 Dec section 5) | |
| NAME-LOGO | NEEDS-OWNER | Product name and logo ruling (26 Dec, still open) | |
| VI-WORDING | NEEDS-OWNER | Vietnamese wording ruling (26 Dec, still open); `circleai/vi.ts` is ready to take changes | |
| AUDIO-RET | NEEDS-OWNER | Audio deletion period: the setting exists (`service/circleai/settings.py:57` allows 7, 30, 90 days or never; `circleai/settings/DataRules.tsx:14-52`); saving a period deletes audio, so the owner must approve one | |
| MAIL | NEEDS-OWNER | Mail provider for invites, recovery and notices; recommend Resend. `service/circleai/mail.py` already sends intake mail | |
| REBAL-DATA | NEEDS-OWNER | UF04, UF05, UF06, UF22, UF23 need data: an over-capacity person with movable tasks | |
| BLOCKER-TKT | NEEDS-OWNER | UM09 needs one blocker ticket; all 63 tickets are low | |
| REL-TRACK | NEEDS-OWNER | RJ16, UF25 to UF29, Q03 need release tracking turned on in a project | |
| H-MEMBER-HF | NEEDS-OWNER | Member and guest roles on Harbor & Finch: `member1` and guest have no workspace there (GAPS.md 6658); needs second-member accounts added | |
| UF12-390, UK05, UM01-UM04, UH09 | NEEDS-DEVICE | iPad or a real touch device: touch drag at 390, UF12 role gap on touch, hover rows UM01 to UM04 and UK05 (Neo cannot hover, Playwright can) | |

## Table B. Unnamed setup boxes in GAPS.md (UNK ids)

"Mic" is a microphone, "key" is a real model key or a speech model, "2nd" is a second member or a guest account.

| Row id | Class | Box (GAPS.md line) and what is needed | One-line fix (OPEN only) |
| --- | --- | --- | --- |
| UNK-1 | NEEDS-OWNER | Shell-default-1440, and "No chat (ruling 21)" at 286: should Chat, Docs, Views and the bell be switchable off in Settings, Features? Switches exist (`service/circleai/switches.py`, `circleai/switches.ts`); the owner rules keep or off | |
| UNK-2 | NEEDS-OWNER | Shell-guest-1024 (83), Home-guest-1024 (216): a signed-in guest account (2nd) | |
| UNK-3 | NEEDS-OWNER | Components-* galleries, 10 boxes (84 to 93): the gallery exists only in a development build; the owner runs a dev build and a Neo pass. `circleai/components/components.test.tsx` covers the parts | |
| UNK-4 | NEEDS-OWNER | Deleting a feature detaches its tasks (118): approve deleting a test feature | |
| UNK-5 | NEEDS-OWNER | Record-processing-1440 (123): a speech model (key); the sample transcript ends before minutes show | |
| UNK-6 | NEEDS-OWNER | Note-default-1440 (124): decision list comes only from a model (key) | |
| UNK-7 | NEEDS-OWNER | Note-two-voices-1440 (134): sample transcript always has 3 voices (key) | |
| UNK-8 | NEEDS-OWNER | Inbox-declined-1440 (144): "Tell again" and the guest mark need another person (2nd and guest) | |
| UNK-9 | NEEDS-OWNER | Inbox-date-change-1440 (145), Home-accepted, Home-no-milestones, Home-ai-off (195): the sample has no date change (key) | |
| UNK-10 | NEEDS-OWNER | Inbox-mentions-1440 (146), Comments and mentions feed (285), chat mention, doc mention, chat thread reply (GAPS.md 1881 to 1888): another person must mention you (2nd) | |
| UNK-11 | NEEDS-OWNER | "Declined by <name>" (158): code exists at `circleai/inbox/InboxPage.tsx:266,288` and `circleai/vi.ts:1024`; the speaker must be another member (2nd). No test found | |
| UNK-12 | OPEN | "Update that task" on a likely duplicate (170): not built. `service/circleai/extract.py:6` has only the kinds `tasks` and `date_changes`; no duplicate kind. Also needs a key to see it | New proposal kind with a task match (service and Inbox row, more than 30 lines) |
| UNK-13 | BUILT-UNSEEN | Only the lead or owner can accept (171): `service/circleai/inbox.py:381` ("Someone else decides this", 403) and `:391` ("Only the project lead gives a task to someone else"). `service/tests/test_proposals.py` covers acceptance but no test for either 403 was found. Live check needs a non-lead member (2nd) | A service test with a non-lead reader, about 15 lines, no app code |
| UNK-14 | NEEDS-OWNER | Private 1:1 and guest views of proofs (172), Notes-activity-private (239), "From a private 1:1" on Work rows (241), Note-1on1 and Work-private-1on1 (242), Flow-13 (243): a second member and a guest | |
| UNK-15 | NEEDS-OWNER | Deleted recording leaves "Source deleted" (174): approve deleting a test recording | |
| UNK-16 | BUILT-UNSEEN | Header "waiting N days, first due in N days" (175): `circleai/inbox/InboxPage.tsx:251` builds `waiting {age}` and `first due in {left}` with `tn()`. No test found; needs older items, so check again after a day | |
| UNK-17 | NEEDS-OWNER | Notice to the person a task was accepted for, and no second email (176): code exists (`service/circleai/inbox.py:370`, `service/circleai/mail.py:135`). Needs a second member and real mail | |
| UNK-18 | NEEDS-DEVICE | Record-bar-1440, Record-bar-1024, Record-tab-silent-1440, Record-notice-member-1440, Record-phone-recording-390 (181 to 188), and Recording indicator (283): a microphone. `circleai/record/Record.tsx:214` renders `RecordingBar`; the blocked-mic message is already ticked | |
| UNK-19 | NEEDS-DEVICE | Record-safari-1024 (185) and Recording in iPad Safari (288): an iPad with Safari | |
| UNK-20 | NEEDS-OWNER | Setup-privacy-exporting-1440 (223): approve a file download of the export | |
| UNK-21 | NEEDS-OWNER | Timed deletion of audio (225): same ruling as AUDIO-RET; saving a period deletes audio | |
| UNK-22 | NEEDS-OWNER | Setup-hosted-sign-up-1440 and Flow-01 (229): a hosted server | |
| UNK-23 | NEEDS-OWNER | Setup-self-host-setup-1440, Flow-02, Setup-data-check-1440 (230, 231): a fresh server | |
| UNK-24 | NEEDS-OWNER | Setup-invite-1440 and Flow-03 (232): a second person and real email (2nd, mail provider) | |
| UNK-25 | NEEDS-OWNER | Ask-answer-1440, -1024, Ask-sources-first, Ask-check-failed, Ask-audience-check, Ask-error, Ask-ai-off (262): a real key. Without a model Ask shows what search covers | |
| UNK-26 | NEEDS-OWNER | Separate task extraction for meeting, 1:1 and voice memo (284): the sample output is the same for all note types; extraction by type needs a key to judge. `service/circleai/extract.py` not traced for a per-type prompt | |
| UNK-27 | NEEDS-OWNER | Recording with a live meeting of 2 speakers and notices to named speakers (GAPS.md 3034, 3272): second member and microphone | |
| UNK-28 | NEEDS-OWNER | Project panel for the guest, Share link guest page, file uploads (GAPS.md 3177, 3446, 3478): a signed-in guest | |
| UNK-29 | NEEDS-DEVICE | iPad layouts (GAPS.md 2747): Neo cannot resize; iPad or a Playwright run at 1024 by 768 and 768 by 1024 | |
| UNK-30 | NEEDS-DEVICE | 44 px targets measured on an iPad (287) and the iPad checklist (963): an iPad | |
| UNK-31 | NEEDS-DEVICE | Pointer hover and drag, 1024 px iPad tap, key result form (1064): a mouse browser and an iPad | |
| UNK-32 | NEEDS-OWNER | Real model key for embeddings and language model (`service/circleai/memory.py:93-235` stores `embedding` per passage): needs the key to see "Up to date" and search by meaning | |
| UNK-33 | NEEDS-DEVICE | Windows or Linux PC with Go for `go test ./server/internal/taskfilter/` (review 1 live check 11; GAPS-REVIEW-1 line 88). Not a Go-app change | |
| UNK-34 | NEEDS-DEVICE | A real (non-Neo) browser for the Projects bar hover card `#project-card` (review 1 live check 12) | |
| UNK-35 | NEEDS-OWNER | Pi run of 10 parallel comment posts and a 5.7 MB upload, plus `service.log` read (review 1 live check 10; lock and 401) | |
| UNK-36 | NEEDS-OWNER | Pi hard-reload timing 3 times for Home (191, 228, 180), live check 1 of review 1 | |
| UNK-37 | NEEDS-OWNER | Language switch both directions (20), dark mode with system dark (28): live checks 6 and 7 of review 1; code at `circleai/useLanguageSync.ts:18` and `lib/theme.tsx:23` | |
| UNK-38 | NEEDS-OWNER | "?" sheet and shortcuts pass (GAPS.md 2454, 3665, 5939): `?` key sent by Neo has no Shift flag; the sheet passed in a later run; needs a Playwright real key press | |
| UNK-39 | NEEDS-OWNER | Playwright run of the 390 and 1715 widths for Intake builder and public form (review 3 rows 285, 279, 319-325) | |
| UNK-40 | NEEDS-OWNER | Nginx compression (GAPS.md line 30): needs the Pi nginx config; Caddy is the proxy in `deploy/Caddyfile`, so this row may be stale | |
| UNK-41 | NEEDS-OWNER | A second signed-in browser for Inbox "Tell again" and decline notices (GAPS.md 5758: U04 to U08, U16, U17 "up to date" rows): key, microphone, second member or iPad | |
| UNK-42 | NEEDS-OWNER | Neo was down (ECONNREFUSED, GAPS.md 4996): attachments, Vietnamese mode, touch, drag and mail not tested; rerun when Neo is up | |
| UNK-43 | NEEDS-DEVICE | Edge browser and iPad Safari tests (GAPS.md 44, U07 guests and unsent pieces): Edge and an iPad | |
| UNK-44 | NEEDS-DEVICE | Phone-size browser at 390 for Settings task-field and import controls (UM14, part 1) and RJ12, RK14b: a Playwright 390 run | |
| UNK-45 | NEEDS-OWNER | "Approve deleting a test feature or test recording" (GAPS.md line 29): default is not deleted; owner yes needed. Same as UNK-4 and UNK-15 | |

## OPEN rows small enough to build in under 30 lines

From part 2: none of the new rows needs app code under 30 lines, except one test.

| Row | Change | Size |
| --- | --- | --- |
| UNK-13 | Add a service test: a reader who is not the lead or workspace owner gets 403 from `inbox.accept` (service/tests/test_inbox.py). No app change | about 15 lines |
| RJ17 (part 1) | The picker is `circleai/release/ReleaseScope.tsx`; `components/ui/dialog.tsx` already puts it at the bottom on a phone with a close button (`showCloseButton`), so only the handle bar is missing | about 4 lines |

Part 1 rows that stay small: PD13, RJ18. RJ17 is now located (above).

## What the owner would need to provide

Devices
- iPad with Safari (recording, 44 px targets, touch drag, iPad layouts): UNK-19, UNK-29, UNK-30, UNK-31, UF12-390 group.
- A real touch phone for touch drag and UF12 role gap (390).
- A microphone: UNK-18, UNK-27.
- A PC with Go installed: UNK-33.
- A real (non-Neo) mouse browser for hover: UNK-34, UM01 to UM04, UK05.
- Edge browser: UNK-43.

Accounts and servers
- A second workspace member and a signed-in guest account: UNK-2, UNK-8, UNK-10, UNK-11, UNK-13 (live check), UNK-14, UNK-17, UNK-24, UNK-27, UNK-28, H-MEMBER-HF.
- A hosted server (UNK-22) and a fresh server (UNK-23).
- A mail provider and real mailbox (MAIL, UNK-17, UNK-24); recommend Resend.

Keys
- A real model key and a speech model (UNK-5, 6, 7, 9, 12, 25, 26, 32, 41). Recommend this first, it settles the largest block of rows.

Data on the Pi
- One blocker ticket (BLOCKER-TKT), release tracking turned on in a project (REL-TRACK), an over-capacity person with movable tasks (REBAL-DATA).

Approvals and rulings
- Delete a test feature, delete a test recording, download an export, save an audio deletion period (UNK-4, UNK-15, UNK-20, UNK-21, AUDIO-RET).
- Delete old Pi database copies and `db_backups`, keep the newest 2 `orbit.before-*` binaries, purge `PW test` and `UX test` projects (DB-COPIES, DEPLOY-KEEP2, PURGE-TEST).
- Rulings: Chat and Docs switch-off, name and logo, Vietnamese wording, UI17, UH11, N2-04, PRIV-Q1, G09, N4-09, N7-11, UE14, UE16, UE17, paging, WL-SCAN, STATUSES-EP.
