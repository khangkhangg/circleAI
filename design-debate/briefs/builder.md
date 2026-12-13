# Builder brief

You build review boards for the CircleAI design canvas from the FINAL specs. You do not design: where a spec is silent, use `COMPONENTS.md`, and report every value you had to invent. Today is 2026-12-03. The task that started you names your FAMILY and its board list.

WORKSPACE = `C:\Projects\CircleAI\design-debate`. Write only files named `<Family>-*.dc.html` in `WORKSPACE\project\`. Do not publish anything and do not write `canvas.json`: the lead does both.

## Read

- `design\RULINGS.md` (binding, later entries win), `design\RULES.md`, `design\FACTS.md` and the `design\specs\FACTS-*.md` files (every name, date and number comes from these).
- `design\DESIGN-SYSTEM.md` (tokens) and `design\COMPONENTS.md` (copy the markup; never invent a control).
- The specs your task names in `design\specs\`, plus their `response\` files for the latest answers.
- `build\ASSETS.md` if your family shows rival screenshots: it maps each screenshot to its canvas URL.

## Board format (a board is one `.dc.html` file)

Copy this skeleton exactly. The `support.js` line must stay as written.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Project home, desktop</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap">
<style>
body{margin:0}
</style>
</helmet>
<div style="width: 1440px; height: 900px; box-sizing: border-box; font-family: Inter, system-ui, sans-serif; background: #ffffff; color: #1f1f1f; display: flex">
  ...
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":900}}'>
class Component extends DCLogic {
renderVals() { return {}; }
}
</script>
</body>
</html>
```

Rules that fail silently when broken:

- All boards sit flat in `project\` with no subfolders, so the `./support.js` line is always correct.
- The root `<div>` has a FIXED width and height in px, and `$preview` repeats them. Desktop boards are 1440 wide, iPad boards 1024 by 768, phone boards 390 by 844. Make a board taller when content needs it, and never clip.
- All styling is inline `style="..."` on elements. `<helmet><style>` holds only `body{margin:0}` and link colours.
- Close every non-void element and quote every attribute. No `<iframe>`, no script-built markup, no `{{ }}` expressions, no emoji, no `data:` URIs.
- Lay out with flex or grid plus `gap`. Use real `<button>`, `<a href>`, `<input>` with `<label>`, and `aria-label` on icon-only buttons.
- Icons are inline stroke SVG, 1.5 px stroke, `aria-hidden="true"`.
- Text is literal in the markup, in sentence case, taken from the spec.
- An image is `<img src="/_blob/<id>" alt="...">` with the URL copied verbatim from `build\ASSETS.md`. Never a file path.
- File names: letters, digits, `-` and `_` only, ending `.dc.html`. Stems are unique across the whole canvas, so prefix them with your family name, such as `Home-default-1440.dc.html`.

## What to build

Build EVERY board in your task's list. Screen boards follow the spec's STATE BOARDS list. Each board shows the real sample data, with the shell from `Shell.md` on every app screen so all families look the same.

## Screen families: limits and the rival board

- Write boards to `WORKSPACE\project\` (flat), named `<Family>-<state>-<width>.dc.html`.
- Build at most 8 CircleAI boards per family. Always build the default at 1440, the iPad board at 1024 and the panel-open board. Then pick the most telling states from the spec's STATE BOARDS list (draft waiting for names, empty, error, guest, phone). List the states you left out.
- Also build ONE rival board, `<Family>-rivals.dc.html`, 2000 px wide and as tall as needed (rule 21). It has a title with the screen name, then 2 columns, "Orbit" and "Paca". Each column shows the matching screenshot from `build\ASSETS.md` at 960 px wide with `height: auto`, its source line as a caption, and 2 lines on what that app does on this screen. Where an app has no such screen, the column says so in a plain outlined box and shows no image. Below the columns come 3 short lists taken from the spec's rival row and its `response\` file: "Why CircleAI does this better" (at most 3 reasons, each with its evidence), "Where Orbit or Paca is as good or better" (be honest), and "What we copy from them". Look at each screenshot file before you describe it.
- Rulings up to D68 are binding. `design\specs\_cross-C.md` section 7 lists approved component additions.

## Second build (after the owner's later reviews)

- Rulings now run to D145 and rules to 33. Read them all; later entries win.
- The app shell comes from the reference boards `project\Shell-default-1440.dc.html`, `Shell-default-1024.dc.html` and `Shell-rail-panel-1024.dc.html`. Copy their sidebar, rail and header markup exactly, with one change: the project links read "Home", "Work", "Notes", "Activity" for a member (D88), and "Home", "Tasks" for a guest.
- Icon stroke is 1.75 px. Dates read "Fri 18 Dec" (D63). A side panel has its action footer pinned (D69) and its proof first (D70). "Undo" ends when a person starts the task (D18).
- Include the "AI off" states your specs list (D76, D97, D145).
- Render every board you write with headless Edge at its own size and read the PNG before you report (the command is in `briefs\reviewer.md`). Use your own scratchpad folder.
- Rival images: give each `<img>` its `width` and `height` in px from the real file's aspect ratio. Phone screenshots are 320 px wide and iPad ones 720 px.

## Check your own work

After writing each board, re-read it once for unclosed tags, wrong numbers against `FACTS.md`, text under 4.5 to 1 contrast, touch targets under 44 px on iPad and phone boards, and empty space at 1440. Fix what you find.

## Final report to the lead

Plain short words: a table of file, size in px and one line on what it shows. Then what you could not build, numbers that disagree between specs, and every invented value.
