import { expect, test } from 'bun:test'
import { scale } from './timeline'

test('a month shows 8 weeks from a Monday, with dates placed by the day', () => {
  const month = scale('2026-12-14', 'month')
  expect([month.ticks.length, month.ticks[0], month.ticks[2]]).toEqual([8, '2026-11-30', '2026-12-14'])
  expect(month.at('2026-12-14T12:00:00Z')).toBe(25)
  expect(month.at('2026-11-23')).toBeLessThan(0)
})
