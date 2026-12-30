# Vietnamese quality sweep, 30 Dec

Scope: the last ~420 lines of `vi.ts` (lines 4750 to 5170), plus one matching fix at line 594. Checked by reading every line and by a script that compares `{placeholders}` and looks for English words left in values.

Result: the new block was already clean. All `{placeholders}` match their keys. No diacritic mix-ups (`xóa`, `quý`, `tệp` are used one way). 4 values changed.

## Changed

| Key | Old | New | Reason |
| --- | --- | --- | --- |
| `Showing {n1} of {n2} projects for {n3} leads` | `... của {n3} trưởng nhóm` | `... của {n3} người phụ trách` | Lead is decided as "Người phụ trách". |
| `No lead` (line 594) | `Chưa có trưởng nhóm` | `Chưa có người phụ trách` | Same decision. Other lead lines already say it. |
| `moved this page to Trash` | `... vào Thùng rác` | `... vào thùng rác` | Sentence case. Every other line writes "thùng rác" in lowercase. |
| `Include time` | `Gồm giờ` | `Có giờ` | "Gồm" is stiff for a date toggle. |

## Needs the owner or a native speaker

| Term | What the file does now | Question |
| --- | --- | --- |
| Task | `nhiệm vụ` in about 10 older lines (for example 1619, 1623, 1701, 1783, 2008, 2018, 3139) and `công việc` elsewhere | The decided term is `công việc` in long text. Replace all `nhiệm vụ`? Not done, it is outside the new block. |
| Task variants | `Việc con`, `công việc`, `việc` | Confirm where short `việc` is allowed. |
| Backlog | not in the new block | Confirm `Tồn đọng` is used in every Backlog line. |
| Insights | not in the new block | Confirm one word for Insights everywhere. |
| Owner | line 280 `Owner` is `Phụ trách`, other lines use `Chủ sở hữu` | Two different roles or one? |
| Vault | `vault` stays in the Obsidian import text | Keep as the Obsidian product word, or write `kho ghi chú`? |
| Key result | not changed | Owner has not decided `kết quả chính` vs `then chốt`. Left as is. |
