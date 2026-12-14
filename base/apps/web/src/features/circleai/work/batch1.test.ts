import { expect, test } from 'bun:test'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { sendFile } from '../notes/upload'
import { createItem, createSubtasks, dateFromInput, dateInInput, shownRow } from './work'

test('a task with a due date fills the date field, and the picked day is saved', () => {
  expect(dateInInput('2026-12-20T12:00:00.000Z')).toBe('2026-12-20')
  expect(dateInInput(null)).toBe('')
  expect(dateInInput(dateFromInput('2026-12-21'))).toBe('2026-12-21')
  expect(dateFromInput('')).toBeNull()
})

test('a feature that cannot be marked leaves no plain task behind', async () => {
  const removed: string[] = []
  const failing = createItem({ create: async () => ({ id: 't1' }), mark: async () => { throw new Error('no') }, remove: async ({ id }) => { removed.push(id) } }, true)
  await expect(failing).rejects.toThrow('no')
  expect(removed).toEqual(['t1'])
})

test('a sub-task that fails does not stop the rest, and the message says the task was added', async () => {
  const tried: string[] = []
  const message = await createSubtasks('Login bug', ['Reproduce it', 'Fix it', 'Test the fix'], async (title) => {
    tried.push(title)
    if (title === 'Fix it') throw new Error('Busy.')
  })
  expect(tried).toEqual(['Reproduce it', 'Fix it', 'Test the fix'])
  expect(message).toBe('“Login bug” was added, but not the sub-task “Fix it”. Busy. Check the list, then add it on the task page.')
  expect(await createSubtasks('Login bug', ['Fix it'], async () => {})).toBeUndefined()
})

test('done tasks stay on the list for a week', () => {
  const statuses = [{ id: 'done', name: 'Done', category: 'completed' }, { id: 'todo', name: 'To do', category: 'unstarted' }]
  const task = (status_id: string, updated_at: string) => ({ status_id, updated_at, blocked: false }) as TaskRecord
  const shown = (row: TaskRecord, completed: 'week' | 'none' | 'all') => shownRow(row, completed, statuses, '2026-12-14')
  expect(shown(task('done', '2026-12-14T08:00:00Z'), 'week')).toBe(true)
  expect(shown(task('done', '2026-12-01T08:00:00Z'), 'week')).toBe(false)
  expect(shown(task('done', '2026-12-01T08:00:00Z'), 'all')).toBe(true)
  expect(shown(task('done', '2026-12-14T08:00:00Z'), 'none')).toBe(false)
  expect(shown(task('todo', '2026-01-01T08:00:00Z'), 'none')).toBe(true)
})

test('upload progress moves inside 1 part', async () => {
  const percents: number[] = []
  const call = (async (_path: string, method = 'GET', _body?: unknown, onSent?: (bytes: number) => void) => {
    onSent?.(5)
    return (method === 'GET' ? { chunks: [] } : {}) as never
  }) as Parameters<typeof sendFile>[0]
  await sendFile(call, 'w1', 'r1', new Blob(['abcdefghij']), 100, (percent) => percents.push(percent))
  expect(percents).toContain(50)
  expect(percents.at(-1)).toBe(100)
})
