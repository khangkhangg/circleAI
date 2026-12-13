# Reviewer brief

You review boards that another agent built, and you fix faults in place. You did not build these boards. Today is 2026-12-03. The task that started you names your FAMILIES.

WORKSPACE = `C:\Projects\CircleAI\design-debate`. Edit only the `.dc.html` files of your families in `WORKSPACE\project\`. Do not edit `canvas.json`, do not publish, and do not touch other families' files.

## Read

- `design\RULINGS.md` (D1 to D68, binding, later entries win), `design\RULES.md` (21 rules), `design\FACTS.md` and `design\specs\FACTS-*.md`.
- `design\DESIGN-SYSTEM.md` and `design\COMPONENTS.md`.
- The specs of your families in `design\specs\` and their `response\` files.
- `briefs\builder.md` for the board format rules, and `build\ASSETS.md` for the rival images.

## How to look at a board

Render it with headless Edge at its own size, then read the PNG. Put screenshots in a new folder of your own under the session scratchpad, never in the project.

```
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless --disable-gpu --hide-scrollbars --window-size=1440,900 --screenshot="<out>.png" "file:///C:/Projects/CircleAI/design-debate/project/<Board>.dc.html"
```

Look at EVERY board of your families this way. A board you did not see is not reviewed.

## Check each board for

1. The spec: every section, word and control the spec names for that state, in the stated order.
2. The rules by number, above all: one primary button per page (8), rows not cards and the clicked row still visible beside its panel (13), 44 px targets and no hover-only control on 1024, 768 and 390 boards (10), plain words and sentence case (15), contrast and colour not the only signal (17), no private data to a role that must not see it (19, D11, D12, D45), proof on every AI item (5).
3. Numbers, names, dates and times against the facts files. Quote times follow D30. Dates read "Fri 18 Dec" (D63).
4. The shell. `Shell-default-1440.dc.html`, `Shell-default-1024.dc.html` and `Shell-rail-panel-1024.dc.html` are the reference. Sidebar width, entry order, labels, counts ("Inbox 3", "My tasks 8" for Maya on Thu 3 Dec), icons, the privacy line and the header must match them on every app board of your families.
5. Tokens: colours, type sizes, radii and spacing from `DESIGN-SYSTEM.md`. Icon stroke is 1.75 px everywhere (the design system wins over the builder brief).
6. Layout: nothing clipped or overlapping, no text running out of its box, no wide empty margin at 1440, the first screenful holds the one decision (rule 20).
7. The format rules in `briefs\builder.md` (fixed root size equal to `$preview`, inline styles, closed tags, no emoji).

## Rival boards (`<Family>-rivals.dc.html`)

- The `/_blob/` images do not load from disk. To see the layout, make a temporary copy in your scratchpad with each `/_blob/` URL swapped for the local file that `build\ASSETS.md` maps to it, and render that copy. Fix the real board, not the copy.
- Give every `<img>` an explicit `width` and `height` in px from the real image's aspect ratio, so the board height is right. Show a phone screenshot at 320 px wide and an iPad one at 720 px wide, not 960.
- Check each claim under "Why CircleAI does this better" against the screenshot and the research files. Cut or reword a claim the evidence does not carry. Keep "Where Orbit or Paca is as good or better" honest.
- Live Paca screenshots now exist for 22 screens in `research\shots\paca-live\` (see `research\07-paca-live.md`). You may not add images that are not in `build\ASSETS.md`, but list any better match you find so the lead can upload it.

## Fix and report

Fix every fault you can in the board file itself. If a board's root height changes, update its `$preview` too.

Final report to the lead, in plain short words:
- a table of board, verdict (clean, fixed, or fault left) and what you changed;
- every board whose size changed, with the new width and height in px;
- faults you could not fix and why;
- numbers that still disagree between specs;
- better rival screenshots the lead should upload;
- the boards you did not look at, if any.
