# UX test findings template

Put findings in `docs/build/GAPS.md` under a new heading `## CircleAI UX test <date>`.
Put pictures in `docs/build/shots-pi/<date>-ux/`.

## Header

- Build commit (read it on `/settings`, the line "CircleAI v0.6.0 · <7-char commit>")
- Tester, date, widths tested, role used
- What the Pi could not do (for example: no model, no second member, no microphone)

## Findings table

| ID | Screen | Rubric check | Evidence picture path | Severity | Fix suggestion | Linear or Notion reference |
|---|---|---|---|---|---|---|

- Severity: high (blocks a task or loses data), medium (slows or confuses), low (polish).
- Reference: a URL, or "from memory, not verified".
- A row needs a picture that the tester opened. No picture, no finding.

## Match judgement

A screen matches its board only after the tester looked at its screenshot next to the board
picture and the rubric. Write one word per screen: match, partly, differs or not judged.

## Closing lines

- Counts out of 40: passed, failed, not tested.
- What was not tested and why (drag, hover and touch need Playwright, not Neo).
- Code that contradicts a principle: file and reason.
