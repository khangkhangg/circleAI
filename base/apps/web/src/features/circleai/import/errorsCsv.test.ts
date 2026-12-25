import { describe, expect, test } from 'bun:test'
import { errorsCsv } from './errorsCsv'

const BOM = '\ufeff'

describe('errorsCsv', () => {
  test('starts with a UTF-8 BOM so Excel reads Vietnamese', () => {
    expect(errorsCsv([{ row: 2, reason: 'Thiếu tên' }])).toBe(`${BOM}Row,Reason\r\n2,"Thiếu tên"`)
  })

  test('neutralises formula starters with a quote and keeps the text', () => {
    expect(errorsCsv([{ row: 3, reason: '=HYPERLINK("x")' }])).toBe(`${BOM}Row,Reason\r\n3,"'=HYPERLINK(""x"")"`)
    expect(errorsCsv([{ row: 4, reason: '@SUM(A1)' }])).toContain(`"'@SUM(A1)"`)
  })

  test('keeps a legitimate leading minus or plus', () => {
    expect(errorsCsv([{ row: 5, reason: '-' }, { row: 6, reason: '+ extra' }])).toContain(`5,"'-"`)
    expect(errorsCsv([{ row: 5, reason: '-12.5' }, { row: 6, reason: '+84' }])).toContain('5,"-12.5"\r\n6,"+84"')
    expect(errorsCsv([{ row: 6, reason: '- not a number' }])).toContain(`"'- not a number"`)
  })

  test('has only the header when nothing failed', () => {
    expect(errorsCsv([])).toBe(`${BOM}Row,Reason`)
  })

  test('adds a kind column when warnings exist', () => {
    expect(errorsCsv([{ row: 2, reason: 'x' }], [{ row: 3, reason: 'y' }])).toBe(`${BOM}Row,Reason,Kind\r\n2,"x",error\r\n3,"y",warning`)
  })
})
