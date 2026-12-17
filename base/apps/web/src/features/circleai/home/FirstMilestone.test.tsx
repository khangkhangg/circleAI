import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

test('the first milestone form takes a typed date like the milestone panel', async () => {
  const posts: unknown[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method === 'POST' && url.pathname.endsWith('/milestones')) {
      posts.push(JSON.parse(init?.body ? String(init.body) : await (input as Request).clone().text()))
      return Response.json({ id: 'm1', name: 'Launch', target_at: '2030-01-01', project_id: 'p1', position: 1, version: 1 })
    }
    if (url.pathname.endsWith('/projects')) return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null })
    return Response.json({ items: [], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  fireEvent.click(await screen.findByRole('button', { name: 'Add milestone' }))
  expect(document.querySelector('input[type="date"][name="date"]')).toBeNull()
  fireEvent.change(screen.getByRole('textbox', { name: 'Name' }), { target: { value: 'Launch' } })
  fireEvent.change(screen.getByRole('textbox', { name: 'New date' }), { target: { value: '2030-01-01' } })
  fireEvent.click(screen.getByRole('button', { name: 'Add milestone' }))
  await waitFor(() => expect(posts).toHaveLength(1))
  expect((posts[0] as { name: string }).name).toBe('Launch')
})

test('with no milestones Invite people is a quiet button in the same row as Add milestone', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (url.pathname.endsWith('/projects')) return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null })
    return Response.json({ items: [], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  const add = await screen.findByRole('button', { name: 'Add milestone' })
  const invite = screen.getByRole('button', { name: 'Invite people' })
  expect(add.parentElement === invite.parentElement).toBe(true)
  expect(add.parentElement!.className).toContain('flex')
})
