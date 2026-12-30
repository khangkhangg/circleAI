# Vietnamese audit, 30 Dec 2026

Status: NEEDS NATIVE REVIEW by the owner. Every Vietnamese line below is a machine proposal. Nothing here is in `vi.ts`. Nothing was committed.

How it was done: a script (TypeScript parser) read every `t('...')` and `tn(count, one, other)` call in `apps/web/src` (circleai, chat, docs, settings, shell) and compared the English text with the keys in `features/circleai/vi.ts`. This is the only dictionary. `t` comes from `features/circleai/i18n.ts`: the English text is the key, a missing key shows English.

## Counts

| Item | Count |
| --- | --- |
| Distinct `t()`/`tn()` keys scanned (literal text) | 4,308 |
| Keys in `vi.ts` | 4,704 |
| Scanned keys with no Vietnamese line | 17 (3 real, 14 are codes, names or examples) |
| `t()` calls with a non-literal key (e.g. `t(item.label)`), not counted above | 157 (sampled, label literals all have a line) |
| `vi.ts` keys no code uses any more (dead lines, harmless) | 413 |
| Placeholder `{n1}` mismatches (missing, extra or renamed) | 0 |
| Vietnamese lines still holding English | 1 |
| Lines more than 1.5 times the English length (key of 12+ chars) | 115 (about 40 matter, see section 2) |
| Term families with inconsistent Vietnamese | 8 |
| Ellipsis style mixes (`…` in English, `...` in Vietnamese or the reverse) | 62 |
| User-visible English text NOT wrapped in `t()` at all (JSX text, `title`, `aria-label`, `placeholder`, `label`), excluding the dev `preview/` gallery | 347 distinct strings in 49 files |

The biggest gap is not a missing `vi.ts` key. It is text that never goes through `t()`: 347 strings, almost all in `features/docs` (database views, filters, sorts, forms, relations, Notion, Obsidian and CSV import, trash, teamspaces). A Vietnamese user sees these in English today. Fix: wrap each in `t()`, then paste the lines from section 1b.

---

## 1a. Keys used in code with no Vietnamese line (ready to paste)

Real gaps (3), most visible first:

```ts
'Delete this message?': 'Xóa tin nhắn này?',
'Move to…': 'Chuyển đến…',
'Page or database…': 'Trang hoặc cơ sở dữ liệu…',
'is': 'là',
```

Notes: `features/chat/.../useMessageActions.ts` has "Delete this message?". `DocEditor.tsx` has "Move to…" and "Page or database…". `components/work.tsx` has the filter word "is" (reads "{field} is {value}"); "là" fits "Trạng thái là Đang làm". Check the word order in the filter row.

Not real gaps (the English is right for Vietnamese users, no line needed unless you want it): "Ctrl Enter", "Ctrl K", "http://127.0.0.1:11434/v1", "CircleAI <hello@example.com>", "first@ (ann@)", "first.last@ (ann.lee@)", "flast@ (alee@)", "Ann Lee", "US", "EU", "arn:aws:sns:…", "PostShiba", "Mailgun". Optional: 'Ann Lee': 'Nguyễn Văn An' (an example name in a placeholder).

Lines where the Vietnamese is the same as the English by design (keep): Enter, Email, Resend, Gemini, Bucket, Emoji, Client ID, Party Parrot, Sprint, Authorization, Trello Auth, `{done}/{total}`, `{name} ({saved})`. Candidates to translate: 'Client secret' => 'Khóa bí mật của ứng dụng', 'Email A–Z' => 'Email A–Z' (fine), 'Ctrl/⌘ + Enter' (fine).

## 1b. Text not wrapped in `t()` (wrap first, then paste)

Where it lives, most visible first (count of strings): docs database toolbar and menus (ColumnHeaderMenu 28, DatabaseForm 26, RelationConfig 21, ButtonConfigDialog 12, FilterBar 12, RowPeek 12, ViewToolbar 12, AdvancedFilter 10, DatabaseBoard 9, SortPopover 9, CellEditor 8, CsvImport 7, DatabaseTimeline 6, DatabaseCalendar 5, ViewTabs 5, DatabaseGallery 4, DatabaseSurface 4, FormulaDialog 4, PropertyList 4), DocTree 23 (sidebar), DocEditor 11, DocsPage 4, MoveToDialog 3, import screens (NotionImportPane 27, ObsidianImportPane 26, ObsidianImportChooser 7, ImportParts 6, ImportTreePicker 6, ImportDestinationFields 5, NotionImportChooser 4, CsvImportPane 2), trash (PageTrashPreview 7, PageTrashPane 4), CoverSourcePanel 5, CoverBanner 3, ThreadCard 4, plus chat ConversationView 3, MessageBody 2, settings CustomPagesPage, and a few more.

