import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { GroupMenu, groupTasks, nextGroup, ownerGroups } from './groupBy'

afterEach(cleanup)

const statuses = [
  { id: 'todo', name: 'Todo', category: 'unstarted', position: 1 },
  { id: 'done', name: 'Done', category: 'completed', position: 2 },
  { id: 'empty', name: 'Backlog', category: 'backlog', position: 3 },
]
const members = [{ id: 'p', name: 'Priya Nair' }, { id: 't', name: 'Tomas Silva' }]
const task = (id: string, owner: string | undefined, status = 'todo') =>
  ({ id, title: id, status_id: status, assignee_ids: owner ? [owner] : [] }) as unknown as TaskRecord

test('a list groups by owner or status and skips empty groups', () => {
  const tasks = [task('a', 'p'), task('b', undefined), task('c', 'p', 'done')]
  const owners = groupTasks('owner', tasks, members, statuses)
  expect(owners.map((group) => [group.name, group.tasks.length])).toEqual([['Priya Nair', 2], ['No owner', 1]])
  const states = groupTasks('status', tasks, members, statuses)
  expect(states.map((group) => [group.name, group.tasks.length])).toEqual([['Todo', 2], ['Done', 1]])
})

test('the timeline gets one row group per owner with its counts', () => {
  const groups = ownerGroups([task('a', 'p'), task('b', 'p', 'done'), task('c', 't')], members, statuses)
  expect(groups.map((group) => [group.milestone?.name, group.total, group.done])).toEqual([
    ['Priya Nair', 2, 1], ['Tomas Silva', 1, 0],
  ])
  expect(groups[0].features).toEqual([])
})

test('the key moves to the next option and wraps', () => {
  const options: [string, string][] = [['milestone', 'Milestone'], ['owner', 'Owner'], ['none', 'None']]
  expect(nextGroup(options, 'milestone')).toBe('owner')
  expect(nextGroup(options, 'none')).toBe('milestone')
})

test('the Group by menu checks the current choice and picks another', async () => {
  const picked: string[] = []
  render(<GroupMenu value="none" options={[['owner', 'Owner'], ['none', 'None']]} onPick={(id) => picked.push(id)} />)
  await userEvent.setup().click(screen.getByRole('button', { name: /Group by/ }))
  expect(screen.getByRole('menuitemradio', { name: /None/ }).getAttribute('aria-checked')).toBe('true')
  await userEvent.setup().click(screen.getByRole('menuitemradio', { name: /Owner/ }))
  expect(picked).toEqual(['owner'])
  await waitFor(() => expect(!!screen.queryByRole('menuitemradio', { name: /Owner/ })).toBe(false))
})

test('the peek panel is an overlay below 2xl so the toolbar keeps one row', async () => {
  const page = await Bun.file(new URL('./WorkPage.tsx', import.meta.url)).text()
  expect(page).toContain('max-2xl:fixed')
  expect(page).not.toContain("view === 'timeline' && 'max-xl:fixed")
})
