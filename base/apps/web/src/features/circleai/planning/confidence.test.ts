import { expect, test } from 'bun:test'
import { followNote } from './confidence'
import type { KeyResult } from './api'

const result = (more: Partial<KeyResult>) => ({ ...more }) as KeyResult

test('the note joins what the owner says, a gap with the numbers, and a quiet spell', () => {
  expect(followNote(result({}))).toBe('')
  expect(followNote(result({ confidence: 'off_track', gap: true, quiet_days: 9 }))).toBe('Owner says: Off track · Differs from the numbers · No check-in for 9 days')
  expect(followNote(result({ quiet_days: 1 }))).toBe('No check-in for 1 day')
})