Several are split across JSX pieces (for example "Compress" / "(macOS) or" / "Compress to ZIP file"). Join each sentence into one key with `{n1}` placeholders before wrapping, or Vietnamese word order breaks. Fragments that must be joined are marked (join).

```ts
// Database column menu
'Property name': 'Tên thuộc tính',
'Edit property': 'Sửa thuộc tính',
'Format': 'Định dạng',
'Number with commas': 'Số có dấu phân cách hàng nghìn',
'Date format': 'Định dạng ngày',
'Relative': 'Tương đối',
'Short (Nov 9, 2026)': 'Ngắn (9 thg 11, 2026)',
'ISO (2026-11-09)': 'ISO (2026-11-09)',
'Time format': 'Định dạng giờ',
'12 hour': '12 giờ',
'24 hour': '24 giờ',
'Edit button…': 'Sửa nút…',
'Edit formula…': 'Sửa công thức…',
'Sort ascending': 'Sắp xếp tăng dần',
'Sort descending': 'Sắp xếp giảm dần',
'Hide': 'Ẩn',
'Insert left': 'Chèn bên trái',
'Insert right': 'Chèn bên phải',
'Delete property': 'Xóa thuộc tính',
'Add a property': 'Thêm thuộc tính',
'Property type': 'Loại thuộc tính',
'Search types': 'Tìm loại',
'Type…': 'Loại…',
'No types': 'Không có loại nào',
'Automatic': 'Tự động',

// Import from Notion
'Import from Notion': 'Nhập từ Notion',
'Connect Notion': 'Kết nối Notion',
'Create a personal access token at': 'Tạo mã truy cập cá nhân tại',
'(it can read everything you can see in Notion). CircleAI keeps it encrypted only until the import finishes.': '(mã này đọc được mọi thứ bạn thấy trong Notion). CircleAI giữ mã ở dạng mã hóa, chỉ đến khi nhập xong.',
'Notion token': 'Mã Notion',
'Scan workspace': 'Quét không gian làm việc',
'Listing every page the token can see. Large workspaces take a minute.': 'Đang liệt kê mọi trang mà mã này thấy được. Không gian lớn mất khoảng một phút.',
'pages imported': 'trang đã nhập',
'failed': 'thất bại',
'You can leave this page; the import continues on the server and new pages appear in the sidebar as they are created.': 'Bạn có thể rời trang này. Việc nhập vẫn chạy trên máy chủ và các trang mới hiện ở thanh bên khi được tạo.',
'Destination:': 'Nơi nhập:',
'Pages imported': 'Trang đã nhập',
'Files imported': 'Tệp đã nhập',
'Pages failed': 'Trang thất bại',
'Conversion notes': 'Ghi chú chuyển đổi',
'Skipped blocks (not supported in CircleAI):': 'Khối bị bỏ qua (CircleAI chưa hỗ trợ):',
'Simplified blocks:': 'Khối đã đơn giản hóa:',
'Failed pages': 'Trang thất bại',
'Choose pages': 'Chọn trang',
'Notion pages': 'Trang Notion',
'This token can see more than 5,000 pages. Only the first 5,000 are listed; import the rest in a later import.': 'Mã này thấy được hơn 5.000 trang. Chỉ 5.000 trang đầu được liệt kê, hãy nhập phần còn lại ở lần sau.',
'Notion returned an incomplete list. Some pages may be missing; scan again later to find them.': 'Notion trả về danh sách chưa đầy đủ. Có thể thiếu một số trang, hãy quét lại sau.',

// Import from Obsidian
'Import from Obsidian': 'Nhập từ Obsidian',
'Upload your vault': 'Tải lên vault của bạn',
'To find the vault folder, open the vault switcher in Obsidian (bottom left) and choose {n1}. Then right-click the folder and choose {n2} (macOS) or {n3} (Windows).': 'Để tìm thư mục vault, mở bộ chuyển vault trong Obsidian (góc dưới bên trái) và chọn {n1}. Sau đó bấm chuột phải vào thư mục và chọn {n2} (macOS) hoặc {n3} (Windows).', // (join)
'Reveal vault in system explorer': 'Hiện vault trong trình quản lý tệp',
'Compress': 'Nén',
'Compress to ZIP file': 'Nén thành tệp ZIP',
'Upload progress': 'Tiến độ tải lên',
'Drop the vault’s .zip file here, or': 'Thả tệp .zip của vault vào đây, hoặc',
'Vault .zip file': 'Tệp .zip của vault',
'Reading “': 'Đang đọc “',
'Checking the archive and listing its notes. Large vaults take a minute.': 'Đang kiểm tra tệp nén và liệt kê các ghi chú. Vault lớn mất khoảng một phút.',
'Choose notes': 'Chọn ghi chú',
'Skipped files:': 'Tệp bị bỏ qua:',
'Vault contents': 'Nội dung vault',
'unresolved': 'chưa xử lý được',
'(kept as text) ·': '(giữ ở dạng văn bản) ·',
'skipped': 'đã bỏ qua',
'Skipped:': 'Đã bỏ qua:',
'Obsidian notes': 'Ghi chú Obsidian',
'Folder': 'Thư mục',

// Import CSV, import parts
'Import CSV': 'Nhập CSV',
'Create a database from a CSV file': 'Tạo cơ sở dữ liệu từ tệp CSV',
'Database name': 'Tên cơ sở dữ liệu',
'Drop a .csv file here (5 MB, 5,000 rows and 100 columns at most), or': 'Thả tệp .csv vào đây (tối đa 5 MB, 5.000 hàng và 100 cột), hoặc',
'First row is the header': 'Hàng đầu là tiêu đề',
'Choose another file': 'Chọn tệp khác',
'Columns': 'Cột',
'and will be left empty': 'và sẽ để trống',
'Adds each row of the file as a new row. Existing rows stay as they are.': 'Thêm từng hàng của tệp thành một hàng mới. Các hàng hiện có giữ nguyên.',
'pages': 'trang',
'Imported pages': 'Trang đã nhập',
'Open imported pages': 'Mở các trang đã nhập',
'and': 'và',
'Filter pages': 'Lọc trang',
'selected': 'đã chọn',
'No pages match “': 'Không có trang nào khớp “',
'Showing the first': 'Đang hiện',
'rows. Filter to narrow the list.': 'hàng đầu tiên. Hãy lọc để thu hẹp danh sách.',
'Import into': 'Nhập vào',
'Inside page': 'Bên trong trang',
'Top level': 'Cấp cao nhất',

// Database form
'Copy form link': 'Sao chép liên kết biểu mẫu',
'Submit another answer': 'Gửi câu trả lời khác',
'Preview: answers are not sent.': 'Xem trước: câu trả lời sẽ không được gửi.',
'This form does not take answers right now.': 'Biểu mẫu này hiện không nhận câu trả lời.',
'required': 'bắt buộc',
'No options yet.': 'Chưa có lựa chọn nào.',
'No people': 'Không có ai',
'Form title': 'Tiêu đề biểu mẫu',
'Form description': 'Mô tả biểu mẫu',
'Description (optional)': 'Mô tả (không bắt buộc)',
'Questions': 'Câu hỏi',
'Add a question: each answer fills that property of a new row.': 'Thêm câu hỏi: mỗi câu trả lời điền vào thuộc tính đó của một hàng mới.',
'Accepting answers': 'Đang nhận câu trả lời',
'Submit button': 'Nút gửi',
'Submit': 'Gửi',
'Thank-you message': 'Lời cảm ơn',
'Your answer was added to the database.': 'Câu trả lời của bạn đã được thêm vào cơ sở dữ liệu.',
'Help text (optional)': 'Văn bản trợ giúp (không bắt buộc)',
'Remove question': 'Xóa câu hỏi',
'Add question': 'Thêm câu hỏi',
'Search properties': 'Tìm thuộc tính',
'Search properties…': 'Tìm thuộc tính…',
'No properties': 'Không có thuộc tính',
'New property': 'Thuộc tính mới',

// Docs sidebar
'No pages inside': 'Bên trong chưa có trang',
'Documents options': 'Tùy chọn tài liệu',
'New page': 'Trang mới',
'Documents': 'Tài liệu',
'Pages unavailable': 'Không có trang để hiện',
'New teamspace': 'Không gian nhóm mới',
'New pages go to this teamspace by default. Move another teamspace to the top to change it.': 'Trang mới mặc định vào không gian nhóm này. Kéo không gian nhóm khác lên đầu để đổi.',
'Add private page': 'Thêm trang riêng tư',
'Delete teamspace': 'Xóa không gian nhóm',
'Teamspace name': 'Tên không gian nhóm',
'Everyone in this workspace can see and edit its pages.': 'Mọi người trong không gian làm việc này đều xem và sửa được các trang của nó.',
'Create teamspace': 'Tạo không gian nhóm',

// Relation and rollup
'Back to the types': 'Quay lại các loại',
'Relation': 'Liên kết dữ liệu',
'Choose a database': 'Chọn cơ sở dữ liệu',
'Limit': 'Giới hạn',
'No limit': 'Không giới hạn',
'Show on': 'Hiện trên',
'Rollup': 'Tổng hợp',
'A rollup shows values of related pages. Add a relation property first.': 'Thuộc tính tổng hợp hiện giá trị của các trang liên quan. Hãy thêm thuộc tính liên kết dữ liệu trước.',
'Choose a relation': 'Chọn liên kết dữ liệu',
'Property': 'Thuộc tính',
'Choose a property': 'Chọn thuộc tính',
'Calculate': 'Tính toán',
'Show original': 'Hiện bản gốc',
'Add rollup': 'Thêm tổng hợp',
'Two-way: edit it from': 'Hai chiều: sửa từ',

// Button property
'Label': 'Nhãn',
'No actions yet.': 'Chưa có thao tác nào.',
'Add action': 'Thêm thao tác',
'Ask before running': 'Hỏi trước khi chạy',
'Confirmation question': 'Câu hỏi xác nhận',
'Close this task?': 'Đóng công việc này?',
'Remove action': 'Xóa thao tác',
'Database': 'Cơ sở dữ liệu',
'Loading properties…': 'Đang tải thuộc tính…',
'Set a property': 'Đặt một thuộc tính',
'Empty (clears it)': 'Trống (xóa giá trị)',

// Filters, sorts, view toolbar
'Remove all filters': 'Xóa mọi bộ lọc',
'Add filter': 'Thêm bộ lọc',
'Property…': 'Thuộc tính…',
'Add advanced filter': 'Thêm bộ lọc nâng cao',
'Operator': 'Phép so sánh',
'Exact date': 'Ngày cụ thể',
'Values': 'Giá trị',
'Search values': 'Tìm giá trị',
'Search…': 'Tìm…',
'Nothing found': 'Không tìm thấy gì',
'No filter rules. The view shows every row.': 'Chưa có quy tắc lọc. Chế độ xem hiện mọi hàng.',
'Where': 'Khi',
'Match': 'Khớp',
'Add filter rule': 'Thêm quy tắc lọc',
'Add filter group': 'Thêm nhóm lọc',
'Filter group': 'Nhóm lọc',
'Filter rule': 'Quy tắc lọc',
'Turn into group': 'Chuyển thành nhóm',
'No sorts. Rows keep their manual order.': 'Chưa có sắp xếp. Các hàng giữ thứ tự thủ công.',
'Sorts': 'Sắp xếp',
'Drag to reorder': 'Kéo để đổi thứ tự',
'Sort property': 'Thuộc tính sắp xếp',
'Sort direction': 'Chiều sắp xếp',
'Remove sort': 'Xóa sắp xếp',
'Sort by': 'Sắp xếp theo',
'Add sort': 'Thêm sắp xếp',
'Delete all sorts': 'Xóa mọi sắp xếp',
'Filter by': 'Lọc theo',
'Search this view': 'Tìm trong chế độ xem này',
'Hide empty groups': 'Ẩn nhóm trống',
'Wrap cells': 'Ngắt dòng trong ô',
'Copy link to view': 'Sao chép liên kết chế độ xem',
'Export view as CSV': 'Xuất chế độ xem ra CSV',
'Merge with CSV': 'Gộp với CSV',
'Sub-group': 'Nhóm con',
'Calendar by': 'Lịch theo',
'Start week on': 'Tuần bắt đầu vào',
'Card properties': 'Thuộc tính thẻ',
'Add a view': 'Thêm chế độ xem',
'Add a new view': 'Thêm chế độ xem mới',
'View types': 'Loại chế độ xem',
'Soon': 'Sắp có',

// Row peek
'Close row': 'Đóng hàng',
'Open as full page': 'Mở dạng toàn trang',
'Previous row (Ctrl/⌘ + Shift + ↑)': 'Hàng trước (Ctrl/⌘ + Shift + ↑)',
'Previous row': 'Hàng trước',
'Next row (Ctrl/⌘ + Shift + ↓)': 'Hàng sau (Ctrl/⌘ + Shift + ↓)',
'Next row': 'Hàng sau',
'Copy link to row': 'Sao chép liên kết hàng',
'Row options': 'Tùy chọn hàng',
'Row': 'Hàng',
'Select all rows': 'Chọn mọi hàng',
'Drag to move': 'Kéo để di chuyển',
'New from a template': 'Mới từ mẫu',
'Selected rows': 'Hàng đã chọn',

// Board, gallery, calendar, timeline
'Choose a property to group by': 'Chọn thuộc tính để nhóm',
'A board groups its cards by a Status, Select, Multi-select or Person property.': 'Bảng nhóm các thẻ theo thuộc tính Trạng thái, Chọn một, Chọn nhiều hoặc Người.',
'Add a Status property': 'Thêm thuộc tính Trạng thái',
'Hide group': 'Ẩn nhóm',
'Show group': 'Hiện nhóm',
'Add a card': 'Thêm thẻ',
'Remove sorts to reorder cards': 'Xóa sắp xếp để đổi thứ tự thẻ',
'Card title': 'Tiêu đề thẻ',
'Cards': 'Thẻ',
'Card preview': 'Xem trước thẻ',
'Card size': 'Cỡ thẻ',
'Fit image': 'Vừa khung ảnh',
'Choose a date property': 'Chọn thuộc tính ngày',
'A calendar places its rows by a Date, Created time or Last edited time property.': 'Lịch đặt các hàng theo thuộc tính Ngày, Thời điểm tạo hoặc Thời điểm sửa gần nhất.',
'Add a Date property': 'Thêm thuộc tính Ngày',
'Calendar range': 'Phạm vi lịch',
'Drag to change the end date': 'Kéo để đổi ngày kết thúc',
'Add a date property to place rows on the timeline.': 'Thêm thuộc tính ngày để đặt các hàng lên dòng thời gian.',
'No date (': 'Không có ngày (',
'Start date': 'Ngày bắt đầu',
'End date': 'Ngày kết thúc',
'Show table': 'Hiện bảng',
'Table properties': 'Thuộc tính bảng',
'Calculations': 'Phép tính',

// Cells, options, formula
'No options': 'Không có lựa chọn',
'Colors': 'Màu',
'Option color': 'Màu lựa chọn',
'Include time': 'Gồm giờ',
'Start time': 'Giờ bắt đầu',
'End time': 'Giờ kết thúc',
'New option': 'Lựa chọn mới',
'Add an option…': 'Thêm lựa chọn…',
'Has text': 'Có văn bản',
'Drop files here or upload them.': 'Thả tệp vào đây hoặc tải lên.',
'without access': 'không có quyền truy cập',
'Some pages are hidden': 'Một số trang bị ẩn',
'Deleted property': 'Thuộc tính đã xóa',
'Formula': 'Công thức',
'Result:': 'Kết quả:',
'Today (the day the row is added)': 'Hôm nay (ngày thêm hàng)',
'Empty': 'Trống',
'Fill in the day the row is added': 'Điền ngày thêm hàng',
'Reset': 'Đặt lại',
'Changes are only visible to you': 'Thay đổi này chỉ mình bạn thấy',
'Template options': 'Tùy chọn mẫu',
'You are editing a template': 'Bạn đang sửa một mẫu',
'Database not found': 'Không tìm thấy cơ sở dữ liệu',
'The database could not load.': 'Không tải được cơ sở dữ liệu.',
'Linked view': 'Chế độ xem liên kết',

// Doc editor, covers, trash, history
'Unlock': 'Mở khóa',
'Add icon': 'Thêm biểu tượng',
'Add cover': 'Thêm ảnh bìa',
'Page title': 'Tiêu đề trang',
'Back to docs': 'Quay lại tài liệu',
'Page path': 'Đường dẫn trang',
'Current space': 'Không gian hiện tại',
'PDF': 'PDF',
'The title, icon or cover was changed somewhere else. Your change is not saved.': 'Tiêu đề, biểu tượng hoặc ảnh bìa đã được đổi ở nơi khác. Thay đổi của bạn chưa được lưu.',
'Reload page': 'Tải lại trang',
'Overwrite': 'Ghi đè',
'Turn into': 'Chuyển thành',
'Change callout icon': 'Đổi biểu tượng ghi chú nổi bật',
'Language': 'Ngôn ngữ',
'Zoom image': 'Phóng to ảnh',
'Page in trash': 'Trang trong thùng rác',
'Version preview': 'Xem trước phiên bản',
'No versions yet': 'Chưa có phiên bản nào',
'Versions': 'Phiên bản',
'Select a page': 'Chọn một trang',
'Create your first page': 'Tạo trang đầu tiên của bạn',
'Create page': 'Tạo trang',
'Back to Docs': 'Quay lại Tài liệu',
'Move to a space, page or database…': 'Chuyển đến không gian, trang hoặc cơ sở dữ liệu…',
'No pages found': 'Không tìm thấy trang nào',
'As a row': 'Làm một hàng',
'Back to the trash': 'Quay lại thùng rác',
'moved this page to Trash': 'đã chuyển trang này vào Thùng rác',
'. It will be permanently deleted': '. Trang sẽ bị xóa vĩnh viễn',
'Restore page': 'Khôi phục trang',
'Page preview': 'Xem trước trang',
'Sub-pages in the trash': 'Trang con trong thùng rác',
'Sub-pages trashed with it': 'Trang con bị bỏ vào thùng rác cùng nó',
'Deleted': 'Đã xóa',
'Search the trash': 'Tìm trong thùng rác',
'Search pages…': 'Tìm trang…',
'Cover image file': 'Tệp ảnh bìa',
'or paste a link': 'hoặc dán liên kết',
'https://… image URL': 'https://… URL ảnh',
'Image URL': 'URL ảnh',
'Use': 'Dùng',
'Save position': 'Lưu vị trí',
'Reposition': 'Đổi vị trí',
'Drag the image to reposition it (arrow keys to fine-tune)': 'Kéo ảnh để đổi vị trí (dùng phím mũi tên để chỉnh nhỏ)',

// Comments, chat, settings
'Text removed': 'Văn bản đã bị xóa',
'Resolved by': 'Giải quyết bởi',
'Del': 'Xóa',
'New comment': 'Bình luận mới',
'You are viewing': 'Bạn đang xem',
'. Join it to send messages.': '. Hãy tham gia để gửi tin nhắn.',
'Drop files to add them to your message': 'Thả tệp để thêm vào tin nhắn của bạn',
'(edited)': '(đã sửa)',
'Sticker was deleted': 'Nhãn dán đã bị xóa',
'replied to a thread': 'đã trả lời một chuỗi',
'Open in full view': 'Mở toàn màn hình',
```

