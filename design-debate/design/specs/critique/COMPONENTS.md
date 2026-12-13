# Critique of `COMPONENTS.md`

Critic for section B, 2026-12-03. Line numbers are those of `design/COMPONENTS.md`. Rulings D6 to D22 are taken as settled.

1. Line 476, C25 in the rail: "a 6 px `--accent` dot at the top right when the count is above 0. The count is in the `aria-label`."
   - Objection. On the iPad the number is gone for sighted users. "My tasks" is above 0 on most days, so its dot is always on and says nothing. A 6 px coloured dot is a colour-only signal.
   - Evidence. Rules 9, 12 and 17. `Shell.md` line 5 says Maya's answer is "Inbox 3". Orbit shows the number "2" on Chat in `web-home.webp`.
   - Alternative. The rail icon carries the number in 12 px text on a `--surface` pill with a `--border-strong` edge ("3", "9+"). Only the Inbox gets it.
   - Severity major. Verdict CHANGE.

2. Lines 159 to 165, C7: the AI badge sits inside the title span, which has `overflow:hidden` and an ellipsis.
   - Objection. When a title is cut, the badge at its end is cut first. The mark that rule 4 needs disappears on the longest titles and on the narrowest lists.
   - Evidence. `Tasks.md` line 41 gives the list 560 px at 1024, which leaves 166 px for the title. "Set up staging data for clinic staff test" does not fit there on 1 line.
   - Alternative. The badge gets its own `auto` column after the title, or it stands before the title.
   - Severity major. Verdict CHANGE.

3. Lines 156 to 159, C7: "the whole row is one button", with `role="row"` and `tabindex="0"`.
   - Objection. Three faults. `role="row"` is not valid outside a table or grid role. Rows hold other buttons (the quote chip at line 316, C16's 3 actions, C26's chevron), so buttons sit inside a button. And every row is a tab stop, so 76 tasks are 76 presses of Tab.
   - Evidence. Brief: keyboard. `Tasks.md` line 39 already says arrow keys move through rows.
   - Alternative. The list is `role="grid"` with 1 tab stop and arrow keys, or a plain list where the title is the one link and the row's click is a mouse shortcut.
   - Severity major. Verdict CHANGE.

4. Line 257, C12: "In a task row the status shows as the icon alone", with the word in `aria-label`.
   - Objection. A sighted touch user gets no word, because section 10 bans tooltips that carry information. "Blocked" as a circle with a dash is not a known sign. Orbit uses the same glyph for "no assignee".
   - Evidence. `web-list.webp`, right end of each row. Rule 17. Brief: first-time user. Only 3 of 76 tasks are blocked (`FACTS.md` line 27).
   - Alternative. To do, in progress and done keep the icon. A blocked row shows the C12 badge with the word "Blocked" after the title.
   - Severity major. Verdict CHANGE.

5. Lines 341 to 342, C16: the accepted or declined row shows Undo "for 10 seconds, then leaves". Line 311: "Undo appears only on a change the AI applied alone."
   - Objection. After 10 seconds a person's accept has no Undo in any part. Section A keeps the accepted row with Undo for the visit (`critique/_cross-A.md` line 111), so the 2 sections disagree. D18 gives a declined proposal 30 days.
   - Evidence. Scenario: Maya taps "Accept change" on her iPad in a meeting, a speaker asks her a question, and the M3 date has moved with no way back on that screen. D3 says the affected person "can undo it".
   - Alternative. The collapsed row stays until the page is left. C15 gets a state "Accepted by Maya Okafor, 3 Dec" with Undo. C16 gets a link to the "Declined" list.
   - Severity major. Verdict CHANGE.

6. Lines 286 to 311, C15 states.
   - Objection. Three states that the rulings need are missing. D12: "From a private 1:1" with no quote for people outside the 2. D11: for a guest the note link at line 294 must be plain text, because the link opens the transcript and "Guests never get transcripts". D15: a draft item that waits for names.
   - Evidence. D11, D12, D15. Line 307 covers only the missing play button for a guest.
   - Alternative. Add 3 rows to the state table. Add "Draft" to the C12 badge table with the status-todo icon.
   - Severity blocker, because 2 of the 3 are privacy rules. Verdict CHANGE.

7. Lines 298 and 423: the word "Undo" is used for 3 acts.
   - Objection. In C15 "Undo" removes the whole task. In the toast after that, "Undo" brings the task back. In `tasks-undone` the same act is named "Restore". A first-time user beside "Play 10 seconds" can read "Undo" as "undo my last edit".
   - Evidence. `Tasks.md` lines 36, 39 and 41. Rule 15, plain words. Brief: use with no help.
   - Alternative. C15 says "Remove task" on a task and "Undo change" on a date or status change. The toast and the undone state both say "Restore".
   - Severity major. Verdict CHANGE.

