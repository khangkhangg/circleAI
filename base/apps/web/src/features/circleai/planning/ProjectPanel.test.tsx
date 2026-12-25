import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ProjectsPage } from './ProjectsPage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const row = {
  id: 'p1', name: 'Meridian', rank: 1, state: 'on_track', reason: null, done: 1, total: 4, finished: false, due: '2026-12-01', days: null,
  start: null, lead: { id: 'u1', name: 'Dana Lee' }, serves: [], hidden_objective: false, feeds: [], money: false, value: null, cost: null,
  why: null, roi: null, typed_by: null, typed_at: null, can_value: false, mine: false,
  milestones: [{ id: 'm1', name: 'Beta', done: 1, total: 4, state: 'in_progress', due: '2026-11-01', proposed: null }],
  flags: [], people: [], link_blocked: 0, archived: false,
}

function Where() {
  return <output data-testid="where">{useLocation().search}</output>
}

function show(canRank: boolean, search = '?project=p1') {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/portfolio/.test(url.pathname)) {
      return Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: canRank, projects: [row], objectives: [], on_track: 0, results: 0, members: [], sum: { projects: 1, value: 0, cost: 0, roi: null }, truncated: false, total_projects: 1 })
    }
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects" element={<><ProjectsPage /><Where /></>} /></Routes>, { path: `/projects${search}` })
}

test('the address opens the project panel with lead, dates, milestones and the settings link', async () => {
  show(true)
  expect(await screen.findByRole('button', { name: 'Project settings' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Project settings' }).getAttribute('href')).toBe('/tasks/projects/p1/settings')
  expect(screen.getByText('Milestones')).toBeTruthy()
  expect(screen.getByText('Dates')).toBeTruthy()
})

test('a member reads the panel: no settings link and the lead is not a picker', async () => {
  show(false)
  expect(await screen.findByText('Milestones')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Project settings' })).toBeNull()
  expect(screen.queryByRole('button', { name: 'Dana Lee' })).toBeNull()
})

test('picking a row writes it to the address and closing removes it', async () => {
  show(false, '')
  fireEvent.click((await screen.findAllByText('Meridian'))[0])
  await waitFor(() => expect(screen.getByTestId('where').textContent).toContain('project=p1'))
  fireEvent.click(screen.getAllByRole('button', { name: 'Close panel' }).at(-1)!)
  await waitFor(() => expect(screen.getByTestId('where').textContent).not.toContain('project='))
})
