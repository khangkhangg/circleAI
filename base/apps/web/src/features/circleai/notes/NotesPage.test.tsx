import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { NotesPage } from './NotesPage'

const original = globalThis.fetch
afterEach(() => {
  globalThis.fetch = original
  cleanup()
})

test('a doc made from a template in a project with no docs space gets a linked space first', async () => {
  const calls: { method: string; path: string; body: Record<string, unknown> }[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init)
    const url = new URL(request.url)
    const method = request.method
    if (method !== 'GET') calls.push({ method, path: url.pathname, body: (await request.json()) as Record<string, unknown> })
    if (method === 'GET' && url.pathname.endsWith('/notes')) return Response.json({ notes: [] })
    if (method === 'GET' && url.pathname.endsWith('/projects')) return Response.json({ items: [{ id: 'p1', name: 'Meridian' }], next_cursor: null })
    if (method === 'GET') return Response.json({ items: [], next_cursor: null })
    const space = { id: 'ts1', name: 'Meridian', version: 1, project_id: url.pathname.includes('ts1') ? 'p1' : null }
    return Response.json(url.pathname.includes('/pages') ? { id: 'pg1' } : space, { status: 201 })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/notes" element={<NotesPage />} /></Routes>, { path: '/projects/p1/notes' })
  await userEvent.setup().click(await screen.findByRole('button', { name: 'New from template' }))
  const search = await screen.findByPlaceholderText('Search templates')
  fireEvent.change(search, { target: { value: 'Test plan' } })
  fireEvent.keyDown(search, { key: 'Enter' })
  await waitFor(() => expect(calls.some((call) => call.path.endsWith('pages') && call.body.teamspace_id === 'ts1')).toBe(true))
  expect(calls.find((call) => call.method === 'PATCH')?.body.project_id).toBe('p1')
})

function serve(notes: unknown[], pages: unknown[] = []) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const { pathname } = new URL(new Request(input).url)
    if (pathname.endsWith('/notes')) return Response.json({ notes })
    if (pathname.endsWith('/projects')) return Response.json({ items: [{ id: 'p1', name: 'Meridian' }], next_cursor: null })
    if (pathname.endsWith('/teamspaces')) return Response.json({ items: [{ id: 'ts1', name: 'Meridian', version: 1, project_id: 'p1' }] })
    if (pathname.endsWith('/pages')) return Response.json({ items: pages, next_cursor: null })
    return Response.json({})
  }) as unknown as typeof fetch
}

const note = (id: string, title: string, type: string) => ({ id, title, type, state: 'done', created_at: '2026-12-01T09:00:00Z', seconds: 600, people: 2, names: [], project_id: 'p1', tasks: 0, to_decide: 0 })
const mountAt = (search: string) => renderWithWorkspace(<Routes><Route path="/projects/:projectId/notes" element={<NotesPage />} /></Routes>, { path: `/projects/p1/notes${search}` })

test('the type chip comes from the URL', async () => {
  serve([note('n1', 'Weekly sync', 'meeting'), note('n2', 'Quick thought', 'voice_memo')])
  mountAt('?type=voice_memo')
  expect(await screen.findByText('Quick thought')).toBeTruthy()
  expect(screen.queryByText('Weekly sync')).toBeNull()
})

test('the Docs filter has no empty People and Result columns, and note rows stay on one line', async () => {
  serve([note('n1', 'Weekly sync', 'meeting')], [{ id: 'd1', title: 'Plan', teamspace_id: 'ts1', updated_at: '2026-12-02T09:00:00Z' }])
  mountAt('?type=doc')
  const title = await screen.findByText('Plan')
  expect(screen.queryByRole('button', { name: /Sort by people/ })).toBeNull()
  expect(title.closest('[role="row"]')?.querySelectorAll('[role="cell"]').length).toBe(3)
  cleanup()
  mountAt('')
  expect(await screen.findByText('Weekly sync')).toBeTruthy()
  expect(screen.getByText('Weekly sync').className).not.toContain('line-clamp-2')
})

test('the Result column counts waiting drafts, and says nothing when there is nothing', async () => {
  serve([{ ...note('n1', 'Weekly sync', 'meeting'), drafts: 4 }, note('n2', 'Quick thought', 'voice_memo')], [])
  mountAt('')
  expect(await screen.findByText('4 drafts')).toBeTruthy()
  expect(screen.queryByText('No tasks')).toBeNull()
})
