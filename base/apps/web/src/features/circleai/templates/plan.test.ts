import { expect, test } from 'bun:test'
import { planOf } from './plan'

test('a preset counts its starter tasks and dates its milestones in weeks from the start', () => {
  const plan = planOf({ name: 'x', word: 'Workstream', access: 'invited', guests: false, milestones: [
    { name: 'Intake', weeks: 1, tasks: ['a'], workstreams: [] },
    { name: 'Evidence', weeks: 4, tasks: [], workstreams: [{ name: 'Access', tasks: ['b', 'c'] }] },
  ] }, '2026-12-03')
  expect(plan.tasks).toBe(3)
  expect(plan.milestones.map((milestone) => [milestone.due, milestone.count])).toEqual([['2026-12-10', 1], ['2026-12-31', 2]])
})
