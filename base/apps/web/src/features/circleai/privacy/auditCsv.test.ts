import { expect, test } from 'bun:test'
import { auditCsv } from './auditCsv'

test('the audit CSV has a BOM and keeps a task title from running as a formula', () => {
  const csv = auditCsv([{ at: '2026-12-26', who: 'Maya', what: '=HYPERLINK("http://x")' }])
  expect(csv).toBe('\ufeffWhen,Who,What\r\n"2026-12-26","Maya","\'=HYPERLINK(""http://x"")"')
})

test('the audit CSV keeps Vietnamese and commas in one cell', () => {
  expect(auditCsv([{ at: 'a', who: 'Nguyễn', what: 'Xoá, rồi khôi phục' }])).toContain('"Nguyễn","Xoá, rồi khôi phục"')
})

test('every formula starter, tab and carriage return is neutralised in all columns', () => {
  const csv = auditCsv([{ at: '+SUM(1)', who: '@a', what: '\tb' }, { at: '-x', who: '\rc', what: '=d' }])
  for (const bad of ['"+SUM(1)"', '"@a"', '"\tb"', '"-x"', '"\rc"', '"=d"']) expect(csv).not.toContain(bad)
  expect(csv).toContain(`"'+SUM(1)","'@a","'\tb"`)
  expect(csv.charCodeAt(0)).toBe(0xfeff)
})
