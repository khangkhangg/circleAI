# Context entry and Note speakers: two owner questions

Run 26 Dec 2026. Public pages only, no Pi, no app edits. Boards: `Context-entry-panel-1440.dc.html`, `Note-speakers-panel-1440.dc.html` (both added to `canvas.json`, y 71800). All wording is mine. "Not verified" marks anything I could not read.

## Q1. Context entry: panel or edit in its row?

Recommendation: a side panel (peek) with edit in place inside it. Title and text are fields, they autosave, there is no Save or Done button. Remove sits in the panel menu, red with a trash icon, and shows an Undo toast.

How others do it:

| Product | Opens as | Edit | Evidence |
| --- | --- | --- | --- |
| Notion | Side peek is the default for table, board, list and timeline. Center peek and full page are options per view. | Same page editor in every mode | https://www.notion.com/help/views-filters-and-sorts |
| Linear | A document is a page with its own editor. It is listed under Resources on a project Overview. | Edits save automatically and teammates see them live. Version history restores old text. | https://linear.app/docs/documents, https://linear.app/docs/project-overview |
| ClickUp | Three modes: full screen, modal, sidebar. In modal, a click outside closes the task. | Not verified | https://help.clickup.com/hc/en-us/articles/29665520762647-Task-layouts |
| Asana | A task pane beside the list, so you stay in the list. Users ask for a centre option. | Not verified (users say it saves on click away, forum posts, weak) | https://asana.com/inside-asana/task-pane-redesign.md |
| Confluence | Full page editor. Draft autosaves every 30 s by default, and Publish makes a version. | Draft model, so Publish is a real step | https://confluence.atlassian.com/confcloud/create-edit-and-publish-724764831.html |
| Walbox | Not verified. The preview page returned only the title ("walbox, Project management") on 3 fetches (`/preview/`, `/preview/index.html`), no scripts or sub-pages were listed. | | https://walbox.teasted.com/preview/ |

Reading: the two products CircleAI is compared with most, Notion and Asana, keep the list visible and open a side panel. Linear and Notion save as you type. Only Confluence has a Publish step, and that is for long pages with readers, not for a 2-line rule. A context entry is short, so the draft model is too heavy. Edit in the row fails here because one entry has a title, text, three properties, a used-by list and history, and a row is 40 px tall (C81).

Details we pick (our rules, not copied from a vendor):

- Autosave on blur and 600 ms after typing. A small "Saving..." then "Saved" line sits in the panel footer. No Save button (C85).
- Esc in the title cancels that edit. Esc in the text leaves the field and keeps what was typed. Esc with nothing focused closes the panel (C08, and the commit "Escape in a title only cancels the edit").
- Click on another list row switches the panel. Click on empty page does nothing, because the panel is not a modal.
- Add context opens the same panel with an empty entry. Nothing is saved until a title is typed. Esc on an empty entry discards it. The Add dialog goes away.
- Keyboard: J and K move between entries, `Del` or the menu removes, Ctrl Z undoes.
- Phone: full-height sheet, Back at left, 44 px rows (board frame 5).
- Delete: no confirm dialog, because it is restorable. Toast "Entry removed, Undo" for 6 s and Ctrl Z. History stays with the entry.

Code check (working tree): `ContextPage.tsx` already renders `PanelShell`, a `ChoiceRow` for Section, read-only `PropertyRow` for Changed by and Project, and a menu with a red Remove. Open gap against this recommendation: edit still uses the old dialog (`setEditing`) with an Edit button and a Done button. Moving the title and text into `InlineEditableTitle` and `RichField` closes it.

## Q2. Note speakers: one panel design

Recommendation: a 480 px side panel on the note page, one card per speaker. Each card has a short quote, one "Play 10 s" button, and one ChoiceRow "Who is this?". A name applies to every line of that voice. Nothing downstream changes until Confirm names, and merge and confirm both give an Undo toast.

How others do it:

