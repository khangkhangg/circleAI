# Vietnamese pass on new vi.ts lines, 31 Dec

Scope: every `vi.ts` line added or changed since `HEAD~12` (about 545 lines: sub-task rename, Docs strings, Alignment v2, Projects header, Insights, Inbox, Home). I read each line, then ran scripts for English left in values, length at buttons, and `{placeholders}`.

## Result

The block was mostly clean. 4 values changed. All `{placeholders}` match their keys. Every `t()` and `tn()` key in the Alignment files, `InsightsPage`, both `HomePage` and `InboxPage`, and `DocEditor` has a `vi.ts` line (0 missing). `vi.coverage.test.ts` passes.

## Changed

| Key | English | Old | New | Reason |
| --- | --- | --- | --- | --- |
| `{name} now serves {parent}.` | `{name} now serves {parent}.` | `{name} nay phục vụ {parent}.` | `{name} giờ phục vụ {parent}.` | "nay" is stiff written Vietnamese. The nearby lines say "giờ là". |
| `The owner, admins and the project's lead` | same | `... và trưởng dự án` | `... và người phụ trách dự án` | Glossary: a lead is "người phụ trách". |
| `Only the project lead decides a milestone date.` | same | `Chỉ trưởng dự án quyết định ...` | `Chỉ người phụ trách dự án quyết định ...` | Same rule. |
| `You can decide as project lead.` | same | `... với tư cách trưởng dự án.` | `... với tư cách người phụ trách dự án.` | Same rule. |

## Tests added in `viQuality.test.ts`

- No "nay" as a verb marker (only "hôm nay", "ngày nay", "đến nay").
- Lead wording now also bans "trưởng dự án", not only "trưởng nhóm".
- Trash is always "thùng rác" (no "giỏ rác", "sọt rác", "thùng xóa").
- Sub-task keys never keep "sub", "task" or "tác vụ con" in the value.
- Every key keeps the same count of each `{placeholder}` (the old test only compared the set).

## Seen and left alone

| Key | Value | Note |
| --- | --- | --- |
| `Where` | `Khi` | Short filter word. "Trong đó" may read better. Needs a native reader. |
| `Hover a node to light its path. Click opens the panel.` | uses "ô" for node | "ô" can also mean cell. Needs a native reader. |
| `Clear leads` | `Bỏ chọn người phụ trách` (24 chars vs 11) | Over 1.5x, but it sits in a wide popover. Fits. |
| `Leads` | `Người phụ trách` (15 vs 5) | Filter chip label. Fits at 1024. Check at 390. |
| `Video`, `Callout`, `Check List`, `Bullet List` | longer than English | Slash menu rows, wide. Fine. |

## Owner decisions still open (not changed)

1. Task word: "nhiệm vụ" or "công việc". The file has about 149 lines with "nhiệm vụ" and 143 with "công việc". In the new block, 23 lines say "nhiệm vụ" (all in the sub-task, import and trash lines) and 9 say "công việc" (Moved to trash, Loading tasks, Tasks unavailable, Accept makes a task).
2. Sub-task word: short labels say "việc con" or "Công việc con" (Add sub-task, Sub-tasks, `{done}/{total}`), long sentences say "nhiệm vụ con". This follows decision 1. The glossary pick is "công việc con", short "việc con".
3. Owner: "Phụ trách" (lines 280, 3856, 4620: `Owner`, `Owner {name}`) against "Chủ sở hữu" (lines 364, 640, 1171, 1173, 3422, 3445, 3446, 3574, 3877, 3980, 3981, 4264, 4369). Roles, not one word.
4. "Where" in database filters: "Khi" or "Trong đó".
5. Alignment map node: "ô" or "thẻ".
