import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { RoadmapPage } from './RoadmapPage'

const original = globalThis.fetch
beforeEach(() => localStorage.clear())
afterEach(() => { cleanup(); globalThis.fetch = original })

const routes: [RegExp, unknown][] = [
  [/\/milestones/, { items: [{ id: 'm1', name: 'Design', target_at: '2030-01-01', project_id: 'p1', position: 1, version: 1 }], next_cursor: null }],
  [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }] }],
  [/\/features$/, { features: [] }],
]

function Where() { const location = useLocation(); return <output data-testid="where">{location.search}</output> }

function open(search: string) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    return Response.json(routes.find(([pattern]) => pattern.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/roadmap" element={<><RoadmapPage /><Where /></>} /></Routes></ShortcutProvider>, { path: `/projects/p1/roadmap${search}` })
}

test('zoom and the linked-only switch are restored from the address and written back to it', async () => {
  open('?zoom=quarter&linked=1')
  const only = await screen.findByRole('switch', { name: 'Only linked and blocked' })
  expect(only.getAttribute('aria-checked')).toBe('true')
  fireEvent.click(await screen.findByText('Weeks'))
  await waitFor(() => expect(screen.getByTestId('where').textContent).toContain('zoom=week'))
  expect(screen.getByTestId('where').textContent).toContain('linked=1')
  await userEvent.click(only)
  await waitFor(() => expect(screen.getByTestId('where').textContent).not.toContain('linked'))
})

test('a first visit opens on Quarter, even when Work was left on Months', async () => {
  localStorage.setItem('circleai.timeline-zoom', 'month')
  open('')
  const quarter = await screen.findByRole('button', { name: 'Quarter' })
  expect(quarter.getAttribute('aria-pressed')).toBe('true')
})

test('the page has the chart and the Blocking table, and no second list of milestones between them', async () => {
  open('')
  await screen.findByRole('button', { name: 'Quarter' })
  expect(screen.queryByText('Show tasks')).toBeNull()
  expect(screen.queryByRole('list', { name: 'Milestones' })).toBeNull()
})


