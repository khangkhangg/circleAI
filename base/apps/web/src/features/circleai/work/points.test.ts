import { expect, test } from 'bun:test'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { taskPoints } from './work'

const statuses = [{ id: 's', name: 'Doing', category: 'started' }]

test('points use the estimate, count 1 when there is none, and skip undated tasks that are not started', () => {
  const tasks = [{ estimate: 3, due_at: '2026-12-28' }, { due_at: '2026-12-28' }, { estimate: 4 }, { status_id: 's' }] as unknown as TaskRecord[]
  expect(taskPoints(tasks, statuses)).toBe(5)
})

// The same cases the service test reads, so the two rules cannot drift.
const shared = JSON.parse(readFileSync(join(import.meta.dir, '../../../../../../../service/tests/fixtures/points.json'), 'utf8'))
const sharedStatuses = [{ id: 'started', name: 'Doing', category: 'started' }, { id: 'unstarted', name: 'Todo', category: 'unstarted' }, { id: 'backlog', name: 'Backlog', category: 'backlog' }]

for (const c of shared.cases) {
  test(`shared points case: ${c.name}`, () => {
    const tasks = c.tasks.map((t: { due: string | null; estimate: number | null; category: string }) => ({
      due_at: t.due, estimate: t.estimate, status_id: t.category })) as unknown as TaskRecord[]
    expect(taskPoints(tasks, sharedStatuses)).toBe(c.points)
  })
}
