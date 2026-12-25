# Review: key result panel, property block, csv import, calendar feed, backup (25 Dec 2026, 15:25)

Read-only review. Line numbers are approximate (files were read once while others were editing).
Counts: High 1, Medium 8, Low 12.

## High

1. ObjectivesPage.tsx:83 and :92. Check-in value is cleaned with `replace(/[$,%\s]/g, '')`, so "1,5" (decimal comma, Vietnamese) is sent as 15, and "1.000" becomes 1. Member types 1,5 in the composer: the stored actual is 15 and the ring jumps. Fix: parse by locale (or reject a lone comma) and show the parsed number before saving.

## Medium

2. calendar_feed.py:154-160 (feed), :104-110 (refresh), api.py:127. The feed serves the stored copy with no membership check, and nothing deletes `calendar_tokens` when a member leaves (no other code touches the table). The copy is refreshed only when the person signs in. A removed contractor keeps seeing task, milestone and launch titles through the old URL. Fix: delete tokens on member or project removal, or join workspace membership inside `feed()`.
3. KeyResultPanel.tsx:392-394. `sent.current = text` is set before `save.mutate`, and is never reset on error. After a failed PATCH the same edit cannot be re-sent, and the draft (title, fields) now shows the failed value. Fix: reset `sent.current` and restore `draftRef` in `onError`.
4. KeyResultPanel.tsx:389. Every field edit sends the whole body (owner, due, tag, project, target...). Two people editing different fields overwrite each other from a stale draft. Fix: send only the changed field.
5. PropertyRow.tsx:49-53 and :65-69. `valueRef` points to the button, which is not mounted while editing, so `valueRef.current?.focus()` does nothing. After Enter or Escape focus drops to the body for keyboard users. Also `finish(true)` (:36-39) always shows "Saved", even when nothing changed or the value was invalid or the PATCH fails. Fix: focus in an effect after `editing` turns false, and show Saved only after a real change succeeds.
6. SegmentedControl.tsx:48-56. The thumb is drawn always, at index `max(found, 0)`. With no value (check-in confidence starts as '') the first option "On track" looks selected but nothing is sent. Fix: hide the thumb when `found < 0`.
7. ItemPage.tsx:399-406 (labels row). `LabelPicker` has no `disabled` prop (TaskLabels.tsx:109), so a guest can open it and send label changes; `set` swallows the error (`.catch(quiet)`, :298). Other rows pass `disabled={guest}`. Fix: add `disabled` to LabelPicker and pass `guest`.
8. ItemPage.tsx:381-383. Owner picker sends `assignee_ids: [id]`, which drops every other assignee of a multi-assignee task; the row only shows the first. Fix: keep the other ids, or label the row "Assignees".
9. csv_import.py:148, :164-170, :176. The dedupe hash is the whole row, so two identical rows in one file (for example "Weekly review" lines) become one task, and the second is counted as skipped. Claims are committed before tasks are created and are removed only on handled failures, so a crash or timeout during the 5,000-row run leaves rows claimed forever and a rerun skips them. Fix: include the row number in the hash for in-file repeats, and treat claims with `task_id IS NULL` older than a few minutes as free.
10. csv_import.py:36, :85-90. Date formats try `%d/%m/%Y` before `%m/%d/%Y`, so a US export "03/04/2025" silently becomes 3 April. Fix: detect the order from the whole column (any part above 12) and warn when ambiguous.

## Low

11. useDeferredDelete.tsx:30-34 and UndoBody (undoToast.tsx:20-22). If the toast unmounts without Undo or timeout (global `toast.dismiss()`, Toaster unmount), the timer is cleared and the row stays hidden but unsent until pagehide or unmount. `undo` has no guard if `flush` already ran, so a click in that window un-hides a row that was deleted. Fix: flush in the UndoBody cleanup when not undone, and return early in `undo` when `pending` lacks the id. Verified OK: double send (flush deletes from `pending` first), Undo followed by `onDone` (no-op), two ids at once (separate map entries), refusal restore (`mark(id,false)` plus useSave error toast).
12. NumberStepper.tsx:28-30, :49-52. Arrow keys call `bump` from the prop `value`, so typed text in `draft` is thrown away. Invalid text (comma, empty, Infinity) reverts silently. Fix: bump from the parsed draft; set `aria-invalid` on bad text.
13. SearchPicker.tsx:86-91 vs :107-110. Selecting an item calls `setOpen(false)` directly, which skips the query reset in Popover `onOpenChange`; reopening shows the old typed query and a filtered list. Fix: reset the query inside `setOpen`.
14. ItemPage.tsx:76. `Field` shows `options[0]` ("No milestone") when the real value is not among the options (archived milestone, parent outside the list). No same-value check in `Field`/`picker` onPick (:345-359), so picking the current value still sends a PATCH. KitFields.tsx:79-81 has the same.
15. KeyResultPanel.tsx:423. `navigator.clipboard.writeText` is undefined on plain http (the Pi) and throws on click; there is no catch and no "copied" feedback.
16. KeyResultPanel.tsx:412. `event.key.toLowerCase()` throws on autofill keydown events where `key` is undefined.
17. KeyResultPanel.tsx:386-389. Client check uses `Number()`, so "0x10", "1e999" and "Infinity" pass and the raw string goes to the server; the composer (:177-193) has no numeric check at all (server error only).
18. KeyResultPanel.tsx:508. The visible title `h2` is `aria-hidden` for editors, so the panel has no heading for screen readers. PropertyRow's "Saved" (`role=status`) is inserted together with its text, which many screen readers do not announce.
19. privacy.py:~185 (audit-log.csv): `what` and `actor_id` are written without the formula guard that ask.py:203 and intake.py:651 use. Fix: reuse `safe`. (ask.py's guard misses tab and CR; intake's covers them.)
20. backup.py:84-89. Backup files and manifests are created with default 0644 and hold the whole database. Fix: `os.chmod(final, 0o600)` or set umask. The admin list route (api.py:224-228) shows instance-wide names, sizes and times to any workspace owner or admin (metadata only). The owner-only drill (api.py:230-236) runs a full restore synchronously, so any user who owns a workspace can tie up a request thread if workspace creation is open.
21. csv_import.py:55-58, :132, :105. Delimiter guessed by counting characters in the first line (a quoted comma flips it); only the first 100 members are matched for assignees, and a repeated display name resolves to the first member; non-string values in `mapping` or `status_map` raise a 500.
22. KeyResultPanel.tsx:352-354. While the full history loads, the panel shows the 2 embedded entries and the count jumps to the full number.

## Checked and fine

- Role gating in KeyResultPanel: edit controls need `can_edit`, composer and `C` shortcut need `can_type`, delete only for `can_edit`; csv import refuses guests (csv_import.py:38).
- Query refresh: `useSave` invalidates the `['circleai','planning',workspace]` prefix on settle, which covers history, ring and objective rollup; the optimistic update is rolled back on error.
- Count-up under reduced motion jumps straight to the value.
- Calendar feed: only the SHA-256 is stored, the request line is masked in the log, `Cache-Control: private, no-store`, one 404 for every unknown token, SUMMARY text is escaped per RFC 5545. Constant-time compare is not needed because the lookup is by hash of a 256-bit token.
- Backup: names from manifests go through `Path.with_name`, which rejects separators, so list, prune and restore cannot leave the folder; restore refuses an existing target without `--force` and moves old `-wal` and `-shm` aside.
- csv_import IDOR: assignee, status and label ids come only from the project's own lists; result lookup is scoped by workspace and project; import runs only after `project_open`.
- CSV export formulas: ask.py and intake.py guard; the csv_import.py file has no export.
