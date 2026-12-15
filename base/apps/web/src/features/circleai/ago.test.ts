import { expect, test } from 'bun:test'
import { ago } from './ago'

test('entries under 7 days read as relative time', () => {
  const now = Date.parse('2026-12-15T23:00:00Z')
  expect(ago('2026-12-15T22:38:00Z', now)).toBe('22 minutes ago')
  expect(ago('2026-12-01T22:38:00Z', now)).toContain('2026')
})
