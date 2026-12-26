import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ObjectivePicker } from '../planning/ObjectivePicker'
import { HomePage } from './HomePage'
import { ServeChips } from './ServeChips'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const late = { id: 't1', title: 'Late job', status_id: 'open', project_id: 'p1', parent_task_id: null, milestone_id: 'm1', assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, version: 1, due_at: '2020-01-01T09:00:00Z' }

function open() {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if ((init?.method ?? 'GET') !== 'GET') return Response.json({})
    if (url.pathname.endsWith('/milestones')) return Response.json({ items: [{ id: 'm1', name: 'Launch', target_at: '2030-01-01', project_id: 'p1', position: 1, version: 1 }], next_cursor: null })
    if (url.pathname.endsWith('/statuses')) return Response.json({ items: [{ id: 'open', name: 'Todo', category: 'unstarted' }], next_cursor: null })
    if (url.pathname.endsWith('/tasks')) return Response.json({ items: [late], next_cursor: null })
    return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Meridian patient portal', key: 'MPP' }], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
}

test('the project title has its own line at 20 px and cuts with a title tip instead of wrapping', async () => {
  open()
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 }).className).toContain('truncate'))
  const title = screen.getByRole('heading', { level: 1 })
  expect(title.className).toContain('text-xl')
  expect(title.getAttribute('title')).toBe('Meridian patient portal')
  expect(title.parentElement!.className).not.toContain('justify-between')
})

test('Slipping comes before Milestones on the first screen', async () => {
  open()
  const slipping = await screen.findByLabelText('Slipping')
  const milestones = await screen.findByLabelText('Milestones')
  expect(Boolean(slipping.compareDocumentPosition(milestones) & Node.DOCUMENT_POSITION_FOLLOWING)).toBe(true)
}, 20_000)

test('the Serves line holds the chips and one + Add chip, and no boxed picker', () => {
  render(<MemoryRouter><ServeChips serves={[]} period="2026-Q4" add={<ObjectivePicker bare options={[{ id: 'o1', name: 'Grow', group: 'Yours', hint: '' }]} selected={[]} onChange={() => {}} />} /></MemoryRouter>)
  expect(screen.getAllByRole('combobox').length).toBe(1)
  expect(screen.getByRole('combobox').className).not.toContain('border')
  expect(screen.getByRole('combobox').textContent).toBe('Add')
  fireEvent.click(screen.getByRole('combobox'))
  expect(screen.getByPlaceholderText('Search objectives')).toBeTruthy()
})

test('the task count is a 16 px semibold line with tabular numbers and the status words are 14 px muted', async () => {
  open()
  const count = (await screen.findByText(/tasks done/)).closest('p')!
  expect(count.className).toContain('text-lg leading-6')
  expect(count.className).toContain('font-semibold')
  expect(count.className).toContain('tabular-nums')
  const status = (await screen.findAllByText(/At risk|On track/))[0].closest('p')!
  expect(status.className).toContain('text-sm')
  expect(status.className).toContain('text-muted-foreground')
})
