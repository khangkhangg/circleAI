# iPad critique against Orbit

No, our iPad does not yet look as good as Orbit. I viewed 59 boards at 1024 and `Shell-portrait-768`.

## Shared faults

**1. Blocker, portrait breaks.** On `Shell-portrait-768`, the 400 px panel cuts the view switch and titles, and the comment box runs off the bottom. Orbit's iPad shots are all portrait and fit. Make the panel full width below 900 px, and draw portrait boards for Home, Work and Task.

**2. Major, small touch targets (rule 10).** Row links are 17 to 20 px tall on `Home-*`, `Tasks-*`, `Work-*`, `Notes-*` and `Templates-1024`. Sort buttons on `Work-list-1024` measure 104x16 and 32x0. Stretch links and card buttons over the whole row or card, with 44 px minimum height.

**3. Major, two Work designs (D75).** `Work-list` and `Work-board` differ from `Tasks-table`, `Tasks-board`, `Ask-panel` and `Create-task-row` in toolbar, names and cards. Redraw the older boards with the `Work-*` parts. Only `Ask-organised-1024` also adds an "Ask" tab, so choose one tab set.

**4. Major, heavy chrome.** Search, Record, filters, fields and buttons all have dark outlines, so `TaskPage-default` reads as a form. Orbit's task properties are plain text. Use borderless values that open on tap, and lighter toolbar outlines.

## Board faults

**5. Major, `Work-list-1024`, `Work-list-select`, `Shell-default`.** Nesting is invisible. Tasks start at x=356, left of their feature names at x=376. Indent each level by 24 px.

**6. Major, `Home-default` (2,412 px), `Home-recording`, `Home-accepted`.** Home is 3 screens long, while Orbit's fits 1. Keep the decision and milestones, cut Slipping to 3 rows, and reduce Scope to 1 summary line.

**7. Major, `Record-safari-1024`.** "Start recording" sits at y=839, below a 768 px screen. Cap the popover height and pin its button.

**8. Major, `Work-board-1024`.** Only To do and In progress show, with no hint of more columns. Narrow columns so the third one peeks. Put status, AI badge and owner on the title line.

**9. Major, `Roadmap-default-1024`.** M5 is cut at the right edge, names are truncated, and link lines cross bars. Open the chart on the full M3 to M5 range, and draw links only for the selected chain.

**10. Major, `Decisions-project-1024`.** 5 large "Play 10 seconds" buttons dominate, and 1 wraps to its own line. Use a 44 px play icon inside the quote.

**11. Minor, `Feature-default-1024`.** "Add comment" is clipped at the board's bottom edge. Make the board taller.

**12. Minor, `Portfolio-default-1024`.** Rank boxes look like inputs, and boxes 3 and 4 touch. Use plain numbers, with reorder in the row menu.

**13. Minor, `Home-panel-1024`.** "Accept change", "Edit" and "Decline" appear twice. Hide the row's buttons while its panel is open.

**14. Minor, `Setup-privacy-default-1024`.** Buyers would read `[SPEECH MODEL]` and `[CHECK COMMAND]`. Use sample values.

## What Orbit does better

- It fits portrait, with a bottom tab bar that gives content the full width.
- Its Home fits 1 screen.
- Its lists look calmer because of filled group bands, 1 accent colour and aligned priority icons and avatars.
- Its task page has plain properties.

## What we do better

- Home and Insights start with what is wrong and what needs a decision.
- AI items show the quote, speaker, time and a 10-second clip.
- Inbox rows name the change, while Orbit repeats "You were assigned a task".
- Work rows show due dates and overdue words, which Orbit's iPad list does not.
- Guest, no-access and privacy states are drawn.

Touch sizes are the drawn link boxes, so a build with tappable rows could already pass.
