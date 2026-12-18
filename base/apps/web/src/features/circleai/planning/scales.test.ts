import { expect, test } from 'bun:test'
import { periodOf, periodsFor, scaleOf } from './words'

test('a period is a month, a quarter or a year, and each scale picks the one that holds today', () => {
  const today = new Date(2026, 11, 18)
  expect(['2026-12', '2026-Q4', '2026'].map(scaleOf)).toEqual(['month', 'quarter', 'year'])
  expect((['month', 'quarter', 'year'] as const).map((scale) => periodOf(scale, today))).toEqual(['2026-12', '2026-Q4', '2026'])
  expect(periodsFor('month', today)).toEqual(['2026-11', '2026-12', '2027-01'])
  expect(periodsFor('year', today)).toEqual(['2025', '2026', '2027'])
})