| Product | Naming | Scope | Merge | Evidence |
| --- | --- | --- | --- | --- |
| Fireflies | Click the speaker label in the transcript and type the name | Choose this line or every line with the same "Speaker X" tag. Owner only. Regenerate notes after. | Not mentioned | https://guide.fireflies.ai/hc/en-us/articles/360020248198-How-to-Change-the-Names-of-Speakers |
| Grain | Click the speaker name or icon, pick a contact or Create new contact | "Update all Speaker Blocks" or only the current one. A reset option clears edits. | Not found | https://support.grain.com/en/articles/9554871-apply-change-speaker-names-for-uploaded-meetings |
| Otter | Edit speaker dialog with Save changes | Not verified. No official Otter page was read. | Third-party guides say: give two labels the same name | https://gotranscript.com/public/editing-and-assigning-speakers-in-otter-transcripts |
| Granola | Names come from the meeting app when speaker tags are on. Otherwise "Me" and "Them". Fix a name in the notes or ask Chat. | Not for old transcripts | Not applicable | https://docs.granola.ai/help-center/taking-notes/speaker-attribution |
| Notion meeting notes | Names come from Zoom display names on Mac. Leaves a line unnamed when unsure. | Editing after the fact: not verified | Not verified | https://www.notion.com/help/get-speaker-labels-in-zoom-calls |
| Reduct | Rename with a "change X instances" box | Per instance or all | Not verified | https://help.reduct.video/en/articles/6640770-renaming-speakers |
| Linear, Zoom, Google Meet | Linear: no transcript speaker feature found. Zoom and Google Meet recap editing: not verified. | | | |

Reading, which sets our choices:

1. The common pattern is "click the label, pick or type a name, choose all lines or this line". Fireflies and Grain both offer the scope choice, so we keep it. Our default is all lines, with Only this line in the transcript line menu.
2. Products that guess (Granola, Notion) leave a line unnamed when unsure, and the fix is a small correction. So our panel starts from the suggested person and shows "Not matched" in amber instead of guessing.
3. Nobody I could read shows a quote with sound beside the name. Grain and Fireflies work from the transcript line itself. We add a "Play 10 s" button on a quote because the current screen already has Play sample (`clip.toggle`, 10 s), so this is not new code. It is an extra, not a copied pattern.
4. Merge is thin in public docs. Otter guides do it by giving two labels the same name. We make it explicit: "Same person as another speaker" in the picker, then an Undo toast.
5. Review before apply. Fireflies says to regenerate notes after renaming. We fold that into Confirm names: nothing reaches tasks or the summary until Confirm.

Findings from code (`NotePage.tsx` Speakers, `components/more.tsx` SpeakerField, working tree):

- The three buttons labelled "Role" are people from the members list shown with the role text where a name is missing. They are choices of person, not a role control. The panel shows name plus role as grey text, so no two choices share a label.
- The page already has `This is me`, `Someone else`, `Play sample`, a Recorder row, `Confirm names`, `Cancel` and a "Change names" entry. The panel reuses these verbs.
- No merge exists in the code. It needs a new action (re-point lines of speaker B to speaker A). That is a build item, flagged in the board.

Panel design in one list (board frames 1 to 5):

- Opens from the amber "2 speakers not matched" chip and from a speaker name in the transcript. The note stays readable on the left.
- Header: crumb `Weekly sync / Speakers`, menu, Close. Title "Who spoke?", progress bar, "2 of 4 matched".
- Card: avatar S1, "14 lines, 8 min", chip Matched or Not matched, quote, Play 10 s, ChoiceRow "Who is this?".
- Picker: search, This is me (top), people with role in grey, Someone else (type a name), Same person as another speaker.
- Footer: one primary, Confirm names. Cancel is a ghost button.
- Keys: J and K between speakers, Enter picks the first match, Esc closes the picker and then the panel.
- Phone 390: full-height sheet, 44 px rows, Confirm names pinned and full width.
- Undo: merge shows "Speaker 4 merged into Speaker 3, Undo" (6 s, Ctrl Z). Confirm shows the same toast.

Panel against page: the owner asked for a panel. Notion, Asana and ClickUp support keeping the source visible, and here the transcript is the proof, so the panel wins over a page step.

## What I could not verify

- Walbox: the preview page returned only its title on three fetches, with no linked files or sub-pages. No Walbox claim above rests on it. Walbox's own panel and speaker behaviour is not verified.
- Linear: `/docs/project-documents` returned 404 on direct fetch. Delete and restore of a document: not covered by the page I read (not verified).
- Notion: Esc, click outside and autosave in peek mode, not stated on the help page. Peek defaults came from the help page. Speaker editing after creation: not stated.
- Otter: the official help article URL I tried returned 403. All Otter detail is third party, so treat as not verified.
- Fireflies `guide.fireflies.ai/articles/...` variants returned 404. The `/hc/en-us/` article loaded. Merge: not mentioned there.
- Grain: the first Grain URL I tried returned 404. The other Grain article was read through search results, not opened directly.
- ClickUp and Asana pages: only search snippets and a feedback board. Autosave and Esc not verified.
- Zoom and Google Meet recap speaker editing: nothing found.
- Boards were rendered in the browser pane at 1440 and checked by eye. The phone frames were checked at 390 inside the board, not on a real phone. `support.js` is not in this folder, so I made the boards self-contained.
