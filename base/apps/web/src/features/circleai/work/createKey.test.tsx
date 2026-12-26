import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { WorkPage } from './WorkPage'

/** N4-20: C pressed while the page still loads opens the New task row once the data is there. */
const original = globalThis.fetch
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = original })

test('C before the data has loaded still opens the New task row', async () => {
  let release = () => {}
  const gate = new Promise<void>((resolve) => { release = resolve })
  const NOW = new Date().toISOString()
  const routes: [RegExp, unknown][] = [
    [/\/relations|attachments$/, []], [/\/proof$/, { proposal: null }], [/\/requirements\/?$/, { links: [], declined: [], meetings: [] }],
    [/\/features$/, { features: [] }], [/\/statuses\/?$/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }],
    [/\/members\/?$/, { items: [{ user_id: 'u1', id: 'm1', display_name: 'Maya', email: 'maya@example.com', role: 'member', avatar_url: null, version: 1 }], next_cursor: null }],
  ]
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method !== 'GET') return Response.json({ ok: true })
    await gate
    const hit = routes.find(([path]) => path.test(url.pathname))?.[1]
    if (/\/tasks\/?$/.test(url.pathname)) return Response.json({ items: [{ id: 't', title: 'Fix it', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'none', number: 7, position: 1, created_at: NOW, updated_at: NOW }], next_cursor: null })
    return Response.json(hit ?? { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { path: '/projects/p1/work' })
  await userEvent.keyboard('c')
  release()
  expect(await screen.findByRole('textbox', { name: 'New task' }, { timeout: 15000 })).toBeTruthy()
}, 60_000)
