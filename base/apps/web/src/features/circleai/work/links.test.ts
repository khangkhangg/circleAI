import { expect, test } from 'bun:test'
import { linkChips, makesLoop, openLinks, waitingTasks, LINK_FETCH_CAP, openBlockerTitles } from './links'

test('a link that leads back to its own start is refused', async () => {
  const blockedBy = async (id: string) => ({ c: ['b'], b: ['a'] })[id] ?? []
  expect(await makesLoop('c', 'a', blockedBy)).toBe(true)
  expect(await makesLoop('a', 'c', blockedBy)).toBe(false)
})

test('an open link counts on both tasks and says how many days it pushes', () => {
  const statuses = [{ id: 'todo', name: 'Todo', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }]
  const task = (id: string, due: string, status = 'todo') => ({ id, due_at: `${due}T12:00:00Z`, status_id: status }) as never
  const tasks = [task('a', '2026-12-09'), task('b', '2026-12-04'), task('c', '2026-12-01', 'done')]
  const links = openLinks({ b: ['a', 'c'] }, tasks, statuses)
  expect(links).toEqual([{ blocker: 'a', blocked: 'b', late: true, pushes: 5 }])
  expect([linkChips(links, 'a'), linkChips(links, 'b')]).toEqual([{ waitsOn: undefined, blocks: 1 }, { waitsOn: 1, blocks: undefined }])
})

test('only blocked tasks are read, at most the cap', () => {
  const tasks = Array.from({ length: 30 }, (_, i) => ({ id: `t${i}`, blocked: i !== 1 })) as never
  expect(waitingTasks(tasks)).toHaveLength(LINK_FETCH_CAP)
  expect(waitingTasks(tasks).some((task) => task.id === 't1')).toBe(false)
})

test('only blockers that are not done are named', () => {
  const statuses = [{ id: 'todo', name: 'Todo', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }]
  const rel = (title: string, status_id: string, direction = 'incoming') =>
    ({ type: 'blocks', direction, task: { id: title, title, status_id } }) as never
  const found = openBlockerTitles([rel('Open one', 'todo'), rel('Done one', 'done'), rel('Waits on me', 'todo', 'outgoing')], statuses)
  expect(found).toEqual(['Open one'])
})
