import { expect, test } from 'bun:test'
import { setLanguage } from '../i18n'
import { parseDay, yearNote } from './dateWords'

const today = new Date(2026, 11, 16) // Wed 16 Dec 2026

test('typed dates become ISO days', () => {
  expect(parseDay('today', today)).toBe('2026-12-16')
  expect(parseDay('Tomorrow', today)).toBe('2026-12-17')
  expect(parseDay('next week', today)).toBe('2026-12-23')
  expect(parseDay('fri', today)).toBe('2026-12-18')
  expect(parseDay('next fri', today)).toBe('2026-12-18')
  expect(parseDay('wed', today)).toBe('2026-12-23')
  expect(parseDay('12/24', today)).toBe('2026-12-24')
  expect(parseDay('1/5', today)).toBe('2027-01-05')
  expect(parseDay('dec 20', today)).toBe('2026-12-20')
  expect(parseDay('2027-02-01', today)).toBe('2027-02-01')
})

test('text that is not a date is refused', () => {
  expect(parseDay('soon', today)).toBeNull()
  expect(parseDay('13/45', today)).toBeNull()
  expect(parseDay('', today)).toBeNull()
})

test('"in 2 weeks" and "in 3 days" count from today', () => {
  expect(parseDay('in 2 weeks', today)).toBe('2026-12-30')
  expect(parseDay('in 3 days', today)).toBe('2026-12-19')
  expect(parseDay('in a while', today)).toBeNull()
})

test('a date in another year says so, and next year says next year', () => {
  expect(yearNote('2026-12-24', today)).toBe('')
  expect(yearNote('2027-12-01', today)).toBe('2027 (next year)')
  expect(yearNote('2028-01-05', today)).toBe('2028')
  expect(yearNote('2025-01-05', today)).toBe('2025')
})

test('a full date is read in words and numbers, with the month first in English and the day first in Vietnamese', () => {
  for (const text of ['1 dec 2026', '1 December 2026', 'dec 1, 2026', 'Dec 1 2026', '12/1/2026']) expect(parseDay(text, today)).toBe('2026-12-01')
  expect(parseDay('1/12/2026', today)).toBe('2026-01-12')
  expect(parseDay('25/12/2026', today)).toBe('2026-12-25')
  expect(parseDay('31 feb 2026', today)).toBeNull()
})

test('Vietnamese reads "1 tháng 12 2026" and day first numbers', () => {
  setLanguage('vi')
  try {
    expect(parseDay('1 tháng 12 2026', today)).toBe('2026-12-01')
    expect(parseDay('ngày 1 tháng 12 năm 2026', today)).toBe('2026-12-01')
    expect(parseDay('1/12/2026', today)).toBe('2026-12-01')
  } finally {
    setLanguage('en')
  }
})
