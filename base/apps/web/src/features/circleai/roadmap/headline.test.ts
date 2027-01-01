import { expect, test } from 'bun:test'
import { BLOCKING_COLUMNS, blockingShown, roadmapLines } from './headline'

test('the last milestone date is the project date', () => {
  const groups = [{ name: 'Brand', due: '2026-11-13', done: 8, total: 8 }, { name: 'Rollout', due: '2026-12-11', done: 2, total: 6 }]
  expect(roadmapLines('Lumen', groups, '2026-12-03')).toEqual({ line: 'Lumen is due Fri 11 Dec, in 8 days.', note: '10 of 14 tasks are done. 4 are open in Rollout.' })
})

test('a set launch date is the project date, as Home shows it', () => {
  const groups = [{ name: 'Brand', due: '2026-11-13', done: 8, total: 8 }]
  expect(roadmapLines('Lumen', groups, '2026-12-01', { launch: '2026-12-11' }).line).toBe('Lumen is due Fri 11 Dec, in 10 days.')
})

test('a late blocker is the headline', () => {
  const groups = [{ name: 'M3', due: '2026-12-18', done: 1, total: 4 }]
  expect(roadmapLines('Meridian', groups, '2026-12-03', { late: { title: 'Fix the bug', pushes: 11 }, waiting: 3, proposed: '2026-12-22' }))
    .toEqual({ line: 'Fix the bug waits on a task due 11 days after it.', note: '3 tasks wait on people outside. M3 is due Fri 18 Dec, and 22 Dec is proposed.' })
})

test('the Blocking columns leave the last one a seventh of the table, as the board does', () => {
  const taken = BLOCKING_COLUMNS.reduce((sum, name) => sum + Number(name.split('/')[0]!.slice(2)) / Number(name.split('/')[1]), 0)
  expect(1 - taken).toBeGreaterThan(0.14)
  expect(1 - taken).toBeLessThan(0.16)
})

test('Roadmap Owner column hides while the milestone panel is open', () => {
  expect(blockingShown(false)).toEqual([0, 1, 2, 3, 4])
  expect(blockingShown(true)).toEqual([0, 1, 3, 4])
})