8. Lines 348 to 371, C17 Recording bar: "so that nobody is recorded without a sign."
   - Objection. The bar shows on the recorder's screen only. D13 gives the other members an in-app notice "Maya is recording", and no part here carries it.
   - Evidence. D13. `FACTS-A.md` line 35 has the notice. Line 451 has a "note" kind of C23 that would fit.
   - Alternative. Add a state to C23: "Maya is recording Meridian weekly sync", with the 10 px dot, shown under the page header to members in that meeting.
   - Severity major. Verdict CHANGE.

9. Lines 375 to 381, C18 Privacy line: 2 texts, local and remote.
   - Objection. Rule 1 and product ruling 22 put the hosted version in version 1. On the hosted product "Local models, no data leaves this server" is false, and no third text exists.
   - Evidence. `PROPOSAL.md` ruling 22 and ruling 16 ("provable, not promised").
   - Alternative. A third text for hosted, such as "Stored in [REGION]. Not used to train models.", which links to the same data map. The lead sets the words.
   - Severity major. Verdict CHANGE.

10. Lines 216 to 223, C10b: the chip that is on differs by border colour and text colour.
    - Objection. Colour is the only signal for "on". WCAG allows it here, because the 2 borders differ by more than 3 to 1 in lightness, but rule 17 is stricter. The off chip's border is 1.24 to 1, so off chips look like loose text and not like buttons.
    - Evidence. Rule 17. W3C says a lightness difference of 3 to 1 "counts as an additional visual distinction" (https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).
    - Alternative. The on chip gets the check icon before its word. Off chips use `--border-strong`.
    - Severity minor. Verdict CHANGE.

11. Lines 201 to 210, C10 Tabs: used for "Home, Tasks, Notes".
    - Objection. Those are 3 pages with 3 addresses. `role="tab"` tells a screen reader that a panel on the same page will change. On `Tasks.md` the same part appears twice, one row above the other, with a chip row under them.
    - Evidence. W3C: "Each tab panel has an associated tab element, that when activated, displays the panel" (https://www.w3.org/WAI/ARIA/apg/patterns/tabs/).
    - Alternative. The project row is a `nav` of links with `aria-current="page"` and the same look. C10 stays for Table, Board and Timeline.
    - Severity minor. Verdict CHANGE.

12. Line 14, rule 4: a loading control "swaps its label for a word ending in 'ing'".
    - Objection. That is an English rule. Rule 1 sells worldwide, and Vietnamese has no such ending.
    - Alternative. "Swaps its label for the progress form of the verb."
    - Severity minor. Verdict CHANGE.

13. Lines 269 to 280, C14: the track is `--hover`.
    - Objection. The track is 1.13 to 1 on the page, so a bar at "0 of 18" looks like no bar. Two of the 5 milestone rows are at 0.
    - Evidence. `FACTS.md` lines 35 and 36. The count beside the bar still carries the fact.
    - Alternative. Give the track a 1 px `--border-strong` edge.
    - Severity minor. Verdict CHANGE.

14. Lines 233 to 235, C11: grey avatars, and a stack of 3 with "+2".
    - Objection. In a stack the name is in `title` only, which touch cannot reach. Two people with the same initials cannot be told apart.
    - Evidence. Section 10 of this file bans tooltips that carry information. `FACTS-B.md` avoids the problem by writing "5 people".
    - Alternative. Cut the avatar stack. A list cell says "5 people" or names up to 2.
    - Severity minor. Verdict CUT the stack.

15. Lines 494 to 513, C28: the palette is 96 px from the top with a 400 px list.
    - Objection. On an iPad the on-screen keyboard covers the lower part of the screen, so most of the list sits under it. I did not measure the keyboard.
    - Alternative. The list's height follows the visible viewport.
    - Severity minor. Verdict CHANGE.

16. Lines 599 to 601, C39, and line 589, C36.
    - Objection. C39 says "2 or 3 entries" and D22 says 3. C36 puts a 72 px round button in a 56 px bar and does not say how it sits.
    - Evidence. D22.
    - Alternative. C39 has 3 entries, "Inbox", "Record", "My tasks". The Record entry is a 56 px circle that rises 16 px above the bar.
    - Severity minor. Verdict CHANGE.

17. Lines 623 to 640, section 9: where each part comes from.
    - Objection. None. C19 is named as new code at medium cost, which matches R04 line 34.
    - Severity none. Verdict KEEP.

18. Lines 128 to 140, C5, and lines 404 to 416, C20.
    - Objection. None. A visible label, an error that says how to fix the value, and focus on the safe button are right.
    - Severity none. Verdict KEEP.

## What the designer got right

- Proof (C15) holds the quote, speaker, time, clip and the audio-deleted state in 1 part.
- The AI badge has no sparkle and no colour.
- No hover-only control, and each drag has a menu path.
- Links are underlined, and the 4 status icons differ by shape.
- The toast is never the only place for an Undo on an AI change.
- Section 9 maps each part to an Orbit file and says which were not opened.
