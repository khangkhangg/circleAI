import { describe, expect, test } from 'bun:test'
import { errorsCsv } from './errorsCsv'

describe('errorsCsv', () => {
  test('cuts formula starters and doubles quotes', () => {
    expect(errorsCsv([{ row: 3, reason: '=HYPERLINK("x")' }])).toBe('Row,Reason\r\n3,"HYPERLINK(""x"")"')
  })
  test('has only the header when nothing failed', () => {
    expect(errorsCsv([])).toBe('Row,Reason')
  })

  test('adds a kind column when warnings exist', () => {
    expect(errorsCsv([{ row: 2, reason: 'x' }], [{ row: 3, reason: 'y' }])).toBe('Row,Reason,Kind\r\n2,"x",error\r\n3,"y",warning')
  })
})
