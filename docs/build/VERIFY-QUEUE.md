# Verify queue after the next deploy

One line per item. Tester: Neo clicks and reads, Playwright does hover, drag, widths, timings and touch, Canvas needs the board named.

## Home

- Row 205 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/home | Open Ask with no model set, read the Ask heading. | Heading reads "What search covers" in the summary. | Neo
- Row 195 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/home | Open Home, read Open tasks and Scope sections. | Tasks done column is hidden unless a scope line matches a feature. | Neo
- Row 196 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/home | Click an objective chip under Serves. | Opens /objectives?objective=id with that objective panel open, chip shows at risk or on track. | Neo
- Row 215 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/home | Click a milestone Change date, type fri. | Hint sits directly under the typed box and names the weekday and date. | Neo
- Row 223 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/home | Open Home on a project with no milestones, type a date in the first form. | Date hint shows under the box, same as milestone panel. | Neo
- Row 217 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/objectives?period=2026-Q4 | Open a key result with a check-in, read the final finding. | Label reads Result when done, So far while open. | Neo
- UX 10 | /projects (any list with dates) | Read activity times. | Within 7 days times are relative, older show full date, In progress wording unchanged. | Neo
- Slice 6 | Home (project) | Read the Launch in n days line. | Line is small muted text, not a large heading. | Neo

## Work list

- UX 1 list columns | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work | Open a task so the panel opens beside the list. | Columns animate smoothly, Owner column becomes the avatar. | Playwright
- Slice 3 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work | Open Owner, Status, Priority or Labels picker. | Owner has a Recent group, other items reorder, selection bar has Labels and Delete with confirm. | Neo
- Slice 4 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work | Hover a row, tab to it, then tap it on touch. | Row actions menu with Open and Mark done shows on hover, focus and touch. | Playwright
- Slice 5 | Work list at 1024 px | Open Breakdown with a long feature name at 1024 px wide. | Rows wrap and no horizontal overflow shows. | Playwright
- Feature-default 91 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work at 1024 | Read the Breakdown rows at 1024 px. | Badge does not cover the side column and nothing is cut off. | Playwright
- Slice 11 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work | Add sub-tasks three levels deep, read the list. | Sub-tasks nest 16 px per level, three levels at most, parent has a chevron. | Playwright
- UX 2 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work | Throttle the network, create a task. | Task shows at once with a temporary id, then settles or is removed on failure. | Playwright
- UX 3 loading | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work | Reload with a slow network. | Skeleton rows fade in after 150 ms. The 2 px route progress bar may show after 150 ms (owner ruling). The 56 px project bar placeholder must be in the first paint. | Playwright
- UX 3 progress bar | Any page change | Switch pages on a slow network. | 2 px bar shows after 150 ms during route change. | Playwright
- UX 8 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work | Open an empty project. | Header New task is the only add row, empty block hidden while it shows. | Neo
- Slice 9 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work | Add a task before any status exists. | Toast and inline text say so instead of an error crash. | Neo

## Work board and timeline

- Gap-1 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work (Timeline) | Read an at-risk row. | Row text reads milestone, date, at risk with counts from the row. | Neo
- Gap-2 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/projects | Open a project panel with flagged tasks. | Panel lists each flag with the title and days late or waiting reason. | Neo
- Gap-5 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work (Timeline) | Read milestone diamonds. | Diamonds differ by Done, At risk, Started, Not started. | Canvas Work-timeline-1440
- Gap-6 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work (Timeline) | Find a project past its due date. | Bar ends at due and a late part shows past it. | Canvas Work-timeline-1440
- Gap-7 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/projects | Open a Blocked task panel. | Blocked line shows the waiting reason from the task description. | Neo
- Gap-8 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/projects | Open a project with a proposed date. | Panel row adds Proposed with the date. | Neo

## Task panel and page

- UX 1 motion | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work | Open a task. | Panel slides 16 px and fades in. | Playwright
- UX 6 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work | Open a task panel, read the order. | Properties sit above comments, comment box says Write a comment, button turns primary on text. | Neo
- UX 5 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work | Open a task, press Esc in no field, then in a field. | Esc closes the panel only when no field, dialog or menu has focus. | Playwright
- Slice 8 | Task panel | Open the project, read the panel header. | Header shows Project / KEY, plus a Copy link button. | Neo
- Slice 10 | Task panel | Open a sub-task. | Breadcrumb keeps the key and counter on one line with the parent key, click opens parent. | Neo
- Slice 12 | Task panel | Open a deep sub-task, shrink the panel. | Breadcrumb is one flex row, project name truncates first, parents fold into a ... menu. | Playwright
- Slice 13 | Task page and panel | Edit a description, then reload. | Description uses the shared editor, saves and keeps the edit. | Neo
- Slice 7 | Task page | Switch language to Vietnamese. | Linked tasks heading and other module-level words follow the language. | Neo

## Roadmap

- Row 118/208 roadmap | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/roadmap?milestone=id | Open the link with a milestone id. | Page scrolls to that milestone and highlights it. | Neo
- Row 215 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/roadmap | Change a milestone date, type fri. | Hint under the box reads the weekday and date, next year note when needed. | Neo

## Decisions

- Rows 140-143 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/decisions | Open a decision, edit title, delete, then Add decision. | Inline edit saves, delete shows Undo, focus returns to Add decision after closing. | Neo
- Row 149 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/decisions | Add a decision. | Toast reads Decision added with Undo. | Neo
- Row 143 pickers | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/decisions | Open Add decision. | Pickers sit under More, Cmd or Ctrl Enter submits. | Neo

## Context

- Row 147 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/context | Hover Not used yet on a rule. | Title says no decision has cited this rule yet. | Neo
- Rows 144-146 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/context | Search Ask for a Context entry word. | Context entries appear grouped by kind with counts. | Neo

## Ask

- Row 205 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/ask | Open Ask with no model. | Summary reads What search covers and groups results by kind. | Neo
- Rows 148, 150 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/ask | Search a word. | Results group by kind with count, layout fits at phone width. | Playwright

## Objectives and Projects

- Row 219 | /objectives?period=2026-Q4 | Open an objective picker on Home. | Popover is wide enough to read the full objective name. | Neo
- Row 222 | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/projects | Open a project panel. | Why it matters, Value and Cost show without opening Details. | Neo
- Row 216/218 | /objectives?period=2026-Q4 | Edit a key result and save. | One primary Save, check-in form submits, Due date shows year note. | Neo
- Row 118/Done | /objectives?period=2026-Q4 | Read the Final finding heading. | Section heading is one 14 px muted style. | Playwright

## Notes

- Row 118 notes | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/notes | Open Notes with a note. | Page has one h1 and the note page body has no frame. | Neo
- Row 209 note summary | /projects/01a27d96-efa7-77c6-ac49-232ec9338b76/notes/id | Edit the summary text. | Summary field saves with no frame and keeps focus. | Neo

## Docs

- UX 13 commit footer | /settings | Read the Settings footer line. | Line reads CircleAI v0.6.0 and a commit under 7 chars. | Neo

## Settings

- UX 4 motion tokens | /settings | Switch reduced motion on, open a panel. | No animation runs and the tokens test stays green. | Playwright
- Row 211 | /settings (General) | Scroll to the bottom. | Version line sits centered under Leave workspace. | Neo
