import { expect, test } from 'bun:test'
import { roadmapLines } from './headline'

test('the last milestone date is the project date', () => {
  const groups = [{ name: 'Brand', due: '2026-11-13', done: 8, total: 8 }, { name: 'Rollout', due: '2026-12-11', done: 2, total: 6 }]
  expect(roadmapLines('Lumen', groups, '2026-12-03')).toEqual({ line: 'Lumen is due Fri 11 Dec, in 8 days.', note: '10 of 14 tasks are done. 4 are open in Rollout.' })
})

test('a late blocker is the headline', () => {
  const groups = [{ name: 'M3', due: '2026-12-18', done: 1, total: 4 }]
  expect(roadmapLines('Meridian', groups, '2026-12-03', { late: { title: 'Fix the bug', pushes: 11 }, waiting: 3, proposed: '2026-12-22' }))
    .toEqual({ line: 'Fix the bug waits on a task due 11 days after it.', note: '3 tasks wait on people outside. M3 is due Fri 18 Dec, and 22 Dec is proposed.' })
})
