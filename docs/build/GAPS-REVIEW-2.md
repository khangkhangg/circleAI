# GAPS review 2 (docs/build/GAPS.md lines 1700 to 3400)

Read-only review of code at the working tree on 2026-12-25. No live checks were run. Evidence is code and tests, plus the later Neo rechecks in GAPS.md itself.

The range holds Neo rechecks 11 to 33, Canvas checks, Mentions and Roles rechecks and Intake forms. Its ids are three-digit findings (229 to 367), Home checks (C61 to C72, which are rubric ids, not gaps), Gap-3/4/9/10 and Canvas rows (118 to 223, 205 to 213). One id can be reported in many rechecks, so rows below group repeats.

## Summary

| Status | Rows |
|---|---|
| FIXED (code and test or later pass) | 62 |
| PARTLY | 8 |
| OPEN | 11 |
| UNKNOWN (needs live check) | 13 |
| WONT-FIX or by design or not a bug | 4 |
| INFO only (no action) | 7 |

| Priority (PARTLY and OPEN) | Rows |
|---|---|
| P1 | 0 |
| P2 | 5 |
| P3 | 14 |

P1 is empty: nothing found loses data, breaks a core flow or leaks. Finding 238 (guest sees the member list) is not a leak: only the guest's own email is returned (GAPS.md:3252).

Feature requests rather than bugs: 288, 289, 306, 337, 361, 205 (Saved answers), palette Recent group, context editor as side panel.

## Duplicates, contradictions, claims not in code

- Same gap, many ids: launch date 20px = 251, 256, 264, 269. "..." at rest = 254, 259, 268. Roadmap feature twice = 255, 260, 266, 270. Spacing = 253, 257, 263, 269. Chips = 247, 250. Home fill = 248, 267. Objectives load = 287, 297, 299, 315. Esc in panel = 295, 296, 298. Empty Work two buttons = 302, 311. Alignment second line = 333, 358. Builder row = 279, 286. Recorder notice = 233, 239, 244.
- Ids reused: GAPS.md says 236 to 241 were used twice (Home recheck 9 and Mentions). 238, 239, 240, 241 mean two different gaps each.
- Contradiction: 233 is "not a fault" at GAPS.md:1915, "still open" at 3168 and 3253, and "partly" at 3417 (244). Code writes one notice per (person, note) only for people who get landed proposals (`service/circleai/inbox.py:355-362`), so a recorder with no proposals gets none. That is by design, so the owner should say so.
- Contradiction: 274 Archive in Project settings "Fail" (GAPS.md:1961), then built. Code now has the Archive card (`base/apps/web/src/features/tasks/pages/ProjectSettingsPage.tsx:147`). No later Neo pass found in range.
- Fix claim weaker than code: 283 says "Email verified" and "Create a channel" not built on purpose (GAPS.md:3366). Fine, record as cut.
- Fix claim with no test: 247/250 and 253/257/263 are proved only by a Neo pass (recheck 15, GAPS.md:1845-1860) plus layout tests in `home/homeLayout.test.ts` and `home/homeEdges.test.tsx`, not by a test of the exact numbers 32 and 8.
- Built but not verified on the Pi: task panel slices 1 to 13 (GAPS.md:2654-2689), gaps batches 1 to 3 (2717-2755). See live checks.

## Table (sorted by priority; FIXED rows are at the end)

