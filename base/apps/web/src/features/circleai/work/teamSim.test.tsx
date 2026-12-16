import type { ReactNode } from 'react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { registerConfirmationHandler } from '@/components/common/confirmAction'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { ItemPage } from './ItemPage'
import { WorkPage } from './WorkPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = originalFetch })

const maya = { user_id: 'u1', id: 'm1', display_name: 'Maya Okafor', email: 'maya@example.com', role: 'member', avatar_url: null, version: 1, can_change_role: false, can_remove: false, can_transfer_ownership: false }
const task = (more: object = {}) => ({ id: 't', title: 'Fix it', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'none', number: 7, position: 1, created_at: '2026-12-14T09:00:00Z', updated_at: '2026-12-14T09:00:00Z', ...more })

function answer(tasks: object[], calls: string[] = []) {
  const routes: [RegExp, unknown][] = [
    [/\/(relations|attachments)$/, []], [/\/proof$/, { proposal: null }], [/\/requirements\?/, { links: [], declined: [], meetings: [] }],
    [/\/features$/, { features: [] }], [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }] }],
    [/\/members/, { items: [maya], next_cursor: null }], [/\/tasks\?/, { items: tasks, next_cursor: null }],
  ]
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    calls.push(`${init?.method ?? (input instanceof Request ? input.method : 'GET')} ${url}`)
    return Response.json(routes.find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as unknown as typeof fetch
}

const page = (path: string, element: ReactNode, route = '/work/:projectId/:taskId') =>
  renderWithWorkspace(<ShortcutProvider><Routes><Route path={route} element={element} /></Routes></ShortcutProvider>, { path })

test('the panel breadcrumb names the parent, opens it on click and never wraps the key or the counter', async () => {
  const moved: string[] = []
  answer([task({ id: 'pp', number: 6 }), task({ parent_task_id: 'pp' })])
  for (const id of ['t', 'u']) document.body.insertAdjacentHTML('beforeend', `<div role="row" data-task-id="${id}"></div>`)
  page('/work/p1/t', <ItemPage panel={{ taskId: 't', onClose: () => {}, onMove: (id) => moved.push(id) }} />)
  await userEvent.click(await screen.findByRole('button', { name: 'TASK-6' }))
  expect(moved).toEqual(['pp'])
  expect(screen.getByText('TASK-7').className).toContain('whitespace-nowrap')
  expect(screen.getByText('1 of 2').className).toContain('whitespace-nowrap')
})

test('a sub-task row shows its owner even when the parent has the same owner', async () => {
  answer([task({ id: 'pp', assignee_ids: ['u1'] }), task({ id: 'c', title: 'Pack pallets', parent_task_id: 'pp', assignee_ids: ['u1'] })])
  page('/work/p1/pp', <ItemPage />)
  const row = (await screen.findByRole('checkbox', { name: 'Pack pallets' })).closest('div')!
  expect(within(row).getByRole('img', { name: 'Maya Okafor' })).toBeTruthy()
})

test('the property pickers name their shortcut keys and the menu opens the shortcut sheet', async () => {
  answer([task()])
  page('/work/p1/t', <ItemPage />)
  for (const [name, key] of [['Status', 'S'], ['Owner', 'A'], ['Priority', 'P'], ['Labels', 'L']]) {
    expect((await screen.findByRole('button', { name })).getAttribute('title')).toBe(`Shortcut: ${key}`)
  }
  await userEvent.click(screen.getAllByRole('button', { name: 'More' })[0])
  expect(await screen.findByRole('menuitem', { name: 'Keyboard shortcuts' })).toBeTruthy()
})

test('a done parent with open sub-tasks warns and marks them all done after a confirm', async () => {
  const calls: string[] = []
  const asked: string[] = []
  const unregister = registerConfirmationHandler(async (options) => { asked.push(options.title); return true })
  answer([task({ id: 'pp', status_id: 'done' }), task({ id: 'a', title: 'One', parent_task_id: 'pp' }), task({ id: 'b', title: 'Two', parent_task_id: 'pp' })], calls)
  page('/work/p1/pp', <ItemPage />)
  expect(await screen.findByText('2 sub-tasks still open')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Mark all done' }))
  await waitFor(() => expect(calls.filter((call) => call.startsWith('PATCH')).length).toBe(2))
  expect(asked).toHaveLength(1)
  unregister()
})

test('list rows and board cards say "sub-tasks" after the count', async () => {
  answer([task({ id: 'pp', title: 'Parent', sub_issue_count: 10, sub_issue_closed_count: 0 })])
  const view = page('/projects/p1/work', <WorkPage />, '/projects/:projectId/work')
  expect(await screen.findByText('0 of 10 sub-tasks')).toBeTruthy()
  view.unmount()
  answer([task({ id: 'pp', title: 'Parent', sub_issue_count: 10, sub_issue_closed_count: 0 })])
  page('/projects/p1/work?view=board', <WorkPage />, '/projects/:projectId/work')
  expect(await screen.findByText('0 of 10 sub-tasks')).toBeTruthy()
})

test('Group by Owner lists each person with a workload line', async () => {
  answer([task({ id: 'a', title: 'Late one', assignee_ids: ['u1'], due_at: '2020-01-01' }), task({ id: 'b', title: 'On time', assignee_ids: ['u1'] }), task({ id: 'c', title: 'Nobody', number: 9 })])
  page('/projects/p1/work?group=owner', <WorkPage />, '/projects/:projectId/work')
  expect((await screen.findAllByText('Maya Okafor')).length).toBeGreaterThan(0)
  expect(screen.getByText('2 open, 1 overdue')).toBeTruthy()
  expect(screen.getByText('No owner')).toBeTruthy()
  expect(screen.getByText('Late one')).toBeTruthy()
})

test('the Display panel offers Group by', async () => {
  answer([task()])
  page('/projects/p1/work', <WorkPage />, '/projects/:projectId/work')
  await userEvent.click(await screen.findByRole('button', { name: 'Display' }))
  expect(await screen.findByText('Group by')).toBeTruthy()
})

test('a deep panel breadcrumb collapses its middle into a menu and keeps the actions visible', async () => {
  const moved: string[] = []
  answer([task({ id: 'g1', title: 'Grand one', number: 1 }), task({ id: 'g2', title: 'Grand two', number: 2, parent_task_id: 'g1' }), task({ id: 'g3', title: 'Parent three', number: 3, parent_task_id: 'g2' }), task({ parent_task_id: 'g3' })])
  page('/work/p1/t', <ItemPage panel={{ taskId: 't', onClose: () => {}, onMove: (id) => moved.push(id) }} />)
  const more = await screen.findByRole('button', { name: 'Parents' })
  expect(more.getAttribute('title')).toBe('TASK-1 Grand one / TASK-2 Grand two / TASK-3 Parent three')
  expect(screen.queryByRole('button', { name: 'TASK-1' })).toBeNull()
  expect(screen.getByRole('button', { name: 'TASK-3' })).toBeTruthy()
  for (const name of ['Copy link', 'Open full page']) {
    expect(screen.getByRole('button', { name }).className).toContain('shrink-0')
    expect(more.closest('span.min-w-0')!.contains(screen.getByRole('button', { name }))).toBe(false)
  }
  expect(more.parentElement!.className).toContain('overflow-hidden')
  await userEvent.click(more)
  await userEvent.click(await screen.findByRole('menuitem', { name: 'TASK-1 Grand one' }))
  expect(moved).toEqual(['g1'])
})
