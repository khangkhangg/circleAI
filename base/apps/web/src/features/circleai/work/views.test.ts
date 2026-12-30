import { expect, test } from 'bun:test'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { inView, matchesFilter } from './views'

const statuses = [{ id: 'todo', name: 'To do', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }, { id: 'stuck', name: 'Blocked', category: 'started' }]
const task = (extra: Partial<TaskRecord>) => ({ id: 't', status_id: 'todo', parent_task_id: null, milestone_id: null, assignee_ids: [], due_at: null, blocked: false, priority: 'none', ...extra }) as TaskRecord
const today = '2026-12-03'

test('the view menu keeps my open tasks, the late ones or the blocked ones', () => {
  const late = task({ due_at: '2026-12-01T12:00:00Z', assignee_ids: ['me'] })
  expect([inView(late, 'mine', 'me', statuses, today), inView(late, 'overdue', 'me', statuses, today), inView(late, 'blocked', 'me', statuses, today)]).toEqual([true, true, false])
  expect(inView(task({ assignee_ids: ['me'], status_id: 'done' }), 'mine', 'me', statuses, today)).toBe(false)
  expect(inView(task({ status_id: 'stuck' }), 'blocked', 'me', statuses, today)).toBe(true)
})

test('the filter matches due, feature, source and priority', () => {
  const ai = new Set(['t'])
  const one = task({ due_at: '2026-12-08T12:00:00Z', parent_task_id: 'f1', priority: 'high' })
  expect(matchesFilter(one, { due: 'week', feature: 'f1', source: 'meeting', priority: 'high' }, ai, statuses, today)).toBe(true)
  expect(matchesFilter(one, { due: 'overdue' }, ai, statuses, today)).toBe(false)
  expect(matchesFilter(one, { source: 'typed' }, ai, statuses, today)).toBe(false)
  expect(matchesFilter(one, { type: 'Bug' }, ai, statuses, today, 'Bug')).toBe(true)
  expect(matchesFilter(one, { type: 'Bug' }, ai, statuses, today, 'Task')).toBe(false)
  expect(matchesFilter(task({}), { due: 'none', feature: 'none' }, ai, statuses, today)).toBe(true)
})
