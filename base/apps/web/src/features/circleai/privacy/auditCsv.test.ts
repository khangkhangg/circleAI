import { expect, test } from 'bun:test'
import { auditCsv } from './auditCsv'

test('the audit CSV has a BOM and keeps a task title from running as a formula', () => {
  const csv = auditCsv([{ at: '2026-12-26', who: 'Maya', what: '=HYPERLINK("http://x")' }])
  expect(csv).toBe('\ufeffWhen,Who,What\r\n"2026-12-26","Maya","\'=HYPERLINK(""http://x"")"')
})

test('the audit CSV keeps Vietnamese and commas in one cell', () => {
  expect(auditCsv([{ at: 'a', who: 'Nguyễn', what: 'Xoá, rồi khôi phục' }])).toContain('"Nguyễn","Xoá, rồi khôi phục"')
})
