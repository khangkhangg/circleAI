import { afterEach, beforeEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { toast } from 'sonner'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { RoadmapPage } from './RoadmapPage'

const original = globalThis.fetch
beforeEach(() => localStorage.clear())
afterEach(() => { cleanup(); globalThis.fetch = original; toast.dismiss() })

const task = { id: 't1', title: 'Wire the form', due_at: '2030-01-05T12:00:00Z', due_start_at: null, description: '', parent_task_id: null, milestone_id: 'm1', status_id: 'open', assignee_ids: [] } as unknown as TaskRecord
const milestone = { id: 'm1', name: 'Design', target_at: '2030-01-01T12:00:00Z', project_id: 'p1', position: 1, version: 1 }
const routes: [RegExp, unknown][] = [
  [/\/milestones/, { items: [milestone], next_cursor: null }],
  [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }], next_cursor: null }],
  [/\/features/, { features: [] }],
  [/\/tasks(\?|$)/, { items: [task], next_cursor: null }],
]

function Where() {
  return <output data-testid="where">{useLocation().search}</output>
}

function open(search: string, role: 'owner' | 'guest' = 'owner') {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    calls.push(`${init?.method ?? (input instanceof Request ? input.method : 'GET')} ${new URL(url, 'http://x').pathname}`)
    return Response.json(routes.find(([pattern]) => pattern.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(
    <ShortcutProvider><Routes><Route path="/projects/:projectId/roadmap" element={<><RoadmapPage /><Where /></>} /></Routes></ShortcutProvider>,
    { path: `/projects/p1/roadmap${search}`, role },
  )
  return calls
}

test('a milestone row opens its panel with title, rows, count and linked work', async () => {
  open('')
  fireEvent.click(await screen.findByRole('button', { name: 'Design' }))
  expect(await screen.findByRole('textbox', { name: 'Name' })).toBeTruthy()
  expect(screen.getByTestId('where').textContent).toContain('milestone=m1')
  expect(screen.getByText('0 of 1 tasks done')).toBeTruthy()
  for (const row of ['Target date', 'Status', 'Project']) expect(screen.getAllByText(row).length).toBeGreaterThan(0)
  expect(screen.getAllByText('Wire the form').length).toBeGreaterThan(0)
})

test('the address opens the panel, Esc closes it and focus goes back to the row', async () => {
  open('?milestone=m1')
  expect(await screen.findByRole('textbox', { name: 'Name' })).toBeTruthy()
  fireEvent.keyDown(document.body, { key: 'Escape' })
  await waitFor(() => expect(!!screen.queryByRole('textbox', { name: 'Name' })).toBe(false))
  expect(screen.getByTestId('where').textContent).not.toContain('milestone')
  await waitFor(() => expect(document.activeElement?.getAttribute('data-milestone-row')).toBe('m1'))
})

test('renaming saves, and Delete hides the row with an Undo that cancels the request', async () => {
  const calls = open('?milestone=m1')
  const name = await screen.findByRole('textbox', { name: 'Name' })
  fireEvent.change(name, { target: { value: 'Design review' } })
  fireEvent.blur(name)
  await waitFor(() => expect(calls.some((call) => call.startsWith('PATCH') || call.startsWith('PUT'))).toBe(true))
  fireEvent.click(screen.getByRole('button', { name: 'More' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete milestone' }))
  fireEvent.click(await screen.findByText('Undo'))
  expect(calls.some((call) => call.startsWith('DELETE'))).toBe(false)
})

test('a guest reads the panel and has no editor or Delete', async () => {
  open('?milestone=m1', 'guest')
  expect(await screen.findByRole('heading', { name: 'Design' })).toBeTruthy()
  expect(screen.queryByRole('textbox', { name: 'Name' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'More' }))
  expect(await screen.findByRole('menuitem', { name: 'Copy link' })).toBeTruthy()
  expect(screen.queryByRole('menuitem', { name: 'Delete milestone' })).toBeNull()
})
