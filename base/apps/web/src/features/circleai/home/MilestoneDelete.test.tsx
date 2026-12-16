import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => { cleanup(); toast.dismiss(); globalThis.fetch = original })

const task = (n: number) => ({
  id: `t${n}`, title: `Late ${n}`, status_id: 'open', project_id: 'p1', parent_task_id: null, milestone_id: 'm1', assignee_ids: [],
  description: '', blocked: false, number: n, version: 3,
})

function open(deleteStatus = 200) {
  const calls: { method: string; path: string; search: string; body: string }[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    const body = init?.body ? String(init.body) : input instanceof Request && method !== 'GET' ? await input.clone().text() : ''
    if (method !== 'GET') calls.push({ method, path: url.pathname, search: url.search, body })
    if (method === 'DELETE' && url.pathname.endsWith('/milestones/m1')) {
      return deleteStatus === 200 ? Response.json({}) : Response.json({ error: 'The milestone changed' }, { status: deleteStatus })
    }
    if (method === 'POST' && url.pathname.endsWith('/milestones')) return Response.json({ id: 'm9', name: 'Launch', target_at: '2030-12-31', project_id: 'p1', position: 1, version: 1 })
    if (method !== 'GET') return Response.json({ entries: [], items: [] })
    if (url.pathname.endsWith('/milestones')) return Response.json({ items: [{ id: 'm1', name: 'Launch', target_at: '2030-12-31', project_id: 'p1', position: 1, version: 1 }], next_cursor: null })
    if (url.pathname.endsWith('/statuses')) return Response.json({ items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] })
    if (url.pathname.endsWith('/tasks')) return Response.json({ items: [1, 2].map(task), next_cursor: null })
    return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [], members: [], features: [], statuses: [] })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  return calls
}

test('Delete in the milestone menu removes it by version, and Undo makes it again and puts its tasks back', async () => {
  const calls = open()
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Launch' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  await waitFor(() => expect(calls.some((call) => call.method === 'DELETE' && call.search.includes('expected_version=1'))).toBe(true))
  fireEvent.click(await screen.findByText('Undo'))
  await waitFor(() => expect(calls.some((call) => call.method === 'POST' && call.path.endsWith('/milestones') && call.body.includes('Launch'))).toBe(true))
  await waitFor(() => {
    const moved = calls.find((call) => call.body.includes('m9') && call.body.includes('t1') && call.body.includes('t2'))
    expect(moved).toBeTruthy()
  })
}, 20_000)

test('a refused delete says why in plain words and leaves the row', async () => {
  const calls = open(409)
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Launch' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  expect((await screen.findByRole('alert')).textContent).toMatch(/milestone/i)
  await waitFor(() => expect(screen.getByRole('button', { name: 'Actions for Launch' })).toBeTruthy(), { timeout: 8000 })
  expect(calls.every((call) => call.method === 'DELETE')).toBe(true)
}, 20_000)