Entities and examples that stay as they are: `&darr;`, `&uarr;`, `&rarr;`, `&larr;`, `&ldquo;`, `&rdquo;` (use real characters or icons), example URLs and emails, `ntn_…`, `us-east-1`, `Esc`, `party_parrot`, `webhook-signature`.

---

## 2. Problems in existing Vietnamese lines

### 2a. Placeholders

0 mismatches. All 4,704 lines have the same `{name}` set as the English key. Keep the check as a unit test.

### 2b. English left in a Vietnamese line

```ts
// 'Deleted file' is itself a key ('Deleted file': 'Tệp đã xóa'). Replace the English inside the quote:
'It frees its storage at once. Tasks, pages and messages that use it show “Deleted file” instead. You cannot undo this.': 'Dung lượng được giải phóng ngay. Công việc, trang và tin nhắn dùng tệp này sẽ hiện “Tệp đã xóa” thay thế. Bạn không hoàn tác được việc này.',
```

Technical terms left in English on purpose (fine): Easy DKIM, MAIL FROM, SES, Stripe, Postmark, Worker, webhook, captcha, ZIP, Markdown, Sev1 to Sev4.

### 2c. Meaning problems found while reading (fix the line)

```ts
'Tasks unavailable': 'Chưa tải được công việc',       // now "Không có nhiệm vụ" = "There are no tasks", wrong meaning
'Task unavailable': 'Công việc không khả dụng',
'Check-in {n1}': 'Lần cập nhật {n1}',                  // now "Lần cập nhật gần nhất {n1}" = "Latest check-in", adds a word
'tasks imported': 'công việc đã nhập',                 // now "Đã nhập nhiệm vụ" (no count context)
'Loading tasks': 'Đang tải công việc…',                // others use … ; keep one style
'Open workload': 'Mở Khối lượng việc',                 // now "Mở khối lượng công việc", match 'Open Workload'
'Open objectives': 'Mở mục tiêu',
'Add existing': 'Thêm mục có sẵn',                     // now adds "nhiệm vụ" the English does not say
'Accept makes a task with the title, description, priority and milestone filled in.': 'Chấp nhận sẽ tạo công việc với tiêu đề, mô tả, mức ưu tiên và cột mốc đã điền sẵn.', // now "Nhận phiếu", button word differs from 'Accept'
'Import teams and their issues into Tasks.': 'Nhập nhóm và các công việc của chúng vào Công việc.', // "issues" was "vấn đề"
'Linking related issues…': 'Đang liên kết các công việc liên quan…',
'Value minus cost, over cost. Typed by': 'Giá trị trừ chi phí, chia cho chi phí. Do người dùng nhập:',
```

