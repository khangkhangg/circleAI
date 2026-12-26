import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { WorkPage } from './WorkPage'

const originalFetch = globalThis.fetch
beforeEach(() => localStorage.clear())
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = originalFetch })

const member = (user_id: string, display_name: string) => ({ user_id, display_name, email: `${user_id}@example.com`, role: 'member', avatar_url: null, version: 1, can_change_role: false, can_remove: false, can_transfer_ownership: false })
const mk = (id: string, title: string, assignee_ids: string[]) => ({ id, title, status_id: 'open', project_id: 'p1', parent_task_id: null, milestone_id: 'm1', assignee_ids, description: '', blocked: false, number: 1, version: 1 })
let tasks = [mk('a', 'Mine task', ['u1']), mk('b', 'Tom task', ['u2']), mk('c', 'Rest task', ['u3'])]
const routes: [RegExp, () => unknown][] = [
  [/\/auth\/me/, () => ({ id: 'u1', display_name: 'Maya Okafor' })],
  [/\/milestones/, () => ({ items: [{ id: 'm1', name: 'Design', target_at: null, project_id: 'p1', position: 1, version: 1 }], next_cursor: null })],
  [/\/statuses/, () => ({ items: [{ id: 'open', name: 'Todo', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }], next_cursor: null })],
  [/\/features$/, () => ({ features: [] })],
  [/\/members/, () => ({ items: [member('u1', 'Maya Okafor'), member('u2', 'Tom Silva'), member('u3', 'Ada Lee')], next_cursor: null })],
  [/\/tasks\?/, () => ({ items: tasks, next_cursor: null })],
]

function Where() { return <p data-testid="where">{useLocation().search}</p> }

function start(search: string, role: 'guest' | 'owner' = 'owner') {
  tasks = [mk('a', 'Mine task', ['u1']), mk('b', 'Tom task', ['u2']), mk('c', 'Rest task', ['u3'])]
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (init?.method === 'PATCH') {
      const id = url.split('/tasks/')[1]?.split('?')[0]
      const body = JSON.parse(String(init.body ?? '{}'))
      const task = { ...tasks.find((t) => t.id === id)!, ...body }
      tasks = tasks.map((t) => (t.id === id ? task : t))
      return Response.json(task)
    }
    return Response.json(routes.find(([path]) => path.test(url))?.[1]() ?? { items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<ShortcutProvider><Where /><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { role, path: `/projects/p1/work?view=board${search}` })
}

const where = () => screen.getByTestId('where').textContent ?? ''

test('who=me shows only my cards, and a re-assigned card stays with a toast and Undo', async () => {
  start('&who=me')
  await screen.findByText('Mine task')
  expect(screen.queryByText('Tom task')).toBeNull()
    expect(screen.queryByRole('button', { name: /^Remove Who/ })).toBeNull()
  await userEvent.click(await screen.findByRole('button', { name: /^Owner: Maya/ }))
  await userEvent.click(await screen.findByRole('option', { name: /Tom Silva/ }))
  expect(await screen.findByText('Assigned to Tom Silva.', { exact: false })).toBeTruthy()
  expect(screen.getByText('Mine task')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: "Show Tom Silva's tasks" }))
  await waitFor(() => expect(where()).toContain('who=u2'))
  await userEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(tasks[0]!.assignee_ids).toEqual(['u1']))
})

test('who=a,b shows only those members, and Clear filters empties who', async () => {
  start('&who=u1,u2')
  await screen.findByText('Mine task')
  expect(screen.getByText('Tom task')).toBeTruthy()
  expect(screen.queryByText('Rest task')).toBeNull()
    expect(screen.getAllByRole('button', { name: /^Remove Who/ })).toHaveLength(1)
  cleanup()
  start('&who=u9')
  await userEvent.click(await screen.findByRole('button', { name: 'Clear filters' }))
  await waitFor(() => expect(where()).not.toContain('who='))
})

test('guests do not get the Who picker', async () => {
  start('', 'guest')
  await screen.findByText('Mine task')
  expect(screen.queryByRole('button', { name: /^Who/ })).toBeNull()
})
