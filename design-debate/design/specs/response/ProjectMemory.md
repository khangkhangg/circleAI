# Response to critic E3 on `ProjectMemory.md`

2026-12-03. Designer E3, second session. "PM n" is item n of `critique/ProjectMemory.md`. "X n" is item n of `critique/_cross-E3-ProjectMemory.md`. Rulings D146 to D171 are applied, not argued. Result for the 26 items: 23 accepted, 3 countered, 0 rejected.

| Item | Verdict | What changed, or why not |
| --- | --- | --- |
| PM 1 (blocker) | ACCEPT, D146 | Last change, counts, waiting count, oldest wait and rebuild bar are counted for the reader. The rebuild reads "About a quarter is done", never passages. Board `memory-status-tomas-1440` added |
| PM 2 (blocker) | ACCEPT, D147 | The stored "who may read" is a cache. The query joins live membership, 1:1 and share tables. A test is on the backend list: change a permission, ask in the same second |
| PM 3 | ACCEPT, D149 | A guest's search covers shared docs and shared items and never returns a transcript line. Stricter than the critic's fix, which kept 1 quote per item |
| PM 4 | COUNTER, D150 | The owner sees the private title marked "Only you", and a switch "Hide my private items" covers it. The critic's closed row "Private to you 4" is the switch-on state. The CSV leaves titles out for everyone |
| PM 5 | ACCEPT | The 3 conditional rows are gone. "Keep out of memory" is cut (D156). A recording that waits for names is the status line, counted for the reader. A deletion shows only in stored answers |
| PM 6 | ACCEPT | "Privacy and data" gets 1 line for owners and admins, "Memory: 4 projects up to date, 1 behind", with "Read everything again" per project, no source titles. `PrivacySettings.md` is not mine, so it is in `_cross-E3.md` section 8 |
| PM 7 | ACCEPT | `memory-no-access` has no project name and no breadcrumb |
| PM 8 | ACCEPT, D148 | "Memory is up to date. Checked today at 09:00." The server compares source versions on a timer and when the page opens |
| PM 9 (blocker) | ACCEPT, D151 | "Memory is up to date, except 1 recording that waits for names." and the button "Name the voices". The answer foot says the same (D163) |
| PM 10 | ACCEPT, D152 | Deleting a recording deletes its passages. A restore skips a list of deleted IDs kept outside the backup. The delete dialog change is in `_cross-E3.md` section 8 |
| PM 11 | ACCEPT | The promise "in a few seconds" is now a measured form, "The last one took 2 seconds here." A doc is read 30 seconds after its last keystroke, marked as a design number. The warning starts at 10 times the usual time, and the usual time is measured while a recording runs |
| PM 12 | ACCEPT | The new index is built beside the old and switched when complete. Answers use the old memory. "3 projects ahead of this one" |
| PM 13 | ACCEPT | Memory keeps its last good version. "Answers use the version of Wed 2 Dec, 14:10." |
| PM 14 | COUNTER, D154 | The table has a row for every kind an answer can cite. I add "Milestones", "Open proposals" and "Features" (with the 7 docs in its second line) instead of 1 mixed row. 11 rows |
| PM 15 | ACCEPT, D156 | "Keep out of memory" is cut from version 1, with its menu entry, board, audit kinds and role row |
| PM 16 | ACCEPT | The Sound row says "until the audio timer removes it" |
| PM 17 | ACCEPT, D155 | The data map gets 2 rows: project memory and questions and answers. The embedding model joins the model row. The Morris paper is cited |
| PM 18 | ACCEPT, D153, D124 | With the AI off the memory is a word index only, with no embedding made or kept. Boards for 1440, 1024 and a remote speech model. The page is reached as "What search covers" |
| PM 19 | COUNTER | The sum is stated: 630 px at 1440 for status and the whole table of 11 rows, "Left out" under it. At 1024 the last row is under the fold. I did not make "Left out" 1 line per row, because the reason is the content of the row |
| PM 20 | ACCEPT | The count is 1 number. The detail is a second line, and "Last change read" is a third line in the rail |
| PM 21 | ACCEPT | "Latest updates", "See all", its page and the CSV on the memory page are cut. The CSV moves to the admin line of "Privacy and data". 5 controls remain |
| PM 22 | ACCEPT | The privacy line is 1 sentence under the status line. The 380 px column is gone |
| PM 23 | ACCEPT | "Passages" is not on the page. "The newest change in memory is from Wed 2 Dec, 16:35." |
| PM 24 | ACCEPT | The status line has `role="status"` and is text on this page. "See the 3 files" is a 44 px quiet button |
| PM 25 | ACCEPT | The 4 times are in `FACTS-E3.md` section 1. The edge case "a removed member's stored answers are deleted with the membership" is added. That is my assumption and it is a question for the lead only if a buyer wants those answers kept |
| PM 26 | ACCEPT (KEEP) | Claims 1 and 2 of the rival row hold now that items 1 and 8 are done. I changed "the time of the last change read" to "the time of the last check" |

## Cross file `_cross-E3-ProjectMemory.md`

| Item | Verdict | What changed |
| --- | --- | --- |
| X 1 | ACCEPT (KEEP) | No assistant for a guest in version 1 |
| X 2 | ACCEPT, D156 | The palette asks about the selected item's project, or lists 1 ask row per project |
| X 3 | ACCEPT (KEEP) | No question text in the audit row. The sentence "nobody can open it, the admin included" now says the server's operator can still read the disk |
| X 4 | ACCEPT, D170 | "Ask" stays, "Find" is cut. The memory line drops under the header at 1024. The memory page is reached from the project's More menu |
| X 5 | ACCEPT | Cut |
| X 6 | ACCEPT, D153 | Word index only |
| X 7 | ACCEPT (KEEP), D156 | |
| X 8 | ACCEPT, D155 | |
| X 9 | ACCEPT, D157, D164 | Best match keeps `Enter`, create rows keep `Ctrl Enter`, the ask row is last, and first when the text ends in "?" |
| X 10 | ACCEPT, D158 | "Rule checks" are cut. Suggestions by rule stay with area E2 |
| X 11 | ACCEPT | "Nothing else in this project's memory says more about the kickoff." |
| X 12 | COUNTER, D163 | The critic counts 6 foot states. D163 sets 4 forms, and "could not read" is part of the warning form |
| X 13 | ACCEPT, D161 | Questions go before the notes pipeline |
| X 14 | ACCEPT, D162 | The model names passages and the service supplies the quote. The chip says "Source" |
| X 15 | ACCEPT, D166 | Sample facts for research are in `FACTS-E3.md` section 12. A debate ends with "What would change this" and a proposal |
| X 16 | ACCEPT, D111 | My numbers are C60 to C64. C65 to C69 are free. Section F uses C70 to C74 |
| X 17 | ACCEPT, D124 | Speech to text with the AI off follows the speech model's place |

## Points still in dispute

None that I reject. The open questions are in `_cross-E3.md` section 12.
