import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { BoardView } from './work/BoardView'
import { ItemPage } from './work/ItemPage'
import { MyTasks } from './work/MyTasks'
import { WorkPage } from './work/WorkPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

const answer = (routes: [RegExp, unknown][]) => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const empty: [RegExp, unknown][] = [[/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }]]
    return Response.json([...routes, ...empty].find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

const task = (id: string, title: string, more: object = {}) => ({ id, title, status_id: 'todo', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'none', number: 1, position: 1, due_at: null, created_at: '2026-12-01T09:00:00Z', updated_at: new Date().toISOString(), ...more })
const status = (id: string, name: string, category: string, position: number) => ({ id, name, category, position, color: '#888888', project_id: 'p1', version: 1 })
const statuses = [status('backlog', 'Backlog', 'backlog', 0), status('todo', 'To do', 'unstarted', 1), status('doing', 'In progress', 'started', 2), status('done', 'Done', 'completed', 3), status('blocked', 'Blocked', 'started', 4)]
const item = (routes: [RegExp, unknown][], id: string) => {
  answer([...routes, [/\/statuses/, { items: statuses }]])
  renderWithWorkspace(<Routes><Route path="/work/:projectId/:taskId" element={<ItemPage />} /></Routes>, { path: `/work/p1/${id}` })
}

test('My tasks counts open tasks and groups them by project with the milestone', () => {
  answer([])
  const records = [task('a', 'Records list view', { milestone_id: 'm4', due_at: '2027-01-08T12:00:00Z' }), task('b', 'Old work', { status_id: 'done' })]
  renderWithWorkspace(<MyTasks records={records as never} statuses={statuses as never} projects={[{ id: 'p1', name: 'Meridian' }] as never} milestones={[{ id: 'm4', name: 'M4 Records' }] as never} onOpen={() => {}} onStatus={() => {}} onNew={() => {}} />)
  expect(screen.getByText('1 open')).toBeTruthy()
  expect(screen.getByRole('button', { name: /Meridian/ })).toBeTruthy()
  expect(screen.getByText('M4 Records')).toBeTruthy()
  expect(screen.getByText('8 Jan 2027')).toBeTruthy()
  expect(screen.queryByText('Old work')).toBeNull()
})

test('a task page writes its due date in words, not in a browser date box', async () => {
  item([[/\/features$/, { features: [] }], [/\/tasks\?/, { items: [task('t', 'Fix it', { due_at: '2026-12-04T12:00:00Z' })] }]], 't')
  expect((await screen.findByRole('button', { name: 'Due' })).textContent).toBe('Fri 4 Dec')
  expect(document.querySelector('input[type="date"]')).toBeNull()
})

test('a feature page adds a task from its header and numbers its requirements', async () => {
  item([[/\/features$/, { features: ['f'] }], [/\/tasks\?/, { items: [task('f', 'Slot picker', { description: '## Requirements\n- Show free slots\n- Show a loading state' })] }]], 'f')
  expect(await screen.findByText('2.')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'New task' , description: 'Add a task to this feature' }))
  expect(screen.getByRole('textbox', { name: 'New task' })).toBeTruthy()
})

test('the board puts Blocked before Done and hides an empty Backlog', () => {
  renderWithWorkspace(<BoardView statuses={statuses as never} tasks={[]} card={() => ({ title: '', status: 'todo' })} emptyColumns onOpen={() => {}} adding={() => null} />)
  expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual(['To do', 'In progress', 'Blocked', 'Done'])
})

test('the work list folds away a finished milestone', async () => {
  const milestone = (id: string, name: string) => ({ id, name, target_at: null, project_id: 'p1', position: 1, version: 1 })
  answer([[/\/features$/, { features: [] }], [/\/statuses/, { items: statuses }], [/\/milestones/, { items: [milestone('m1', 'M1 Discovery'), milestone('m2', 'M2 Booking')] }], [/\/tasks\?/, { items: [task('a', 'Old', { status_id: 'done', milestone_id: 'm1', updated_at: '2020-01-01T00:00:00Z' }), task('b', 'Next', { milestone_id: 'm2' })] }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes>, { path: '/projects/p1/work' })
  expect(await screen.findByText('M2 Booking')).toBeTruthy()
  expect(screen.queryByText('M1 Discovery')).toBeNull()
})
