# Critique: problems across specs, section E2a

Critic, section E2a, 2026-12-03. This file covers what `Create.md` shares with `_cross-E2.md`, `FACTS-E2.md` and earlier specs. Another critic takes `Templates.md`. Item numbers such as "Create 4" point to `critique/Create.md`.

## Verdicts the lead asked for

1. The 4 data rules per project that can only be stricter (`_cross-E2.md` line 129, question 1).
   - Verdict KEEP, with 4 changes. The idea fits rules 2, 19 and 28, and a project that can only be stricter cannot leak.
   - The rules must be changeable on the "New project" page (Create 1).
   - Shorter audio time must not be a silent preset value, because deletion cannot be undone (Create 2).
   - The workspace side of "Who can open it" and "Guests" exists in no spec yet (Create 3).
   - "Blank" must show its 4 rules too (Create 7).

2. Whether a recording still becomes a transcript when the AI is off in a project (question 2).
   - Verdict yes, when the speech model runs on this server. `PrivacySettings.md` lines 35 and 36 already list the speech model and the language model as 2 rows.
   - When the speech model is remote, "off" must also stop the transcript, because line 58 of that file says "Transcripts leave this server".
   - The row must say it in words, as in Create 4. Section E3 should use the same sentence.

3. Whether "Case or matter" should start with the AI off (question 3).
   - Verdict CHANGE. It starts "As the workspace" when both models are local, and off when either is remote (Create 6).
   - The workspace in the facts runs local models, so "off" keeps nothing more on the server, and rule 3 loses its place for the buyer rule 28 names.
   - I could not read the American Bar Association's guidance on AI, because its page returned an error. So I make no claim about what lawyers must do.

4. Whether starter tasks from a preset have an owner (question 4).
   - Verdict no owner (Create 10). `_cross-E2.md` line 33 says a template never holds an owner, and D90 allows bulk tasks only with no owner and no date.
   - `Templates.md` line 27 says each task of a feature template "takes the feature's owner", and `FACTS-E2.md` line 15 makes the maker that owner. The 3 files need 1 sentence, and it should be "no owner".

5. Whether any member may make a project (question 7).
   - Verdict KEEP, with an audit row and a list of all projects for the owner and admins (Create 33).
   - I did not check who may make a project in Orbit's server code.

6. "7 preset rows" against "6 presets".
   - The spec means 6 presets and the row "Blank". `FACTS-E2.md` section 6 and `Templates.md` line 14 count 6. `Create.md` lines 9 and 21 and `_cross-E2.md` line 67 should say "6 presets and 'Blank'" (Create 15).

## Problems across specs

7. `_cross-E2.md` line 20: "The preset. A project name with a preset's key word marks that preset."
   - Objection. This fill rule breaks the table 10 lines above it, which sends a guess to "Suggest". The same is true of line 19, the last template, and of "the current milestone" in `Create.md` line 47.
   - Evidence. Create 8, 18 and 19 give 1 failure each. Line 22 says rules are "the same with the AI off", which makes a wrong guess harder to excuse.
   - Alternative. Keep 3 fill rules: the place, the maker, and date words after "by". The other 3 become suggestion lines.
   - Severity major. Verdict CHANGE.

8. `_cross-E2.md` line 37: "### C50 Suggestion line".
   - Objection. D111 gives C50 to C55 to section E1, and `_cross-E1.md` line 48 uses C50 for the display popover.
   - Alternative. C56.
   - Severity minor. Verdict CHANGE.

9. `_cross-E2.md` line 42: `<div role="note" ...>`.
   - Objection. A suggestion line shows up while the reader's focus is in the title. A screen reader says nothing for `role="note"`.
   - Evidence. WCAG 4.1.3, level AA, asks that such a message be announced without a focus change (https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html). The spec also gives no place for the line's button in the tab order.
   - Alternative. `role="status"`, and the button comes right after its field in the tab order.
   - Severity major. Verdict CHANGE.

10. `_cross-E2.md` line 91: "The feature starts from the template the project offers first, with its tasks."
    - Objection. One press of "New feature" now makes a doc outline and 3 or 4 tasks with no preview. That breaks pattern 6 on line 31, "Anything made in bulk is shown before it is made."
    - Evidence. `Templates.md` line 51 gives "Product feature" 4 tasks. `Work.md` line 57 only "adds a feature row with its name in focus".
    - Alternative. A new feature starts empty and shows the 3 template buttons, as a task and a doc do. The count becomes 2 clicks.
    - Severity major. Verdict CHANGE.

11. `_cross-E2.md` line 75: "Off means the language model reads nothing in this project."
    - Objection. Project memory (D77) needs an index, and an embedding model is a model too. The sentence does not say if the index stops.
    - Evidence. `briefs/designer-E.md` lists "index, embeddings, re-index on change" for section E3.
    - Alternative. Section E3 states it, and the data row uses E3's words. This is a question for the lead and not a fault in `Create.md`.
    - Severity major. Verdict CHANGE.

12. `_cross-E2.md` line 64: "'Do' holds 5 commands" and "the create rows carry the typed text".
    - Objection. `Shell.md` line 40 gives "Do" 3 commands and a palette for finding. 4 create rows on every search change what the palette is for (Create 16).
    - Alternative. 1 create row at the end of the results.
    - Severity major. Verdict CHANGE.

13. Rule 33 and D96, the level above projects.
    - Objection. The "New project" page has no line for the objective a project serves. Section F will need one.
    - Alternative. Leave 1 row free in the preview and name section F as its owner. No control is needed now.
    - Severity minor. Verdict CHANGE.

14. `FACTS-E2.md` line 150: "(study 07, line 129)" and "(line 130)".
    - Objection. "Create a project" is line 128 of study 07 and "Create a task on the board" is line 129. Line 130 is "Assign that task", which is 3 clicks and not the 2 that `Create.md` line 153 gives Paca.
    - Severity minor. Verdict CHANGE.

## What I could not check

- No board exists, so every width, height and letter count is an estimate. The 105 px for "Thu 14 Jan 2027" and the 270 px above an iPad keyboard are the 2 that matter most.
- Orbit does not run on this machine (`research/06-orbit-live.md`), so no Orbit click count was walked. Its new project form has no screenshot.
- I did not walk Paca live. I checked the spec's Paca numbers against study 07 only.
- Orbit's touch count "3 taps from Docs" and its "5 clicks and 4 typed fields" for a task with 3 steps stay the designer's estimates.
- Whether Orbit's server can hold guests per project and a deletion time per project was not read in code.

## What the designer got right

- The preview shows every milestone, workstream and data rule before anything is made, which is rule 32 in practice. Neither rival does this.
- Data rules come first in the preview, and that is the right order for these buyers.
- The order "fill, then suggest, then ask" is sound. My objections are about 3 rules that sit on the wrong side of it.
- With the AI off, nothing is greyed out and no line asks the reader to turn it on. Every create flow still works, as D76 asks.
- A suggestion whose source the reader may not open is not drawn. That respects D12 and D77.
- No second create dialog. The panel's own fields are enough, and rule 8 supports it.
- All 13 milestone dates on the audit, client and case boards agree with the weeks in `Templates.md`, and "by Monday" is Mon 7 Dec.
- The suggestion line's text passes rule 17. `DESIGN-SYSTEM.md` lines 138 and 139 give `--text-2` at least 5.79 to 1 and `--accent` at least 5.49 to 1 on every ground.
- The rival row says where Orbit and Paca are better, and those 3 points are true. Orbit's `C` is global, as `commands.ts` line 32 shows.
- "Neither rival has a project preset" is true for Paca after a search of file contents, not only names.