Also: "Sub-issue" is "nhiệm vụ con" in about 10 lines but "issue" alone is "vấn đề". Pick one product word (see glossary: "công việc con").

### 2d. Inconsistent terms (8 families)

| Term | What the file uses now | Count | Pick |
| --- | --- | --- | --- |
| Task | nhiệm vụ (135 lines, mostly Settings, Import, Trash, Projects) vs công việc (156, Work, Inbox, Release) vs việc (45, My tasks, Moves) | 3 words | Công việc (short form "việc" only in tight spots) |
| Sub-issue, issue | nhiệm vụ con, vấn đề | 2 words | Công việc con |
| Key result | kết quả chính (41) vs kết quả then chốt (7) | 2 words | Kết quả chính |
| Workload | Khối lượng việc (7) vs khối lượng công việc (1) | 2 forms | Khối lượng việc |
| Release | Phát hành (16, as noun) vs Bản phát hành (10) | 2 forms | Bản phát hành (noun), Phát hành (verb, menu) |
| Ticket | phiếu (13) vs yêu cầu (1, "file requests") | 2 words | Phiếu |
| Owner of an item | chủ sở hữu (key results, objectives) vs người phụ trách (tasks, risks) | 2 words | Người phụ trách (item), Chủ sở hữu (workspace only) |
| Workspace | Không gian làm việc (long) vs Không gian (10) | 2 forms | Không gian làm việc, short form "Không gian" only in headers under 16 characters |

