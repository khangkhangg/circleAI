import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => {
  none = false; withFeature = false; cleanup(); toast.dismiss(); globalThis.fetch = original })

const task = (n: number) => ({
  id: `t${n}`, title: `Late ${n}`, status_id: 'open', project_id: 'p1', parent_task_id: null, milestone_id: 'm1', assignee_ids: [],
  description: '', blocked: false, number: n, version: 3,
})

let none = false
let withFeature = false

function open(deleteStatus = 200, gate?: Promise<void>, bulkGate?: Promise<void>) {
  const calls: { method: string; path: string; search: string; body: string }[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    const body = init?.body ? String(init.body) : input instanceof Request && method !== 'GET' ? await input.clone().text() : ''
    if (method !== 'GET') calls.push({ method, path: url.pathname, search: url.search, body })
    if (method === 'DELETE' && url.pathname.endsWith('/milestones/m1')) {
      return deleteStatus === 200 ? Response.json({}) : Response.json({ error: 'The milestone changed' }, { status: deleteStatus })
    }
    if (method === 'POST' && gate) await gate
    if (method === 'POST' && bulkGate && !url.pathname.endsWith('/milestones')) await bulkGate
    if (method === 'POST' && url.pathname.endsWith('/milestones')) return Response.json({ id: 'm9', name: 'Launch', target_at: '2030-12-31', project_id: 'p1', position: 1, version: 1 })
    if (method !== 'GET') return Response.json({ entries: [], items: [] })
    if (url.pathname.endsWith('/milestones')) return Response.json({ items: none ? [] : [{ id: 'm1', name: 'Launch', target_at: '2030-12-31', project_id: 'p1', position: 1, version: 1 }], next_cursor: null })
    if (url.pathname.endsWith('/features')) return Response.json({ features: withFeature ? ['t1'] : [] })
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

test('Undo shows the milestone again at once, before the restore has answered', async () => {
  let release!: () => void
  const calls = open(200, new Promise<void>((resolve) => { release = resolve }))
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Launch' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  await waitFor(() => expect(!!screen.queryByRole('button', { name: 'Actions for Launch' })).toBe(false))
  fireEvent.click(await screen.findByText('Undo'))
  await waitFor(() => expect(screen.getByRole('button', { name: 'Actions for Launch' })).toBeTruthy())
  expect(calls.some((call) => call.method === 'POST' && call.path.endsWith('/milestones'))).toBe(true)
  release()
}, 20_000)

test('Enter in the Name box moves to the Date box, and Enter in the Date box saves', async () => {
  none = true
  const calls = open()
  fireEvent.click(await screen.findByRole('button', { name: 'Add milestone' }))
  const name = await screen.findByRole('textbox', { name: 'Name' })
  await userEvent.setup().type(name, 'Beta{Enter}')
  const date = screen.getByRole('textbox', { name: 'New date' })
  expect(document.activeElement).toBe(date)
  expect(calls.some((call) => call.method === 'POST')).toBe(false)
  await userEvent.setup().type(date, 'dec 20{Enter}')
  await waitFor(() => expect(calls.some((call) => call.method === 'POST' && call.body.includes('Beta'))).toBe(true))
}, 20_000)

test('after Undo recreates a milestone with a new id, a second delete uses that id', async () => {
  let release!: () => void
  const calls = open(200, undefined, new Promise<void>((resolve) => { release = resolve }))
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Launch' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  fireEvent.click(await screen.findByText('Undo'))
  await waitFor(() => expect(calls.some((call) => call.method === 'POST' && call.path.endsWith('/milestones'))).toBe(true))
  await new Promise((resolve) => setTimeout(resolve, 100))
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Launch' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  await waitFor(() => expect(calls.filter((call) => call.method === 'DELETE').map((call) => call.path.split('/').at(-1))).toEqual(['m1', 'm9']))
  release()
}, 20_000)

test('a feature row has the same grid as its milestone row: four cells, a chevron or empty slot before it and a menu space after it, so the icon sits 32 px from the edge', async () => {
  withFeature = true
  open()
  const chevron = await screen.findByRole('button', { name: 'Open Launch' }).catch(() => null)
  if (chevron) fireEvent.click(chevron)
  const row = (await screen.findByText('Late 1')).closest('button')!
  expect(row.children).toHaveLength(4)
  expect(row.className).toContain('grid-cols-(--milestone-columns)')
  expect(row.className).not.toMatch(/(^| )p[lrx]-/)
  const wrapper = row.parentElement!
  expect(wrapper.children).toHaveLength(3)
  expect(wrapper.children[1].tagName).toBe('BUTTON')
  const milestoneGrid = screen.getByText('Launch').closest('[class*="grid-cols-(--milestone-columns)"]')!
  expect(milestoneGrid.className).toContain('gap-2')
}, 20_000)
