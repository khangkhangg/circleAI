import { expect, test } from 'bun:test'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { taskPoints } from './work'

const statuses = [{ id: 's', name: 'Doing', category: 'started' }]

test('points use the estimate, count 1 when there is none, and skip undated tasks that are not started', () => {
  const tasks = [{ estimate: 3, due_at: '2026-12-28' }, { due_at: '2026-12-28' }, { estimate: 4 }, { status_id: 's' }] as unknown as TaskRecord[]
  expect(taskPoints(tasks, statuses)).toBe(5)
})
