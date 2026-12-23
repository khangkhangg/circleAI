import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { WorkPage } from './WorkPage'

/** NF40: the Bug template in the quick add row shows a Severity control when the project has the field. */
const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

let withField = true
let listed: Record<string, unknown>[] = []
const made = { id: 't1', title: '', status_id: 'open', project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'none', position: 1, version: 1, created_at: '2026-12-01T00:00:00Z', updated_at: '2026-12-01T00:00:00Z' }
const field = { id: 'f1', name: 'Severity', options: [{ id: 'o1', name: 'Sev1' }, { id: 'o2', name: 'Sev2' }, { id: 'o3', name: 'Sev3' }] }
const routes: [RegExp, unknown][] = [
  [/\/fields\/?$/, { items: withField ? [field] : [] }],
  [/\/statuses\/?/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }],
  [/\/members\/?/, { items: [], next_cursor: null }],
]

function install() {
  listed = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const req = input instanceof Request ? input : undefined
    const method = init?.method ?? req?.method ?? 'GET'
    const text = async () => String(init?.body ?? (await req?.clone().text()))
    // a real server: the list shows a Severity value only after the PUT saved it
    if (method === 'POST' && /\/tasks$/.test(url.pathname)) {
      const body = JSON.parse(await text())
      const task = { ...made, id: body.parent_task_id ? 'sub' : 't1', title: body.title, parent_task_id: body.parent_task_id ?? null }
      if (!body.parent_task_id) listed = [task]
      return Response.json(task)
    }
    if (method === 'PUT' && /\/tasks\/t1\/fields\/f1$/.test(url.pathname)) {
      const value = JSON.parse(await text()).value
      listed = listed.map((task) => ({ ...task, field_values: [{ field_id: 'f1', value }] }))
      return Response.json({ items: listed[0].field_values, next_cursor: null })
    }
    if (method === 'GET' && /\/tasks$/.test(url.pathname)) return Response.json({ items: listed, next_cursor: null })
    if (/\/fields\/?$/.test(url.pathname)) return Response.json({ items: withField ? [field] : [] })
    const hit = routes.find(([path]) => path.test(url.pathname))?.[1]
    return Response.json(hit ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

async function pickBug() {
  await userEvent.keyboard('c')
  await userEvent.click(await screen.findByRole('button', { name: /^Template/ }, { timeout: 15000 }))
  await userEvent.click(await screen.findByRole('menuitem', { name: /Bug/ }))
}

const open = () => {
  install()
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { path: '/projects/p1/work' })
}

test('Bug template in the quick add row shows the Severity control', async () => {
  withField = true
  open()
  await pickBug()
  expect(await screen.findByRole('button', { name: 'Severity: Sev3' })).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Severity: Sev3' }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Sev1' }))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Severity: Sev1' })).toBeTruthy())
}, 60_000)

test('a project without the Severity field shows no control', async () => {
  withField = false
  open()
  await pickBug()
  await waitFor(() => expect(screen.getByRole('button', { name: 'Template: Bug' })).toBeTruthy())
  expect(screen.queryByRole('button', { name: /^Severity/ })).toBeNull()
}, 60_000)

test('N03: the new Bug row shows the chosen severity chip once the list reloads', async () => {
  withField = true
  open()
  await pickBug()
  await userEvent.click(await screen.findByRole('button', { name: 'Severity: Sev3' }))
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Sev2' }))
  await userEvent.type(screen.getByPlaceholderText(/new task/i), 'Bug via template{Enter}')
  await waitFor(() => expect(screen.getByText('Sev2', { selector: 'span' })).toBeTruthy(), { timeout: 30_000 })
}, 60_000)
