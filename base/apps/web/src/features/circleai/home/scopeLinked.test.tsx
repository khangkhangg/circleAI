import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const line = (id: string, title: string) => ({ id, title, in_scope: 1, moved_to: null, created_at: '2026-01-01', history: [{ what: 'Added', note: null, by_name: 'Maya', at: '2026-01-01' }] })
const feature = { id: 'f1', title: 'Billing', status_id: 'open', project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, number: 1, version: 1, created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z', due_at: null, field_values: [] }

test('the Tasks done header shows when one line of two is linked, and the unlinked line has no bar', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (url.pathname.endsWith('/features')) return Response.json({ features: ['f1'] })
    if (url.pathname.endsWith('/tasks')) return Response.json({ items: [feature], next_cursor: null })
    if (url.pathname.endsWith('/milestones') || url.pathname.endsWith('/statuses')) return Response.json({ items: [], next_cursor: null })
    return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null, scope: [line('l1', 'Billing'), line('l2', 'Invoices')], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [], members: [] })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  expect(await screen.findByText('Tasks done')).toBeTruthy()
  expect(await screen.findByText('Invoices')).toBeTruthy()
  expect(screen.getAllByText('Tasks done')).toHaveLength(1)
}, 30_000)
