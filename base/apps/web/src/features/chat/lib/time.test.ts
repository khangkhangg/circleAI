import { afterEach, expect, setSystemTime, test } from 'bun:test'
import { bylineTime, messageTime } from './time'

afterEach(() => setSystemTime())

test('a byline says just now only under a minute, then the message own time', () => {
  setSystemTime(new Date(2026, 11, 30, 20, 50, 0))
  expect(bylineTime(Date.now() - 20_000)).toBe('just now')
  expect(bylineTime(Date.now() - 7 * 60_000)).toBe(messageTime(Date.now() - 7 * 60_000))
  expect(bylineTime(Date.now() - 7 * 60_000)).not.toBe('just now')
})
