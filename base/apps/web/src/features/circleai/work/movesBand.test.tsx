import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { WorkPage } from './WorkPage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const kr = (moves: unknown[]) => ({ id: 'k1', name: 'Bookings', unit: 'number', how: 'typed', start: 0, target: 10, actual: 1, percent: 10, state: 'on_track', owner: { id: 'u1', name: 'M' }, can_type: true, history: [], moves })

function show(moves: unknown[]) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const path = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x').pathname
    if (/\/objectives$/.test(path)) return Response.json({ period: '2026-Q4', start: '2026-10-01', end: '2026-12-31', can_edit: true, gone: 50, projects: [], members: [], teams: [], objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', owner: { id: 'u1', name: 'M' }, project_ids: [], level: 'company', key_results: [kr(moves)] }] })
    if (/\/tasks$/.test(path)) return Response.json({ items: [], next_cursor: null })
    if (/\/statuses/.test(path)) return Response.json({ items: [{ id: 'open', name: 'Todo', category: 'unstarted' }], next_cursor: null })
    if (/\/members/.test(path)) return Response.json({ items: [], next_cursor: null })
    return Response.json({ items: [], proposal: null, links: [], declined: [], meetings: [], features: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { path: '/projects/p1/work' })
}

test('the Moves box is hidden when no key result moves this project, and shown when one does', async () => {
  show([{ project_id: 'p2' }])
  await screen.findByRole('heading', { level: 1 })
  await new Promise((resolve) => setTimeout(resolve, 300))
  expect(screen.queryByText('Moves no key results')).toBeNull()
  cleanup()
  show([{ project_id: 'p1' }])
  await waitFor(() => expect(screen.getByText('Moves 1 key result')).not.toBeNull())
})
