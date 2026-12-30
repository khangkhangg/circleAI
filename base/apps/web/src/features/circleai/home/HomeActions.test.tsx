import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const task = (n: number) => ({ id: `t${n}`, title: `Late ${n}`, status_id: 'open', project_id: 'p1', parent_task_id: null, milestone_id: 'm1', assignee_ids: [], description: '', blocked: false, number: n, due_at: '2020-01-01T12:00:00Z', version: 1, updated_at: '2026-01-01', created_at: '2026-01-01' })
const calls: { method: string; path: string; body: unknown }[] = []

function open() {
  calls.length = 0
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method !== 'GET') {
      const text = init?.body ? String(init.body) : input instanceof Request ? await input.clone().text() : ''
      calls.push({ method, path: url.pathname, body: text ? JSON.parse(text) : null })
      return Response.json({ ok: true, id: 'n1' })
    }
    if (url.pathname.endsWith('/releases')) return Response.json({ releases: [{ id: 'r1', name: 'v1', launch_date: '2030-12-31', status: 'planned', label: null, milestone_ids: [] }], history: [] })
    if (url.pathname.endsWith('/milestones')) return Response.json({ items: [{ id: 'm1', name: 'Launch', target_at: '2030-12-31', project_id: 'p1', position: 1, version: 1 }], next_cursor: null })
    if (url.pathname.endsWith('/statuses')) return Response.json({ items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] })
    if (url.pathname.endsWith('/tasks')) return Response.json({ items: [1, 2, 3, 4, 5, 6, 7, 8].map(task), next_cursor: null })
    return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
}

test('the page names the project and the headline, launch date and overdue count are links', async () => {
  open()
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Atlas'))
  expect(screen.getByText(/of 8 tasks done/).closest('a')!.getAttribute('href')).toBe('/projects/p1/work')
  expect(screen.getByText(/overdue/, { selector: 'a' }).getAttribute('href')).toBe('/projects/p1/work?show=overdue')
  expect(screen.getByText(/^Launch .*2030/).closest('a')!.getAttribute('href')).toBe('/projects/p1/roadmap')
})

test('the More menu lists work, settings and copy link, and focus returns to it on Escape', async () => {
  open()
  const more = await screen.findByRole('button', { name: 'More' })
  fireEvent.click(more)
  expect((await screen.findByText('Open work')).closest('a')!.getAttribute('href')).toBe('/projects/p1/work')
  expect(screen.getByText('Project settings').closest('a')!.getAttribute('href')).toBe('/tasks/projects/p1/settings')
  expect(screen.getByText('Copy link')).toBeTruthy()
  fireEvent.keyDown(document.querySelector('[role="menu"]')!, { key: 'Escape' })
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(document.querySelector('[role="menu"]')).toBeNull()
  expect(document.activeElement).toBe(more)
}, 90_000)

test('Slipping shows a few rows and the rest open in place', async () => {
  open()
  const slipping = await screen.findByRole('region', { name: 'Slipping' })
  const before = within(slipping).getAllByText(/^Late \d/).length
  expect(before).toBeLessThan(8)
  fireEvent.click(within(slipping).getByRole('button', { name: /more$/ }))
  expect(within(slipping).getAllByText(/^Late \d/).length).toBe(8)
  expect(within(slipping).queryByRole('link', { name: /more$/ })).toBeNull()
}, 60_000)

test('Add milestone is an inline row that creates the milestone', async () => {
  open()
  fireEvent.change(await screen.findByPlaceholderText('Add milestone'), { target: { value: 'Beta' } })
  fireEvent.submit(screen.getByPlaceholderText('Add milestone').closest('form')!)
  await waitFor(() => expect(calls.some((call) => call.method === 'POST' && (call.body as { name?: string })?.name === 'Beta')).toBe(true))
})

test('the loading state keeps the Home layout', () => {
  globalThis.fetch = (() => new Promise(() => {})) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  expect(document.querySelector('.work-list [aria-busy="true"]')).toBeTruthy()
})

test('a milestone row has a menu with Open, Rename, Open on roadmap and Copy link', async () => {
  open()
  fireEvent.click(await screen.findByRole('button', { name: 'Actions for Launch' }))
  for (const name of ['Open', 'Rename', 'Open on roadmap', 'Copy link']) expect(await screen.findByRole('menuitem', { name })).toBeTruthy()
})
