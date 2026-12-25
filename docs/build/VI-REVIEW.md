# Vietnamese review (machine-assisted)

No native speaker has read `vi.ts` yet. This file is a first sweep by a script and a reader, so every proposal below needs the native reviewer's yes or no. `vi.ts` was not edited.

Checked: 4,044 lines of `base/apps/web/src/features/circleai/vi.ts`. Tests: `viQuality.test.ts`. Known offenders: `viQualityAllowlist.txt` (shrink only).

## Counts by issue type

| Check | Offenders |
| --- | --- |
| Placeholder mismatch | 0 |
| Unicode not NFC | 0 |
| Missing diacritics (small word list) | 0 |
| Leading, trailing or doubled spaces that do not mirror the English key | 0 |
| English day, month, ordinal or number words left in a value | 0 |
| Untranslated (value equals key) | 6 |
| Capital letters inside a sentence (sentence case) | 49 |
| Value longer than 2.2 times the English key | 12 |
| Glossary conflicts | 4 (see below) |

Notes on the checks:
- Padding that the English key also has (fragments like ` from {n1}`) is allowed, because the app glues those pieces together.
- A capital word is not flagged when it is an acronym, a product name in the keep list, a keyboard key, a word after a colon, an arrow or a dot, a quoted word, or the name of a short UI label (for example "Hộp thư").
- The 6 untranslated values: Chat, Bucket, App:, Client secret, Email A-Z, Authorization. Brand and key names are in a small allowlist inside the test.
- The 12 length offenders are short English keys with a normal Vietnamese phrase (for example "No lead" to "Chưa có trưởng nhóm"). They are only an overflow risk on narrow chips and tabs, not errors.
- Most sentence-case hits are product names the keep list does not know (Easy DKIM, Power-Up, Queue Worker) and English menu names inside Vietnamese sentences ("Home Screen", "Add to Home Screen").

## Glossary

Counts are values of keys that contain the English term. A phrase counted twice (for example "cột mốc" also contains "mốc") is not a conflict.

| English | Vietnamese in use | Verdict | Proposed standard |
| --- | --- | --- | --- |
| task | công việc 147, nhiệm vụ 137, việc (short form), tác vụ 1 | CONFLICT | công việc |
| key result | kết quả chính 35, kết quả then chốt 7 | CONFLICT | kết quả chính |
| go / no-go | "Đi hay không đi", "Ký không đi" (word for word) | Stiff, not a count conflict | see fixes below |
| sign-off | ký duyệt, đã ký, ký, duyệt | Mixed forms | ký duyệt for the noun, "đã ký" for the status |
| record | bản ghi 57, ghi âm 40, bản ghi âm 24 | One English word, two meanings (data record and recording) | keep both, but never use "bản ghi" for a recording |
| issue (imported) | vấn đề | Wrong sense | keep "issue", or "đầu việc" |
| project | dự án | consistent | dự án |
| milestone | cột mốc | consistent | cột mốc |
| release | phát hành, bản phát hành | consistent (area name vs noun) | Phát hành, bản phát hành |
| capacity | sức chứa | consistent | sức chứa |
| workload | khối lượng việc | consistent | khối lượng việc |
| objective | mục tiêu | consistent | mục tiêu |
| check-in | cập nhật, lượt cập nhật, cập nhật định kỳ | close, three forms | lượt cập nhật |
| rebalance | cân bằng lại | consistent | cân bằng lại |
| inbox | hộp thư | consistent | hộp thư |
| decision | quyết định | consistent | quyết định |
| scope | phạm vi | consistent | phạm vi |
| signer | người ký | consistent | người ký |
| blocked | bị chặn | consistent | bị chặn |
| overdue | quá hạn | consistent | quá hạn |
| test plan | kế hoạch kiểm thử | consistent | kế hoạch kiểm thử |
| bug | lỗi 9, bug 1 | nearly consistent | lỗi |
| requirement | yêu cầu | consistent | yêu cầu |
| quality kit | no key found | n/a | n/a |

The "task" split is the big one. About 137 strings say "nhiệm vụ" and the nav name "Tasks" is used in Import and Plans strings. Work, My tasks and the item pages say "công việc" or only "Việc".

## Top 40 proposed fixes

Format is `English key => proposed Vietnamese`. The first 22 follow the glossary, the rest are register or word-for-word problems.

