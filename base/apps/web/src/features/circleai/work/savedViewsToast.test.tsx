import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { WorkPage } from './WorkPage'
import { wideScreen } from '@/test/wide'

wideScreen()

const originalFetch = globalThis.fetch
afterEach(async () => { cleanup(); document.body.replaceChildren(); globalThis.fetch = originalFetch; window.localStorage.clear(); (await import('sonner')).toast.dismiss() })

const row = { id: 'a', title: 'Mine', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: ['m1'], description: '', description_json: null, collab_epoch: 'e1', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'low', number: 1, position: 1, created_at: '2026-12-14T09:00:00Z', updated_at: '2026-12-14T09:00:00Z' }

function mount() {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/\/statuses/.test(url)) return Response.json({ items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] })
    if (/\/tasks\/?(\?|$)/.test(url)) return Response.json({ items: [row], next_cursor: null })
    if (/\/features/.test(url)) return Response.json({ features: [] })
    return Response.json({ items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(
    <ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>,
    { role: 'owner', path: '/projects/p1/work?owner=m1' },
  )
}
const stored = () => JSON.parse(window.localStorage.getItem('circleai.work.views.p1') ?? '[]') as { name: string }[]

test('Save view says "View saved"; Delete says "View deleted" and Undo brings the view back', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 })
  window.localStorage.clear()
  mount()
  await screen.findByText('Mine', {}, { timeout: 15000 })
  await user.click(screen.getByRole('button', { name: 'Save view' }))
  await user.type(await screen.findByLabelText('View name'), 'My list{Enter}')
  expect(await screen.findByText('View saved')).toBeTruthy()
  expect(stored().map((view) => view.name)).toEqual(['My list'])
  await user.click(screen.getByRole('button', { name: /All work/ }))
  await user.click(await screen.findByRole('menuitem', { name: 'My list' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  expect(await screen.findByText('View deleted')).toBeTruthy()
  expect(stored()).toEqual([])
  await user.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(stored().map((view) => view.name)).toEqual(['My list']))
}, 60_000)
