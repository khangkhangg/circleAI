import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

// the compiler hoists reads out of handlers, so a group with no milestone must not hit a `!` read
test('Home renders a task that belongs to no milestone', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (url.pathname.endsWith('/milestones')) return Response.json({ items: [{ id: 'm1', name: 'Launch', target_at: '2030-01-01', project_id: 'p1', position: 1, version: 1 }], next_cursor: null })
    if (url.pathname.endsWith('/statuses')) return Response.json({ items: [{ id: 'open', name: 'Todo', category: 'unstarted' }], next_cursor: null })
    if (url.pathname.endsWith('/tasks')) return Response.json({ items: [{ id: 't1', title: 'Loose task', status_id: 'open', milestone_id: null, project_id: 'p1', parent_task_id: null, due_at: null }], next_cursor: null })
    if (url.pathname.endsWith('/projects')) return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null })
    return Response.json({ scope: [], dates: [], can_edit: true, notes: [], projects: [], objectives: [], waiting: [], items: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  expect((await screen.findAllByText('Launch')).length).toBeGreaterThan(0)
})