```
{count} task in scope => {count} công việc trong phạm vi
{count} tasks in scope => {count} công việc trong phạm vi
Task created => Đã tạo công việc
Task fields => Trường công việc
Tasks assigned to me => Công việc giao cho tôi
Unlimited tasks, pages and members => Không giới hạn công việc, trang và thành viên
Tasks, docs, chat and mail => Công việc, tài liệu, chat và thư
Import projects and their tasks into Tasks. => Nhập dự án và công việc của chúng vào Công việc.
Import teams and their issues into Tasks. => Nhập nhóm và các issue của chúng vào Công việc.
Import boards and their cards into Tasks. => Nhập bảng và các thẻ của chúng vào Công việc.
Reading issues from Linear... => Đang đọc issue từ Linear...
My tasks => Công việc của tôi
Parents => Công việc cha
Tasks other people assign to you show here. => Công việc người khác giao cho bạn sẽ hiện ở đây.
Assignments and mentions appear here. => Công việc được giao và lượt nhắc tên sẽ hiện ở đây.
A task counts when its milestone is picked. One milestone belongs to one release. => Công việc được tính khi cột mốc của nó được chọn. Mỗi cột mốc chỉ thuộc một bản phát hành.
Add a key result => Thêm kết quả chính
Clear key result => Bỏ kết quả chính
For key result: {name} => Cho kết quả chính: {name}
No key results to look back on yet. => Chưa có kết quả chính nào để nhìn lại.
Final finding: no key results to look back on yet. => Kết luận cuối: chưa có kết quả chính nào để nhìn lại.
No key results owned in this range. => Không có kết quả chính nào thuộc khoảng này.
Go or no-go => Đi tiếp hay dừng
Signed no-go => Đã ký dừng
Sign no-go => Ký dừng
Record no-go => Ghi quyết định dừng
Record go needs all {n} sign-offs. Record no-go needs 1. => Muốn đi tiếp, cần đủ {n} chữ ký. Muốn dừng, chỉ cần 1.
Please wait... => Chờ một chút...
This is taking longer than usual. => Lần này lâu hơn mọi khi.
Blocker is due after the task it blocks => Việc chặn đến hạn muộn hơn công việc nó đang chặn
Expected ROI is value minus cost, over cost. Both numbers were typed, so this is a plan. => ROI kỳ vọng là giá trị trừ chi phí, chia cho chi phí. Cả hai số đều do bạn nhập nên đây chỉ là kế hoạch.
The owner cannot leave. => Chủ sở hữu không thể rời không gian làm việc.
Deleting cancels the subscription at once, with no refund for the rest of the billing period. => Xóa sẽ hủy gói đăng ký ngay và không hoàn tiền cho phần còn lại của kỳ thanh toán.
Archiving hides the project from Projects and Insights. Nothing is deleted, and you can restore it. => Lưu trữ sẽ ẩn dự án khỏi Dự án và Thông tin chi tiết. Không có gì bị xóa, bạn có thể khôi phục lại.
You can no longer review pull requests in CircleAI until you connect again. => Bạn sẽ không duyệt được pull request trong CircleAI cho đến khi kết nối lại.
Without TLS, only a route of the server admin to a private address is allowed. => Khi không có TLS, chỉ cho phép tuyến do quản trị viên máy chủ đặt, trỏ tới địa chỉ riêng.
Lets another CircleAI instance import this workspace as you see it: tasks, docs, chat and files. => Cho phép một CircleAI khác nhập không gian làm việc này đúng như bạn đang thấy: công việc, tài liệu, chat và tệp.
Unknown statuses went to the first status: {names} => Trạng thái không nhận ra đã được chuyển về trạng thái đầu tiên: {names}
Browser blocked the microphone. Allow it in the address bar, then try again. => Trình duyệt đã chặn micro. Hãy cho phép micro ở thanh địa chỉ rồi thử lại.
```

Items 1 to 22 are one decision, "công việc" for task, and the single decision for "kết quả chính". Items 23 to 27 are word-for-word calques of "go" and "no-go" ("không đi" reads as "not walking"). Items 28 to 40 are register: "Việc" as a bare noun, "người dùng" where the English says "typed" (13 strings use "người dùng" and most should say "bạn"), and a few passive or wordy lines.
The last 3 items are lower confidence. Ask the reviewer first about the go/no-go pair, because it is a screen users read when the release is at stake.

## Strings still missing

The `t()` and `tn()` calls with a literal text were read in each area and looked up in `vi`.

| Area | Files | Calls | Missing |
| --- | --- | --- | --- |
| Workload | 13 | 134 | 0 |
| Release scope (`release/ReleaseScope.tsx`) | 1 | 38 | 0 |
| Calendar | 1 | 14 | 0 |
| Import | 3 | 23 | 0 |
| Billing | 2 | 36 | 0 |

Calls built from a variable or a template with `${}` cannot be read by a text search, so they are not covered. `vi.coverage.test.ts` already guards the literal ones in the other screens.

## How to use the allowlist

1. Fix a string in `vi.ts`.
2. Delete its line from `viQualityAllowlist.txt`, or the test fails because the list must only shrink.
3. To print a fresh list, run `VI_QUALITY_WRITE=1 bun test src/features/circleai/viQuality.test.ts`.
