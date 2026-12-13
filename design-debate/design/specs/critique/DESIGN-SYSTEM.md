# Critique of `DESIGN-SYSTEM.md`

Critic for section B, 2026-12-03. Line numbers are those of `design/DESIGN-SYSTEM.md`. I recomputed every ratio in section 4 with the WCAG 2 formula and all 24 match. Rulings D6 to D22 are taken as settled.

1. Lines 95 to 98: `@media (pointer: coarse)` sets 44 px controls.
   - Objection. `pointer` tests the primary pointer only. A touch laptop with a trackpad reports `fine`, so a finger gets 32 px buttons and 40 px rows.
   - Evidence. Rule 10. MDN says `pointer` tests the primary device and `any-pointer` tests any device, and "More than one value can match" (https://developer.mozilla.org/en-US/docs/Web/CSS/@media/any-pointer). Scenario: Hana on a touch laptop taps "Decline" beside "Edit" in a 32 px row of buttons.
   - Alternative. Use `@media (any-pointer: coarse)`. Say in section 13 that an iPad with a trackpad was not tested.
   - Severity major. Verdict CHANGE.

2. Lines 100 to 103 and 182 to 190: the layout table has rows for 1440 and 1024 only.
   - Objection. The rail starts below 1200 px, so a 1280 or 1366 px laptop keeps the 260 px sidebar and the 440 px panel. The list gets 580 px at 1280. No spec has a board for that width, and it is the common laptop width.
   - Evidence. 1280 minus 260 minus 440 is 580. `Tasks.md` line 15 fixes 394 px of that in columns, gaps and padding, so the task title gets 186 px. `NotesList.md` line 15 fixes 772 px, which does not fit at all (see `critique/NotesList.md` item 1).
   - Alternative. Add a 1280 row to the table. Between 1200 and 1439 px the sidebar goes to the rail when the panel opens.
   - Severity major. Verdict CHANGE.

3. Line 185: at 1024 the rail is the default, also when no panel is open.
   - Objection. The rail hides the counts, the project names and the doc tree on the iPad, which rule 9 calls a full layout. The reason given (364 px for the list) is true only while the panel is open.
   - Evidence. `COMPONENTS.md` line 476 turns "Inbox 3" into a 6 px dot. `Shell.md` line 5 says the answer for Maya is "Inbox 3". With no panel, 1024 minus 260 leaves 764 px for the list, and Orbit keeps its sidebar open at 1024 (R04 line 162).
   - Alternative. At 1024 the sidebar is open at 224 px (Orbit's width) while no panel shows, and it goes to the rail when a panel opens. The rail shows the count as a number.
   - Severity major. Verdict CHANGE.

4. Line 188: iPad portrait "is not one of the 2 full layouts".
   - Objection. Rule 9 says iPad, not iPad landscape. Maya holds the iPad in a meeting (`PERSONAS.md` line 7), and many folio cases stand in portrait. No B spec has a 768 board, so the builder has nothing to draw from.
   - Evidence. `Shell.md` line 38, `ProjectHome.md` line 38, `Tasks.md` line 41 and `NotesList.md` line 36 list no state at 768. R04 line 203 lists "a phone layout on a tablet" as an Orbit weakness to change.
   - Alternative. Keep the rule in line 188, and add 1 board at 768 for project home and 1 for tasks with the panel over the list.
   - Severity major. Verdict CHANGE.

5. Lines 3 and 5: "Every screen uses these tokens and no other value" and "6 text sizes".
   - Objection. `COMPONENTS.md` uses values outside the tokens: 11 px text in C11 and C13, heights of 18, 20, 24 and 48 px, padding of 5 and 6 px, a 10 px dot. Line 125 says text never goes below 12 px, and 2 parts do.
   - Evidence. `COMPONENTS.md` lines 230, 242, 264, 316 and 500. Line 233 calls the avatar "the one text below 12 px", and the AI badge at line 264 is a second one.
   - Alternative. Add `--t-micro: 11px` for the 2 parts or draw both at 12 px. Add a token for the 24 px chip and badge height.
   - Severity minor. Verdict CHANGE.

6. Lines 41, 42 and 153: the selected row and the hover row.
   - Objection. `--selected` on `--bg` is 1.11 to 1 and `--hover` on `--bg` is 1.13 to 1 (my computation). On a washed-out iPad or projector the open row rests on the 2 px accent bar alone. The bar is in C7's state table but not in its markup, so a builder may drop it.
   - Evidence. Rule 17. `COMPONENTS.md` lines 159 and 172.
   - Alternative. Keep the tints. Write the 2 px bar into the C7 markup as `box-shadow: inset 2px 0 0 var(--accent)`, and make the open row's title weight 600.
   - Severity minor. Verdict CHANGE.

7. Line 51 and the table at lines 145 to 146: `--border-strong` for input edges.
   - Objection. The table gives the ratio on `--bg` and `--surface` only. On `--hover` it is 2.98 to 1, under the 3.0 the table itself asks for. A checkbox or outline button in a hovered or pressed row falls there.
   - Evidence. My computation: `#8A8A84` on `#EEEEEA` is 2.98. On `--sunken` it is 3.18.
   - Alternative. Darken `--border-strong` to `#85857F`, which gives 3.19 on `--hover`, 3.40 on `--sunken` and 3.61 on `--bg`. Add the 2 rows to the table.
   - Severity minor. Verdict CHANGE.

8. Lines 210 to 212: "Relative dates are used for 3 cases only".
   - Objection. The specs use 2 more forms: "in 71 days" and "Overdue 3 days". The rule and the screens disagree.
   - Evidence. `ProjectHome.md` line 13 and line 17.
   - Alternative. Allow a day count after a state word or a date ("Overdue 3 days", "12 Feb 2027, in 71 days") and say so in section 10.
   - Severity minor. Verdict CHANGE.

9. Line 112 and line 230: Inter with Vietnamese was not rendered.
   - Objection. The caption style is 12 px on a 16 px line inside a 20 px badge. Vietnamese capitals carry 2 stacked marks ("Ế", "Ỗ") and may clip there.
   - Evidence. Rule 1 sells worldwide. R05 line 55 says Paca had to swap fonts for tone marks. I did not render it either.
   - Alternative. Render 1 badge, 1 table header and 1 chip with "Quá hạn 3 ngày" and "Đã chặn" before the boards are built.
   - Severity minor. Verdict CHANGE.

10. Line 156 (rule 4 for colour): the AI badge is neutral.
    - Objection. None on the colour. The reason is right: AI touches most rows.
    - Severity none. Verdict KEEP.

11. Lines 170 to 178: regions, not cards, and no shadow on the side panel.
    - Objection. None. Notion's own default for a table row is side peek, "Open pages on the right side of the database" (https://www.notion.com/help/views-filters-and-sorts), so the row-then-panel form matches rule 7 and rule 13.
    - Severity none. Verdict KEEP.

12. Lines 222 to 225: dark theme and user fonts left out.
    - Objection. None. The lead set light first.
    - Severity none. Verdict KEEP.

## What the designer got right

- All 24 ratios in section 4 are correct to 2 decimals.
- One accent, used for 4 things, and state colours that never appear without an icon and a word.
- The 4 changes from Orbit each name the rule and the study line.
- Section 13 lists what was not measured.
