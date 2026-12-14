import { expect, test } from 'bun:test'
import { axis, fitZoom, months, periodStart, place } from './timeline'

test('the track starts with the period and opens at the widest step that fits', () => {
  expect(periodStart('2026-Q4')).toBe('2026-10-01')
  expect(periodStart('2027')).toBe('2027-01-01')
  expect(fitZoom(['2026-12-11', '2027-02-12'], '2026-10-01')).toBe('quarter')
  expect(fitZoom(['2027-08-01'], '2026-10-01')).toBe('year')
  expect(place('2026-09-01', '2026-10-01', 'month')).toBe(0)
  expect(months('2026-10-01', 'quarter').map((month) => month.name)).toEqual(['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'])
})

test('the quarter header names both quarters above their months', () => {
  const { top, bottom, grid } = axis('2026-10-01', 'quarter')
  expect([top.map((item) => item.name), bottom.length, grid.length]).toEqual([['Q4 2026', 'Q1 2027'], 6, 26])
})
