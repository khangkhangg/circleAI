import { expect, test } from 'bun:test'
import { groupByDue, overCount, roomCount, share, standing, unitLabel } from './model'

test('standing is over above capacity, near from 80%, free below', () => {
  expect(standing(12, 10)).toBe('over')
  expect(standing(8, 10)).toBe('near')
  expect(standing(4, 10)).toBe('free')
  expect(standing(3, 0)).toBe('over')
})

test('share is a whole percent and never divides by zero', () => {
  expect(share(4, 10)).toBe(40)
  expect(share(4, 0)).toBe(0)
})

test('the headline counts members over capacity and members with room', () => {
  const members = [{ load: 12, capacity: 10 }, { load: 4, capacity: 10 }, { load: 8, capacity: 10 }]
  expect(overCount(members)).toBe(1)
  expect(roomCount(members)).toBe(1)
})

test('the unit shows as pts or h', () => {
  expect(unitLabel('points')).toBe('pts')
  expect(unitLabel('hours')).toBe('h')
})

test('tasks group as overdue, this week, next week and later in that order', () => {
  const tasks = [
    { id: 'a', due: '2026-12-30' },
    { id: 'b', due: '2026-12-01' },
    { id: 'c', due: '2026-12-04' },
    { id: 'd', due: '2026-12-09' },
  ]
  const groups = groupByDue(tasks, '2026-12-03').map((g) => [g.key, g.tasks.map((x) => x.id)])
  expect(groups).toEqual([
    ['overdue', ['b']],
    ['week', ['c']],
    ['next', ['d']],
    ['later', ['a']],
  ])
})
