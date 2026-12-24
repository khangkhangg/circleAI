import { expect, test } from 'bun:test'
import { dayLocal, dayTime, stampDays } from './dayTime'

test('a timestamp shows the same day in the day line and the full stamp', () => {
  const at = '2026-12-24T19:45:00Z'
  expect(dayTime(at).startsWith(dayLocal(at))).toBe(true)
  expect(stampDays(`Ticked ${at}.`)).toBe(`Ticked ${dayLocal(at)}.`)
})

test('a bare service day stays on its own day', () => {
  expect(stampDays('Ticked 2026-12-22.')).toBe('Ticked Tue 22 Dec.')
  expect(dayLocal('2026-12-22')).toBe('Tue 22 Dec')
})