| Id | Gap | Status | Evidence | Pri | Next step |
|---|---|---|---|---|---|
| 255, 260, 266, 270 | Roadmap shows "Verify test feature 3" twice under M3, two task indents | OPEN (cause unclear) | `roadmap/milestoneRows.ts:7` (features plus children, then plain tasks); no dedupe test; last Neo fail GAPS.md:1886, 1897, 1901 | P2 | Add a test with a feature that is also in `group.tasks`; dedupe by id; live check 1 |
| 233, 239, 244 | Recorder gets no recording notice; second recording replaces first | PARTLY | `service/circleai/inbox.py:355-362`, `test_inbox.py:169-176` cover owners only; GAPS.md:3253, 3417 | P2 | Owner decision: should the recorder get a notice; if yes insert for reader too; live check 2 |
| 248, 267 | Home fill slow and uneven (2.1 to 14 s on a busy Pi) | PARTLY | Rows load in pages (`home/requests.test.tsx:36`); recheck 15 passed at 0.8 to 2.5 s (GAPS.md:136) | P2 | Re-measure on a quiet Pi; load key results with the first call |
| 299, 297, 315 | First Objectives load 2.2 to 6 s; gzip fixed size only | PARTLY | gzip at `service/circleai/api.py:886`; cold query cost not split (GAPS.md:2337) | P2 | Profile the objectives query, warm the cache; live check 3 |
| 365 | Red "Too many requests" bar on normal use | PARTLY | Wording fixed (`components/failure.ts:11`); limit in `base/server/internal/httpx/ratelimit.go` not reviewed for task panel burst | P2 | Count requests when a task panel opens; raise or batch |
| 251, 256, 264, 269 | Launch date is bold, not 13 or 14 muted | PARTLY | `home/HomePage.tsx:306` is `text-lg font-semibold` (16px, was 20px) | P3 | Make it `text-sm text-muted-foreground` if owner still wants it quiet |
| 254, 259, 268 | "..." menu shows on every Home row at rest | OPEN | `home/ScopeSection.tsx:166`, `components/ItemMenu.tsx:10` have no hover rule; objectives and lists do (`lists.tsx:133`, `objectivesPolish.test.tsx`) | P3 | Hide until hover or focus on fine pointers; keep on touch |
| 279 | Builder lacks Captcha row in Abuse protection | PARTLY | `intake/IntakeBuilder.tsx:207` only Limit per person; drag exists (:136) | P3 | Add Captcha row or record the cut |
| 282 | Chat card posts as the submitter, no bot sender | PARTLY | GAPS.md:3365 (service has no bot sender) | P3 | Owner decision or add webhook bot |
| 213 | Work timeline bars are small boxes, label beside | PARTLY | GAPS.md:2809 | P3 | Match board or record the cut |
| 364 | Focus stays on page after empty send on public form | OPEN | no `focus()` in `intake/FormFields.tsx` or `PublicFormPage.tsx` | P3 | Focus first field with error |
| 361 | Test matrix has no Result grouping | OPEN (feature) | `service/circleai/quality.py:130` reads tables only | P3 | Add a Board view to the template |
| 288 | Key result picker has no "No key result" row | OPEN (feature) | no match in `features/circleai` | P3 | Add row or hint |
| 289 | Picker lacks board footer rows and Add work control | OPEN (feature) | GAPS.md:2158 | P3 | Record the cut |
| 306 | Empty Owner and Due columns stay in the Work list | OPEN | no hide logic in `work/` or `components/` | P3 | Hide column when no row has a value |
| 337 | Key result Edit block has more fields than board | OPEN (decision) | `planning/ObjectivesPage.tsx:529-545` | P3 | Update board or fold behind More |
| Palette | Empty command palette has no Recent group, 60+ project rows | OPEN | GAPS.md:2906 | P3 | Cap project rows, add Recent |
| 208 | Add context is a dialog, board shows a side panel | OPEN | GAPS.md:2771 | P3 | Owner decision |
| Roadmap Owner | Owner column still shown in Roadmap list | OPEN | GAPS.md:2973 | P3 | Hide when panel is open |
| 277 | Archived view lags after Archive | UNKNOWN | `planning/useArchiveProject.ts` uses undoToast; no refresh test | P3 | Live check 4 |
| 291 | Level and Parent saves look idle for 4 s | UNKNOWN | GAPS.md:2219; no optimistic test | P3 | Live check 5 |
| 327, 341, 342, 344, 346 | Check-in 390 and footer details (Q4 footer, tag chip wrap, full-width confidence, card under bar) | UNKNOWN | no test found | P3 | Live check 6 |
| 359 | Quality tracking card paragraph 1px wide | UNKNOWN | `tasks/components/QualityKitCard.tsx` exists, width not testable in code | P3 | Live check 7 |
| 362 | Docs template picker keeps old search | UNKNOWN | no test found | P3 | Live check 8 |
| 2002, 2003 | 390px and member/guest cases of Intake untested | UNKNOWN | Neo cannot resize | P3 | Playwright roles run |
| 2143-2173 | OKR checks B, C, D, E (hidden chip, quiet days, closed period) untested | UNKNOWN | GAPS.md:2141-2173 | P3 | Live check 9 |
| Task slices 1-13 | "Built, not yet verified" (task panel, nesting, editor) | UNKNOWN | GAPS.md:2654-2689; tests in `fixes.test.tsx` | P3 | Neo pass on task panel |
| Gaps batch 1-3 | Rows 118 to 223 "built, awaiting deploy check" | UNKNOWN | GAPS.md:2717-2755 | P3 | Neo pass, then tick |
| Gap-3 state | Marks never change state or counts, not tested | UNKNOWN | GAPS.md:1927 | P3 | Live check 10 |
| 239 notice live | See 233 | UNKNOWN | - | - | Live check 2 |
| 283 | "Email verified", "Create a channel" cut on purpose | WONT-FIX | GAPS.md:3366 | - | Record the cut |
| 210, 213 | Roadmap opens on Quarter, board on Month | WONT-FIX (owner decision) | GAPS.md:2809, 2953 | - | None |
| 238 | Guest member list | NOT A BUG | GAPS.md:3252 | - | None |
| 300 | Palette opens in 149 ms (limit 100) | WONT-FIX (low) | GAPS.md:2416 | - | None |
| 247, 250 | Too many chips on first screen | FIXED | Neo pass GAPS.md:1845-1860 | - | - |
| 249 | Slipping indent | FIXED | `home/homeEdges.test.tsx:140` | - | - |
| 252, 258 | Check-in date clipped | FIXED | Neo pass recheck 15 (GAPS.md:2149-2156 region) | - | - |
| 253, 257, 263 | Section spacing 32 and 8 | FIXED | `home/homeLayout.test.ts`, Neo pass | - | - |
| 261, 265, 271 | Inbox header repeats | FIXED | GAPS.md:1833, recheck 15 pass | - | - |
| 262 | Serves row a link | FIXED | `home/ServeChips.test.tsx`, recheck 15 | - | - |
| 272, 273 (Gap-3, Gap-4) | Home and Projects state, quiet marks | FIXED | `home/home.ts:43`; recheck 17 pass GAPS.md:2290 area | - | - |
| 274, 275, 276 | Archive in all places, empty text, template headings | FIXED | `ProjectSettingsPage.tsx:147`, `ProjectsPage.tsx:174`; recheck 17 pass | - | - |
| 278 | Intake forms in settings nav | FIXED | `tasks/components/ProjectSettingsRail.tsx` | - | - |
| 280, 284 | Group "N new", first ticket open | FIXED | `intake/intake.test.tsx` ("each project header counts its own new tickets") | - | - |
| 281, 285 | Duplicate of list and Open in Inbox link | FIXED | GAPS.md:3364, 3365; recheck 19 pass | - | - |
| 279, 286 | Builder rows one line, drag, order | FIXED (see Captcha row) | `IntakeBuilder.tsx:136,147`, `intake.test.tsx` | - | - |
| 287, 294 | New objective row and panel at once | FIXED | `objectivesPolish.test.tsx` (3 tests) | - | - |
| 290 | Readable refusal text | FIXED | `components/failure.ts:13`, `objectives.py:543`, `teams.py:63`, `failure.test.tsx:19` | - | - |
| 292, 293 | My OKRs cards, Month and Year toggles | FIXED | `okrPages.test.tsx`, `objectives.py:284` | - | - |
| 295, 296, 298 | Esc closes objective panel | FIXED | `ObjectivesPage.tsx:395-400`, `objectivesPolish.test.tsx` | - | - |
| 301 to 305, 307, 308, 310, 311 | Work keys, empty Work, undo, names, cap, toolbar, widths, order | FIXED | `work/recheck30.test.tsx` | - | - |
| 309 | Final finding empty text with link | FIXED | `planning/FinalFinding.tsx:30` | - | - |
| 312, 318 | Check-in Esc, focus, reset | FIXED | `CheckInPage.tsx:78`, `CheckInPage.test.tsx` | - | - |
| 313, 314, 336, 339, 340, 343, 345 | Tag and Risk reason fields, History for whom, panel heading, hint, linked projects, title line, tall note | FIXED | `objectivesPolish.test.tsx`, `CheckInPage.test.tsx` | - | - |
| 316 | Quiet from day made | FIXED | `objectives.py:341` | - | - |
| 317 | Failed quick add retries | FIXED | `recheck30.test.tsx` last test, `useWork.tsx:98` | - | - |
| 319 to 323, 325, 363 | Public form errors, titles, note label, thank-you | FIXED | `intake/public.test.tsx`, `PublicGone.tsx` | - | - |
| 321 | Accept sends reply | FIXED | `intake.test.tsx` "a reply typed next to Accept", `TicketsTab.tsx` | - | - |
| 328, 329, 330, 332, 333, 358 | Sidebar lit, New objective, clock, wording, owner line | FIXED | `shell/Sidebar.tsx:39`, `okrPages.test.tsx`, `AlignmentPage.tsx:48,65` | - | - |
| 360, 366, 367 | Template word, Linked tasks one menu, Export CSV button | FIXED | `fixes.test.tsx`, `components/work.tsx:95`, `TicketsTab.tsx:150` | - | - |
| 229 to 231, 235 to 237 | Comment mention 500, notices, thread reply | FIXED | GAPS.md:3250-3254 (recheck 38 pass) | - | - |
| 232 | DM and thread mention notice | FIXED | `chat/messages.go:68` | - | - |
| 234 | Second doc mention within 10 min | FIXED | `pages/mentions.go:97` (per block) | - | - |
| 240 | Guest sidebar | FIXED | GAPS.md:3254 | - | - |
| Gap-9, Gap-10 | Key result project risk, proposal flags | FIXED | Neo pass GAPS.md:2086-2100 | - | - |
| 315, 324, 326, 331, 335, 338, 347 | Info rows | INFO | - | - | None |

