import { expect, test } from 'bun:test'
import { roadmapLines } from './headline'

test('the last milestone date is the project date', () => {
  const groups = [{ name: 'Brand', due: '2026-11-13', done: 8, total: 8 }, { name: 'Rollout', due: '2026-12-11', done: 2, total: 6 }]
  expect(roadmapLines('Lumen', groups, '2026-12-03')).toEqual({ line: 'Lumen is due Fri 11 Dec, in 8 days.', note: '10 of 14 tasks are done. 4 are open in Rollout.' })
})
