import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const milestone = { id: 'm1', name: 'Launch', target_at: '2026-12-31', project_id: 'p1', position: 1, version: 1 }
const task = (id: string, title: string, parent: string | null = null) => ({ id, title, status_id: 'open', version: 1, project_id: 'p1', parent_task_id: parent, milestone_id: 'm1', assignee_ids: [], description: '', description_json: null, collab_epoch: 'e1', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'low', number: 1, position: 1, created_at: '2026-12-01T09:00:00Z', updated_at: '2026-12-16T09:00:00Z' })

function show(tasks: ReturnType<typeof task>[], features: string[]) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/\/statuses/.test(url)) return Response.json({ items: [{ id: 'open', name: 'Todo', category: 'unstarted' }], next_cursor: null })
    if (/\/milestones/.test(url)) return Response.json({ items: [milestone], next_cursor: null })
    if (/\/features/.test(url)) return Response.json({ features })
    if (/\/tasks\/?(\?|$)/.test(url)) return Response.json({ items: tasks, next_cursor: null })
    return Response.json({ items: [], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { role: 'owner', path: '/projects/p1/home' })
}

test('a milestone with no features lists its own tasks when it is open', async () => {
  show([task('a', 'Write the brief'), task('b', 'Send the brief')], [])
  expect(await screen.findByText('Write the brief', {}, { timeout: 15000 })).toBeTruthy()
  expect(screen.getByText('Send the brief')).toBeTruthy()
}, 60_000)

test('a feature row opens to its sub-tasks without leaving the page', async () => {
  show([task('f1', 'Checkout'), task('c1', 'Pay by card', 'f1'), task('c2', 'Pay by cash', 'f1')], ['f1'])
  const open = await screen.findByRole('button', { name: 'Open Checkout' }, { timeout: 15000 })
  expect(screen.queryByText('Pay by card')).toBeNull()
  fireEvent.click(open)
  expect(await screen.findByText('Pay by card')).toBeTruthy()
  expect(screen.getByText('Pay by cash')).toBeTruthy()
}, 60_000)

test('an open milestone with nothing in it says so and offers Add task', async () => {
  show([], [])
  fireEvent.click(await screen.findByRole('button', { name: 'Open Launch' }, { timeout: 15000 }))
  expect(await screen.findByText('No tasks yet')).toBeTruthy()
  expect((await screen.findByText('Add task')).closest('a')!.getAttribute('href')).toContain('work?milestone=m1')
}, 60_000)
