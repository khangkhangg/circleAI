import { expect, test } from 'bun:test'
import { parseNumber } from './parseNumber'

test('English: dot decimal, comma thousands', () => {
  expect(parseNumber('1,234.5', 'en')).toBe(1234.5)
  expect(parseNumber('1,000', 'en')).toBe(1000)
  expect(parseNumber('1.000', 'en')).toBe(1)
  expect(parseNumber('2.5', 'en')).toBe(2.5)
  expect(parseNumber('$ 1,200', 'en')).toBe(1200)
  expect(parseNumber('45%', 'en')).toBe(45)
  expect(parseNumber('-3', 'en')).toBe(-3)
})

test('English rejects a lone comma that is not a thousands mark', () => {
  expect(parseNumber('1,5', 'en')).toBeNull()
  expect(parseNumber('1,2,3', 'en')).toBeNull()
})

test('Vietnamese: comma decimal, dot thousands', () => {
  expect(parseNumber('1,5', 'vi')).toBe(1.5)
  expect(parseNumber('1.000', 'vi')).toBe(1000)
  expect(parseNumber('1.234,5', 'vi')).toBe(1234.5)
  expect(parseNumber('1.5', 'vi')).toBe(1.5)
  expect(parseNumber('1.000.000 ₫', 'vi')).toBe(1000000)
  expect(parseNumber('1,2,3', 'vi')).toBeNull()
})

test('rejects words, hex, exponents and overflow', () => {
  for (const text of ['', ' ', '0x10', '1e999', 'NaN', 'Infinity', 'abc', '1-2', '--1', '.', '1..2'])
    expect(parseNumber(text, 'en')).toBeNull()
  expect(parseNumber('9'.repeat(400), 'en')).toBeNull()
})

test('negative can be switched off', () => {
  expect(parseNumber('-3', 'en', { negative: false })).toBeNull()
})
