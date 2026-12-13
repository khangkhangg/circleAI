# Cross-spec critique: section E2b (Templates)

Critic, 2026-12-03, after rulings D69 to D111. This file reads `_cross-E2.md` and `FACTS-E2.md` from the side of `Templates.md`. Another critic covers `Create.md`. Items about `Templates.md` alone are in `critique/Templates.md`.

## Items

1. `_cross-E2.md` section 3: "C50 Suggestion line".
   - Objection. D111 says E2 starts at C56, because E1 keeps C50 to C55.
   - Alternative. Rename the part to C56 in `_cross-E2.md`, `Create.md` and every board name.
   - Severity minor. Verdict CHANGE.

2. `_cross-E2.md` section 5, row `_cross-A.md` section 4: "4 new rows".
   - Objection. The rows cover making a project, changing data rules and making a template. No row covers editing a template, deleting one, moving it to "Whole workspace", changing "Used first in" or saving a preset.
   - Evidence. `_cross-A.md` section 4 is "The one role table", so a missing row is a missing rule. See `critique/Templates.md` items 2, 5 and 6.
   - Alternative. Add 5 rows. Moving a template out of an "Invited people only" project is for the owner and an admin only.
   - Severity major. Verdict CHANGE.

3. `_cross-E2.md` section 2, pattern 8: "It never holds an owner, a date, a quote or a person's name."
   - Objection. `Templates.md` line 28 gives a task template "a due date counted from the day made", and line 56 gives "Client request" 2 working days. The pattern also promises "never a person's name", and no screen checks free text for names.
   - Alternative. The pattern reads "no owner, no fixed date, no quote. A due offset in days is allowed. Typed titles are checked for known names before they are shared."
   - Severity major. Verdict CHANGE.

4. `_cross-E2.md` section 8, question 5: "Should a preset set its own word?"
   - Verdict. No. The full case is verdict 1 in `critique/Templates.md`.
   - Effect on other files. `FACTS-D.md` section 10 keeps 3 words and 9 strings. C28's "New feature" command and the chip "Feature 3" need 1 line that says workspace pages use "Feature" (D109).
   - Severity major. Verdict KEEP the 3 words.

5. `_cross-E2.md` section 8, question 4, and `FACTS-E2.md` section 1: "Owner of the 3 workstreams and 16 tasks: Hana Kimura, the maker".
   - Objection. Hana's job is setup (`PERSONAS.md`). After 2 clicks her "My tasks" holds 16 tasks she will not do, and the project home shows 1 person owning all the work. That breaks rule 12, because the progress view is false on day 1.
   - Evidence. `Tasks.md` already draws "No owner" in `--warn` for a task with no owner.
   - Alternative. Starter tasks have no owner. The made project shows "16 tasks have no owner" with the button "Assign".
   - Severity major. Verdict CHANGE.

6. `_cross-E2.md` section 1, fill rule 3: "A task made by a template or a preset takes its feature's owner".
   - Objection. `Templates.md` line 28 says a task template does not fill an owner. `FACTS-E2.md` section 3 gives Priya's "Bug" task to Priya, the maker. The rule's words also cover her case, and then the feature's owner would win.
   - Alternative. Rule 3 reads "A starter task made by a feature template takes the feature's owner. A task template sets no owner, so rule 2 applies."
   - Severity minor. Verdict CHANGE.

7. `_cross-E2.md` section 1, fill rule 5: "The template used last in this project is marked for the next task."
   - Objection. No line says what happens when that template was deleted, or when its maker moved it out of the reader's reach.
   - Alternative. The mark falls back to the first of the project's 3 buttons.
   - Severity minor. Verdict CHANGE.

8. `Create.md` line 50: "From the template Bug." as the help line on a made task.
   - Objection. D91 lets a guest see a task the guest owns. A workspace template's name can hold a client's name from another project, and the help line would show it to the guest.
   - Alternative. A guest never gets the "From the template" line.
   - Severity minor. Verdict CHANGE.

9. `FACTS-E2.md` section 6, column "Made from", and section 7, "Save a task as a template: 3 clicks, 0 typed fields".
   - Objection. The panel in `Templates.md` line 20 shows no "Made from", so the fact has no screen. If it is stored, a workspace template points at a task title in a project its readers may not open. The template "Accessibility review" also has a name the source task does not have, so the maker typed 1 field.
   - Alternative. The source is not stored. Section 7 reads "3 clicks, 1 typed field".
   - Severity minor. Verdict CHANGE.

10. `FeaturePage.md` line 38 against `Templates.md` line 58: "Product requirements (PRD)" and "PRD".
    - Objection. 1 template has 2 names on 2 screens (rule 18).
    - Alternative. Use the long name in the table and the short name on the button, and say so once in `FACTS-E2.md`.
    - Severity minor. Verdict CHANGE.

11. `_cross-E2.md` section 8, question 3: the "Case or matter" preset starts with the AI off.
    - Objection. None from the Templates side. D76 and rule 28 cover it, and the panel states the rule before the project exists.
    - Verdict KEEP.

## What the designer got right

- Data rules come first in a preset's panel, and no rival template states how data is handled. I checked Linear's and Notion's pages and found no such setting.
- "Stricter only" is 1 rule that a person can hold in mind, and it removes a whole page of per-project settings.
- A template holds structure and no text under the headings. That one choice removes most of what "Save as template" could leak.
- A member's template stays in its project by default. The risky step is the move to the workspace, and that step needs the check.
- A preset adds no members. Linear's does, and the reason given (rule 19) is sound.
- The page is the same with the AI off, and 2 boards prove it.
- No gallery, no placeholder syntax, no versions and no marketplace. Each cut saves a control (rule 8).
- "Changes apply to new items only" is said on the screen.
- The table widths agree with `_cross-B.md`, and the 27 templates add up in every table I summed.
- Section 7 of `_cross-E2.md` lists what was not verified, including the Asana page.
