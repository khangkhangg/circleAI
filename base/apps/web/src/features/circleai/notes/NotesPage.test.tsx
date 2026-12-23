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
