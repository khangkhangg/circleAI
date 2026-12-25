import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ItemPage } from './ItemPage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const task = { id: 't', title: 'Fix it', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, field_values: [], labels: [], created_at: '2026-12-10T09:00:00Z', updated_at: '2026-12-10T09:00:00Z', due_at: null, start_at: null, number: 1 }
const maya = { user_id: 'u1', id: 'm1', display_name: 'Maya Okafor', email: 'maya@example.com', role: 'member', avatar_url: null, version: 1, can_change_role: false, can_remove: false, can_transfer_ownership: false }

function open(comments: object[]) {
  const posted: { body_json: unknown }[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method === 'POST' && url.pathname.endsWith('/comments')) {
      posted.push(JSON.parse(input instanceof Request ? await input.clone().text() : String(init?.body)))
      return Response.json({ id: 'c9' })
    }
    if (/\/members\/?$/.test(url.pathname)) return Response.json({ items: [maya], next_cursor: null })
    if (/\/comments\/?$/.test(url.pathname)) return Response.json({ items: comments, next_cursor: null })
    if (/\/tasks\/t$/.test(url.pathname)) return Response.json(task)
    if (/\/tasks\/?$/.test(url.pathname)) return Response.json({ items: [task], next_cursor: null })
    if (/(relations|attachments)$/.test(url.pathname)) return Response.json([])
    if (/requirements$/.test(url.pathname)) return Response.json({ links: [], declined: [], meetings: [] })
    if (/features$/.test(url.pathname)) return Response.json({ features: [] })
    if (/proof$/.test(url.pathname)) return Response.json({ proposal: null })
    return Response.json({ items: [], next_cursor: null, features: [], links: [], declined: [], meetings: [] })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/work/:projectId/:taskId" element={<ItemPage />} /></Routes>, { path: '/work/p1/t' })
  return posted
}

test('a picked member goes out as a mention node, so the server can tell them', async () => {
  const posted = open([])
  const user = userEvent.setup()
  const box = (await screen.findByPlaceholderText('Write a comment')) as HTMLTextAreaElement
  await user.type(box, 'hi @Ma')
  await user.click(await screen.findByRole('option', { name: /Maya Okafor/ }))
  await user.type(screen.getByPlaceholderText('Write a comment'), 'please look{Enter}')
  await waitFor(() => expect(posted).toHaveLength(1))
  const content = (posted[0].body_json as { content: { type: string; props?: { userId: string } }[] }[])[0].content
  expect(content.find((node) => node.type === 'mention')?.props?.userId).toBe('u1')
}, 30_000)

test('a posted comment shows the mentioned member as a chip', async () => {
  open([{ id: 'c1', body: 'hello @Maya Okafor', body_json: null, author_id: 'u1', created_at: '2026-12-10T09:00:00Z', updated_at: '2026-12-10T09:00:00Z', version: 1, can_edit: true, can_delete: true }])
  const chip = await screen.findByText('@Maya Okafor')
  expect(chip.closest('[data-slot="page-mention"]')).not.toBeNull()
}, 30_000)

test('the suggestion list stays open for a name with a space (UA20)', async () => {
  open([])
  const box = (await screen.findByPlaceholderText('Write a comment')) as HTMLTextAreaElement
  await userEvent.setup().type(box, 'hi @Maya Ok')
  expect(await screen.findByRole('option', { name: /Maya Okafor/ })).toBeTruthy()
})

test('the comment composer shows an emoji icon button, not ":)" text', async () => {
  open([])
  const button = await screen.findByRole('button', { name: 'Add emoji' })
  expect(button.querySelector('svg')).not.toBeNull()
  expect(screen.queryByText(':)')).toBeNull()
})