## Live checks needed

Run on the Pi in Neo with the owner account (Maya) unless said.

1. Roadmap duplicate (255). Open Meridian, Roadmap, milestone M3 Booking flow. Count rows named "Verify test feature 3". Expect 1. Note the x of feature rows (336) and task rows under a feature (348) and loose tasks (332). Expect one task indent.
2. Recorder notice (233, 239, 244). As admin, upload a recording that makes proposals. Open Inbox as the admin and as the owner. Expect a "proposals waiting" row for each person who has proposals. Upload a second recording, expect a second row, not a replacement.
3. Cold load (299). Hard reload Objectives on a quiet Pi, read the GET /objectives?period= timing three times. Expect under 1 s, rows in view under 2 s.
4. Archive lag (277). In Projects List, archive a project, open Archived at once while the toast shows. Expect the project listed without reload.
5. Level and Parent save (291). In the objective panel change Level. Expect the new value shown at once and rolled back on error.
6. Check-in at 390 (327, 341, 342, 344, 346). Resize to 390 wide, open /check-in. Expect a "Q4 2026" footer on Last week, a full-width confidence bar, and the last row of Last week above the fixed Add check-in button.
7. Quality tracking card (359). Open a project with no quality kit, Settings, read the card. Expect the paragraph visible above the button.
8. Template picker (362). In Docs, New, pick a template, search "Test matrix", close, open again, search "Test plan". Expect an empty search box each time.
9. OKR checks B to E. In a period with no key results, check the "Link ..." button hides. Close a past quarter and try to change a link. Check a key result 7 days quiet shows "Quiet". Needs data made by the owner.
10. Gap-3 marks. Create a link blocker on a task, confirm Home and Projects show "Blocked by links" in grey and state and counts do not change.
11. Task panel slices 1 to 13 and gaps batches 1 to 3. Run the Neo UX list for the task panel (rows 37 to 59) and the Gap rows 118 to 223, then tick them in GAPS.md.
