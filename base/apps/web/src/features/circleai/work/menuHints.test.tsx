import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen } from '@testing-library/react'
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

test('the ... menu shows the Shift+S and Shift+F hints (N7-04)', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/tasks\/[^/]+$/.test(url.pathname)) return Response.json(task)
    if (/\/tasks\/?$/.test(url.pathname)) return Response.json({ items: [task], next_cursor: null })
    return Response.json(routes.find(([path]) => path.test(url.pathname))?.[1] ?? { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/work/:projectId/t/:taskId" element={<ItemPage />} /></Routes></ShortcutProvider>, { path: '/work/p1/t/t' })
  await userEvent.click(await screen.findByRole('button', { name: 'More actions' }))
  const start = await screen.findByRole('menuitem', { name: /Set start date/ })
  expect(start.textContent).toContain('Shift')
  expect((await screen.findByRole('menuitem', { name: /Change feature/ })).textContent).toContain('Shift')
})