Project (dự án) and Milestone (cột mốc) and Objective (mục tiêu) are consistent. Examples of the Task split, same screen group:

- Settings: "Task created" => "Đã tạo nhiệm vụ"
- Work page: "Untitled task" => "Công việc chưa đặt tên"
- Work page: "Copied task link" => "Đã sao chép liên kết công việc"

About 135 lines would change for Task. Do it with one find and replace over `vi.ts` values after the owner agrees, then run the tests.

### 2e. Punctuation

62 lines mix the ellipsis character. English `…` with Vietnamese `...` (for example "Loading channels…", "Loading API tokens…", "Loading blocked people…", "Loading emoji…", "Loading…") and the reverse. Use `…` everywhere. Four lines add `...` where the English has none. Quote marks mix " and “ ”: use “ ”.

### 2f. Length more than 1.5 times the English (layout risk)

115 lines pass the ratio, most are fine because the English key is very short. These can break a narrow control (button, tab, chip, table header, 160 px search box). Test at 375 px, 768 px and 1100 px, and shorten these:

| English | Now (chars) | Shorter proposal |
| --- | --- | --- |
| Severity maps to | Mức độ nghiêm trọng ứng với (27) | Mức độ ứng với |
| Severity: {n1} | Mức độ nghiêm trọng: {n1} | Mức độ: {n1} |
| Task priority | Mức ưu tiên của công việc | Ưu tiên |
| Proposed task(s) | Công việc được đề xuất | Việc đề xuất |
| Task or change | Công việc hoặc thay đổi | Việc hoặc thay đổi |
| Name the voices | Đặt tên cho các giọng nói | Đặt tên giọng nói |
| Last change read | Lần đọc thay đổi gần nhất | Đã đọc đến |
| Workspace pages | Các trang của không gian làm việc | Trang của không gian |
| Owners and admins / Owner and admins | Chủ sở hữu và quản trị viên | Chủ và quản trị |
| Privacy and data | Quyền riêng tư và dữ liệu | Riêng tư và dữ liệu |
| Private to you | Riêng tư, chỉ mình bạn | Chỉ mình bạn |
| Speech to text | Chuyển giọng nói thành văn bản | Giọng nói sang văn bản |
| Check-in due (No check-ins due) | Không có lượt cập nhật nào đến hạn | Không có cập nhật đến hạn |
| Mark all done | Đánh dấu tất cả là xong | Đánh dấu xong hết |
| Delete clips too | Xóa cả các đoạn minh chứng | Xóa cả đoạn trích |
| Completed tasks | Công việc đã hoàn thành | Việc đã xong |
| Leave workspace | Rời không gian làm việc | Rời không gian |
| New workspace | Không gian làm việc mới | Không gian mới |
| Workspace owner | Chủ sở hữu không gian làm việc | Chủ không gian |
| Loading sessions… | Đang tải phiên đăng nhập... | Đang tải phiên… |
| Copy link for members | Sao chép liên kết cho thành viên | Sao chép liên kết |
| Docs teamspace | Không gian nhóm tài liệu | Nhóm tài liệu |
| Move to trash | Chuyển vào thùng rác | Bỏ vào thùng rác |
| Timeline zoom | Thu phóng dòng thời gian | Thu phóng |
| Release actions | Thao tác với bản phát hành | Thao tác bản phát hành |
| Workload views | Chế độ xem khối lượng việc | Chế độ xem |
| Member views | Chế độ xem thành viên | Theo thành viên |
| Moves undone | Đã hoàn tác việc chuyển | Đã hoàn tác |
| Open workload | Mở khối lượng công việc | Mở Khối lượng việc |
| Workspace rename failed. | Không đổi được tên không gian làm việc. | Không đổi được tên. |
| Release scope | Phạm vi bản phát hành | Phạm vi |
| Everyone in the workspace is in it. | Mọi người trong không gian làm việc đều ở trong kênh. | Cả không gian đều ở trong kênh. |

