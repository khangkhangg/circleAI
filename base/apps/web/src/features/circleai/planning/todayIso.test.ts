import { afterEach, expect, setSystemTime, test } from 'bun:test'
import { todayIso } from './keyResultStatus'

const tz = process.env.TZ
afterEach(() => { setSystemTime(); if (tz === undefined) delete process.env.TZ; else process.env.TZ = tz })

test('today is the local calendar date, not the UTC date', () => {
  process.env.TZ = 'Asia/Ho_Chi_Minh'
  setSystemTime(new Date('2026-12-25T18:30:00Z'))
  expect(todayIso()).toBe('2026-12-26')
  process.env.TZ = 'America/Los_Angeles'
  setSystemTime(new Date('2026-12-26T03:30:00Z'))
  expect(todayIso()).toBe('2026-12-25')
})
