import { expect, test } from 'bun:test'
import { keyResultStatus, uniqueResults } from './keyResultStatus'

const today = '2026-12-16'

test.each([
  [{ actual: null, due: null, state: 'no_value' }, 'not_started'],
  [{ actual: null, due: '2027-01-10', state: 'no_value' }, 'not_started'],
  [{ actual: null, due: '2026-12-16', state: 'no_value' }, 'not_started'],
  [{ actual: null, due: '2026-12-15', state: 'no_value' }, 'missed'],
  [{ actual: null, due: '2026-11-01T12:00:00Z', state: 'not_started' }, 'missed'],
  [{ actual: 3, due: '2026-11-01', state: 'at_risk' }, 'at_risk'],
  [{ actual: 5, due: '2027-01-10', state: 'on_track' }, 'on_track'],
  [{ actual: 8, due: '2026-11-01', state: 'achieved' }, 'achieved'],
  [{ actual: 2, due: '2026-11-01', state: 'missed' }, 'missed'],
  [{ actual: 1, due: null, state: 'done' }, 'done'],
  [{ actual: 4, due: null, state: 'no_value' }, 'on_track'],
] as const)('key result %p reads %s', (result, expected) => {
  expect(keyResultStatus(result, today)).toBe(expected)
})

test('the same key result twice shows once, by id and by name, target and due', () => {
  const rows = [
    { id: 'a', name: 'Core PMS done', target: 10, due: '2026-12-01' },
    { id: 'a', name: 'Core PMS done', target: 10, due: '2026-12-01' },
    { id: 'b', name: 'core pms done ', target: 10, due: '2026-12-01' },
    { id: 'c', name: 'Core PMS done', target: 12, due: '2026-12-01' },
  ]
  expect(uniqueResults(rows).map((row) => row.id)).toEqual(['a', 'c'])
})
