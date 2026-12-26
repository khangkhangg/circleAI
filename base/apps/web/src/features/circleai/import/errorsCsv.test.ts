import { describe, expect, test } from 'bun:test'
import { cell, errorsCsv } from './errorsCsv'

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

describe('cell', () => {
  test.each(['=1+1', '+SUM(A1)', '-2+3', '@SUM(A1)', '\tx', '\rx'])('prefixes %j with a quote', (v) => {
    expect(cell(v)).toBe(`"'${v.replace(/"/g, '""')}"`)
  })
  test('quotes commas, quotes and newlines', () => {
    expect(cell('a,b')).toBe('"a,b"')
    expect(cell('say "hi"')).toBe('"say ""hi"""')
    expect(cell('a\nb')).toBe('"a\nb"')
  })
  test('keeps Vietnamese text and real numbers', () => {
    expect(cell('Xoá, rối khỏi phục')).toBe('"Xoá, rối khỏi phục"')
    expect(cell(-12.5)).toBe('"-12.5"')
    expect(cell(7)).toBe('"7"')
  })
  test('null and undefined become empty', () => {
    expect(cell(null)).toBe('""')
    expect(cell(undefined)).toBe('""')
  })
  test('BOM is the first character of the file', () => {
    expect(errorsCsv([{ row: 1, reason: 'x' }]).charCodeAt(0)).toBe(0xfeff)
  })
})