Rule for the file: a button, tab, chip or column header stays within 1.3 times the English. Long help text may go to 1.7 times.

### 2g. Missing diacritics

No line was found without Vietnamese marks (the scan looked at 20 common words and every ASCII-only line over 25 characters). Not proof: a native reader should skim 'Quiet' => 'Im lặng' and the Settings pages.

---

## 3. Proposed glossary (40 terms, one Vietnamese each)

Needs native review. Where the file already agrees with the pick, the count is shown.

| # | English | Vietnamese | Note |
| --- | --- | --- | --- |
| 1 | Project | Dự án | consistent now |
| 2 | Task | Công việc | change 135 "nhiệm vụ" lines; "việc" only in tight spots |
| 3 | Sub-task, sub-issue | Công việc con | replaces "nhiệm vụ con" |
| 4 | Objective | Mục tiêu | consistent |
| 5 | Key result | Kết quả chính | 41 vs 7; "then chốt" is the textbook OKR word, shorter "chính" fits narrow columns. Owner decides |
| 6 | Milestone | Cột mốc | consistent |
| 7 | Release | Bản phát hành | menu item "Phát hành" |
| 8 | Release gate | Cổng phát hành | consistent |
| 9 | Workload | Khối lượng việc | |
| 10 | Capacity | Sức chứa | |
| 11 | Ticket | Phiếu | |
| 12 | Inbox | Hộp thư | |
| 13 | Workspace | Không gian làm việc | short "Không gian" under 16 characters |
| 14 | Team | Nhóm | |
| 15 | Teamspace | Không gian nhóm | |
| 16 | Member | Thành viên | |
| 17 | Guest | Khách | |
| 18 | Owner (of an item) | Người phụ trách | |
| 19 | Owner (of the workspace) | Chủ sở hữu | |
| 20 | Admin | Quản trị viên | |
| 21 | Assignee | Người được giao | |
| 22 | Status | Trạng thái | |
| 23 | Priority | Mức ưu tiên | |
| 24 | Cycle | Chu kỳ | |
| 25 | Roadmap | Lộ trình | |
| 26 | Timeline | Dòng thời gian | |
| 27 | Board | Bảng | |
| 28 | View | Chế độ xem | |
| 29 | Filter | Bộ lọc | |
| 30 | Label | Nhãn | |
| 31 | Comment | Bình luận | |
| 32 | Check-in | Lần cập nhật | |
| 33 | At risk | Có rủi ro | |
| 34 | On track | Đúng tiến độ | |
| 35 | Risk | Rủi ro | |
| 36 | Decision | Quyết định | |
| 37 | Dependency | Phụ thuộc | |
| 38 | Docs | Tài liệu | |
| 39 | Page | Trang | |
| 40 | Database / Property | Cơ sở dữ liệu / Thuộc tính | |

Also settle (not counted above): Trash = Thùng rác, Archive = Lưu trữ, Delete = Xóa, Cancel = Hủy, Save = Lưu, Meeting note = Ghi chép cuộc họp, Integration = Tích hợp, Notification = Thông báo, Webhook stays English.

## 4. Suggested order of work

1. Paste the four lines in 1a, fix the single English left in 2b, and the meaning fixes in 2c.
2. Wrap the 347 strings in 1b in `t()` (start with DocTree, DocEditor, FilterBar, ViewToolbar, then the import panes), then paste the 1b lines.
3. After the owner picks the glossary, run one find and replace for the Task family and the other 7 families.
4. Replace `...` with `…` in `vi.ts` values.
5. Shorten the long lines in 2f and check at 375 px, 768 px and 1100 px.
6. Add two unit tests: every `t('literal')` in code has a key in `vi.ts`, and each `{name}` set matches.

Scripts used live in the session scratchpad only, no repo file was changed except this one.
