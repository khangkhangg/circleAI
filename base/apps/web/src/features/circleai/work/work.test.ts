import { expect, test } from 'bun:test'
import type { TaskMilestone, TaskRecord } from '@orbit/api/generated/types.gen'
import { buildWork, childrenToDetach } from './work'

const statuses = [{ id: 'todo', name: 'To do', category: 'unstarted' }, { id: 'doing', name: 'In progress', category: 'started' }, { id: 'done', name: 'Done', category: 'completed' }, { id: 'no', name: 'Cancelled', category: 'cancelled' }, { id: 'stuck', name: 'Blocked', category: 'started' }]
const task = (id: string, extra: Partial<TaskRecord> = {}) => ({ id, title: id, status_id: 'todo', parent_task_id: null, milestone_id: null, due_at: null, blocked: false, ...extra }) as TaskRecord
const m3 = { id: 'm3', name: 'M3' } as TaskMilestone
const today = '2026-12-03'

const tasks = [
  task('feature', { milestone_id: 'm3' }),
  task('a', { parent_task_id: 'feature', status_id: 'done' }),
  task('b', { parent_task_id: 'feature', due_at: '2026-11-30' }),
  task('dropped', { parent_task_id: 'feature', status_id: 'no' }),
  task('alone', { milestone_id: 'm3', status_id: 'done' }),
  task('step', { parent_task_id: 'alone' }),
]

test('counts leave out features and sub-tasks', () => {
  const [group] = buildWork(tasks, new Set(['feature']), [m3], statuses, today)
  expect([group.done, group.total]).toEqual([2, 3])
  expect(group.features.map((f) => [f.done, f.total])).toEqual([[1, 2]])
  expect(group.tasks.map((t) => t.id)).toEqual(['alone'])
})

test('feature state follows its tasks and nobody sets it', () => {
  const state = (children: TaskRecord[]) => buildWork([task('f'), ...children], new Set(['f']), [], statuses, today)[0].features[0]
  expect(state([]).badge).toBe('not-started')
  expect(state([task('x', { parent_task_id: 'f', status_id: 'doing' })]).badge).toBe('started')
  expect(state([task('x', { parent_task_id: 'f', status_id: 'done' })]).badge).toBe('done')
  expect(state([task('x', { parent_task_id: 'f', due_at: '2026-12-01' })])).toMatchObject({ badge: 'at-risk', reason: '1 task overdue' })
  expect(state([task('x', { parent_task_id: 'f', status_id: 'stuck' })])).toMatchObject({ badge: 'at-risk', reason: '1 task blocked' })
})

test('every task of a feature is detached before the feature is deleted', () => {
  expect(childrenToDetach(tasks, 'feature').map((t) => t.id)).toEqual(['a', 'b', 'dropped'])
})

test('an at-risk feature names the one task that is late', () => {
  const late = [task('f', { milestone_id: 'm3' }), task('one', { parent_task_id: 'f', due_at: '2026-12-01T12:00:00Z' }), task('two', { parent_task_id: 'f' })]
  const [group] = buildWork(late, new Set(['f']), [m3], statuses, today)
  expect([group?.features[0]?.reason, group?.features[0]?.riskTask]).toEqual(['1 task overdue', 'one'])
})

test('children of a feature with no milestone count in their own milestone', () => {
  const m4 = { id: 'm4', name: 'M4' } as TaskMilestone
  const made = [
    task('f'),
    ...Array.from({ length: 20 }, (_, i) => task(`a${i}`, { parent_task_id: 'f', milestone_id: 'm3', status_id: i < 5 ? 'done' : 'todo' })),
    ...Array.from({ length: 10 }, (_, i) => task(`b${i}`, { parent_task_id: 'f', milestone_id: 'm4' })),
  ]
  const groups = buildWork(made, new Set(['f']), [m3, m4], statuses, today)
  expect(groups.map((g) => [g.milestone?.id ?? null, g.done, g.total])).toEqual([['m3', 5, 20], ['m4', 0, 10]])
})

test('a child without its own milestone follows its feature', () => {
  const made = [task('f', { milestone_id: 'm3' }), task('c', { parent_task_id: 'f' })]
  const [group] = buildWork(made, new Set(['f']), [m3], statuses, today)
  expect(group!.total).toBe(1)
})

/** The shape of the hotel project: 15 milestone-less features, 144 children over 8 milestones, 25 plain tasks (10 with milestones). */
const hotel = () => {
  const ms = Array.from({ length: 8 }, (_, i) => ({ id: `m${i}`, name: `M${i}` }) as TaskMilestone)
  const features = Array.from({ length: 15 }, (_, i) => task(`f${i}`))
  const children = Array.from({ length: 144 }, (_, i) => task(`c${i}`, { parent_task_id: `f${i % 15}`, milestone_id: `m${i % 8}`, status_id: i < 66 ? 'done' : 'todo' }))
  const plain = Array.from({ length: 25 }, (_, i) => task(`p${i}`, { milestone_id: i < 10 ? `m${i % 8}` : null }))
  return { ms, all: [...features, ...children, ...plain], marked: new Set(features.map((f) => f.id)) }
}

test('hotel shape: every task is counted once and a feature shows under each milestone that holds its children', () => {
  const { ms, all, marked } = hotel()
  const groups = buildWork(all, marked, ms, statuses, today)
  expect(groups.reduce((sum, g) => sum + g.total, 0)).toBe(144 + 25)
  expect(groups.reduce((sum, g) => sum + g.done, 0)).toBe(66)
  const first = groups.find((g) => g.milestone?.id === 'm0')!
  expect(first.features.length).toBeGreaterThan(1)
  expect(first.features.every((f) => f.children.every((c) => c.milestone_id === 'm0'))).toBe(true)
  const none = groups.find((g) => !g.milestone)!
  expect(none.features).toHaveLength(0)
  expect(none.total).toBe(15)
})
