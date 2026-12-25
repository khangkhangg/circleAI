# GAPS cleanup, 25 Dec 2026

Only `docs/build/GAPS.md` was edited (plus this file). No code, no Pi, no commit. Sources: GAPS-REVIEW-1, 2, 3, 4-missing and the section "Playwright recheck 25 Dec".

Rule used: an id is a collision only when two tables give it two different meanings. The first table keeps its id, the later table gets a new prefix. A later table that re-tests the same finding under the same id (status rounds) is not a collision and was left alone.

## Counts

| | Before | After |
| --- | --- | --- |
| Table rows with an id in the first cell | 679 | 679 |
| Ids used by 2 or more rows | 109 | 86 |

The 86 left are all same meaning re-tests, see "Left as is".

## 1. Renames (collisions)

New prefixes: PW is Playwright, RL is the Neo recheck on 1e42390, RM is the Neo recheck on 627a0cd. 69 cells changed.

### NF (Neo) and Playwright rows, 36 cells

NF01 to NF44 in "Neo full test of new features" stay NF. The Playwright rows below were renamed NF to PW. The table header `NF` became `Id` in the 6 Playwright tables because they also hold NF45 and up.

| Section | Old to new |
| --- | --- |
| Playwright recheck 23 Dec on 4f36a24 | NF23 to PW23, NF28 to PW28, NF29 to PW29, NF30 to PW30, NF31 to PW31, NF32 to PW32, NF33 to PW33, NF34 to PW34, NF35 to PW35. The text "blocked by NF34 screen" below that table is now PW34 |
| Playwright recheck 23 Dec on af21e40 | NF28, NF29, NF30, NF31, NF33, NF34, NF36, NF37, NF38, NF39 to PW28, PW29, PW30, PW31, PW33, PW34, PW36, PW37, PW38, PW39 |
| Playwright recheck 23 Dec on 99f91b4 | NF29, NF30, NF31, NF33, NF36, NF40, NF41, NF42, NF43, NF44 to PW29, PW30, PW31, PW33, PW36, PW40, PW41, PW42, PW43, PW44 |
| Playwright recheck 23 Dec on 3a30f42 | NF29, NF40, NF40b, NF44 to PW29, PW40, PW40b, PW44 |
| Playwright recheck 23 Dec on 11acec9 | NF43, NF40b to PW43, PW40b |

Kept as NF because they never clashed: NF45 to NF68 (Playwright only), NF49 to NF57, NF63 and NF64.

Cross references still meaning the Neo row, so unchanged: RC11 "NF23", RC12 "NF29", RC13 "NF31", RC23 "NF24, NF28, NF32, NF35, NF37, NF38".

### RG, 27 cells

| Old | New | Where |
| --- | --- | --- |
| RG01 to RG16 | RL01 to RL16 | "Neo recheck 23 Dec on 1e42390", first column |
| "see RG02" in RL01 | see RL02 | same row |
| RG11, RG02, RG07, RG12, RG13, RG06, RG05, RG04, RG09, RG08, RG14 | RL11, RL02, RL07, RL12, RL13, RL06, RL05, RL04, RL09, RL08, RL14 | "Old row" column of RH01 to RH11 in "Neo recheck 23 Dec on 04e7082" |

RG01 to RG09 in "Neo canvas check 23 Dec" keep their ids.

### RJ, 6 cells

RJ01 to RJ06 in "Neo recheck 23 Dec on 627a0cd" became RM01 to RM06. RJ01 to RJ19 in "Neo canvas check 2" keep their ids. No other line pointed at the recheck ids.

### RC, RD, RE, RF, RH, RI

No rename. RD, RF, RH and RI each have one table. RC06, RC07, RC11, RC19 (table "Objectives recheck items") and RE06 (inside the RF table) repeat an earlier row of the same finding, so they are re-tests, not clashes.

## 2. Duplicate pairs merged

The kept row got "Also reported as ...". The other row got a pointer and keeps its original text.

| Kept | Pointer row | Note |
| --- | --- | --- |
| UD01 | NF63 (Open list, b5adb4b) | NF63 text prefixed "Duplicate of UD01" |
| UA01 | UD10 | Fix cell prefixed "Duplicate of UA01" |
| UD03 | RK13 | Result cell prefixed "Duplicate of UD03" |
| UD06 | RL15 (was RG15) | Result cell prefixed "Duplicate of UD06" |

## 3. Status set

"Status 25 Dec: X. Proof: ..." was added at the end of the row, or the State cell was changed where the table has one.

| Id | Status | Proof |
| --- | --- | --- |
| RJ13 | OPEN | review 3: no Inbox item for the weekly summary, job only |
| RJ14 | PARTLY | releases.py, ReleaseScope.tsx, zz-release-scope 16 pass at 5c16f6b |
| RJ15 | PARTLY | ReleaseScope.tsx, zz-release-scope passes the scope change dialog |
| RJ16 | OPEN | review 3: no Releases list page (RS06) |
| RJ17, RJ18 | UNKNOWN | review 3: 390 sheets need a live check |
| UD01 | FIXED | quality.py:13-15, no regression test |
| UD02 | PARTLY | link fixed (ScopeSection.tsx:74), ScopePage.tsx has no Add line row |
| UD03 | FIXED | quality.py:541, ReleasePage.tsx:147-157, ReleasePage.test.tsx:55 |
| UD04 | FIXED | 98a231d "release check layout at 390" |
| UD06 | OPEN | link still goes to /release |
| UD09 | FIXED | 98a231d "one date format" |
| UD19 | FIXED | 98a231d "empty risk register neutral" |
| UA01 | UNKNOWN | overlays.tsx:17, no live check at 1024 and 390 |
| UA08 | FIXED | 98a231d "quick add stays open" |
| UA13 | FIXED | 98a231d "counts and plan status shared" |
| UE12 | PARTLY | PhoneBar.tsx:14,42, phoneBarRail.test.tsx, due date overlap not verified |
| UE19 | FIXED | 98a231d "rail shows all destinations" |
| DF4 | partly | RichField.tsx still saves through blocksToMarkdown, formatRoundTrip.test.tsx, 2e987cf shows blocks but does not save them |
| DF3 | open (confirmed) | no overflow-x in the docs components |
| NF45 | info, open (confirmed) | same cause as DF3 |

The lead's list called DF3, NF45, RJ13 and DF4 built. Review 3 found them open or partly, so they were not marked built. RJ16 to RJ18 were split out of the review's single RJ14 to RJ18 row because the evidence differs.

## Left as is (same id, same meaning)

C08, C32, C39, C48, C67, C68, C69, C81, C90, C91, C93 (rubric ids in the audit tables); R01 to R43 and R06b (role run and its recheck at f3e27ac); I18, I19, I20, I26 (roles recheck); NF17 to NF22 (Neo rows and the coordinator status list); PW28 to PW44, NF52, NF54 to NF57 (status rounds of one finding); RC06, RC07, RC11, RC19, RE06 (re-tests).

Reviews 1 to 4 still use the old ids (for example "RG15", "NF28(PW)"). Read them with the tables above.
