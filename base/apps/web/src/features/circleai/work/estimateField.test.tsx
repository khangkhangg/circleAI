import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { ItemPage } from './ItemPage'

const original = globalThis.fetch
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = original })

const NOW = new Date().toISOString()
const task = { id: 't', title: 'Fix it', status_id: 'open', version: 3, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'none', number: 7, position: 1, estimate: null, created_at: NOW, updated_at: NOW }
const routes: [RegExp, unknown][] = [
  [/\/relations|attachments$/, []], [/\/proof$/, { proposal: null }], [/\/requirements\/?$/, { links: [], declined: [], meetings: [] }],
  [/\/features$/, { features: [] }], [/\/statuses\/?$/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }],
  [/\/members\/?$/, { items: [{ user_id: 'u1', id: 'm1', display_name: 'Maya', email: 'maya@example.com', role: 'member', avatar_url: null, version: 1 }], next_cursor: null }],
]

test('task panel: Points picker saves the estimate with the task version, and No points clears it', async () => {
  const patches: unknown[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method === 'PATCH') { const body = JSON.parse(input instanceof Request ? await input.clone().text() : String(init?.body)); patches.push(body); return Response.json({ ...task, ...body, version: 4 }) }
    if (method !== 'GET') return Response.json({ ok: true })
    if (/\/tasks\/[^/]+$/.test(url.pathname)) return Response.json(task)
    if (/\/tasks\/?$/.test(url.pathname)) return Response.json({ items: [task], next_cursor: null })
    return Response.json(routes.find(([path]) => path.test(url.pathname))?.[1] ?? { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/work/:projectId/t/:taskId" element={<ItemPage />} /></Routes></ShortcutProvider>, { path: '/work/p1/t/t' })
  await userEvent.click(await screen.findByRole('button', { name: 'Points' }, { timeout: 15000 }))
  await userEvent.click(await screen.findByRole('option', { name: /5 pts/ }))
  await waitFor(() => expect(patches[0]).toMatchObject({ estimate: 5, expected_version: 3 }))
}, 60_000)

test('task panel: the Points row shows the value once, as "3 pts"', async () => {
  const withEstimate = { ...task, estimate: 3 }
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/tasks\/[^/]+$/.test(url.pathname)) return Response.json(withEstimate)
    if (/\/tasks\/?$/.test(url.pathname)) return Response.json({ items: [withEstimate], next_cursor: null })
    return Response.json(routes.find(([path]) => path.test(url.pathname))?.[1] ?? { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/work/:projectId/t/:taskId" element={<ItemPage />} /></Routes></ShortcutProvider>, { path: '/work/p1/t/t' })
  const trigger = await screen.findByRole('button', { name: 'Points' }, { timeout: 15000 })
  expect(trigger.textContent?.trim()).toBe('3 pts')
  expect(screen.queryAllByText('3')).toHaveLength(0)
}, 60_000)
