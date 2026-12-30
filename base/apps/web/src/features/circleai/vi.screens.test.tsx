import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { setLanguage } from './i18n'
import { Palette } from './palette/Palette'
import { PaletteView } from './palette/PaletteView'
import { ProjectsPage } from './planning/ProjectsPage'
import { Sidebar } from './shell/Sidebar'

const originalFetch = globalThis.fetch
afterEach(() => {
  cleanup()
  setLanguage('en')
  globalThis.fetch = originalFetch
})

const person = { id: 'u', name: 'Maya' }
const row = { id: 'p', name: 'Portal', rank: 1, done: 3, total: 5, finished: false, state: 'at_risk', reason: '', due: null, days: null, lead: person, serves: [], hidden_objective: false, feeds: [], money: false, value: 0, cost: 0, why: null, roi: null, typed_by: null, typed_at: null, can_value: false, mine: true, start: null, milestones: [] }
const portfolio = { period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects: [row], objectives: [{ id: 'o', name: 'Launch', project_ids: ['p'], on_track: 0, results: 0 }], on_track: 0, results: 0, members: [], sum: { projects: 1, value: 0, cost: 0, roi: null } }

test('the sidebar, the palette and the Projects tabs show Vietnamese when it is on', async () => {
  setLanguage('vi')
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    return Response.json(/portfolio/.test(url) ? portfolio : /insights/.test(url) ? { problems: [], improvements: [], due: [] } : { items: [], next_cursor: null, features: [], entries: [] })
  }) as typeof fetch
  render(
    <MemoryRouter>
      <Sidebar role="member" workspace="Harbor" user="Maya" projects={[{ id: 'p', name: 'Portal', docs: [] }]} activeProject="p" inbox={0} myTasks={0} />
    </MemoryRouter>,
  )
  await waitFor(() => expect(screen.getAllByText(/Hộp thư/).length).toBeGreaterThan(0))
  for (const word of ['Tìm kiếm', 'Ghi âm', 'Việc của tôi', 'Dự án mới']) expect(screen.getAllByText(word).length).toBeGreaterThan(0)
  for (const word of ['Search', 'Record', 'Inbox', 'My tasks', 'Projects', 'Objectives', 'Insights', 'New project']) expect(screen.queryByText(word)).toBeNull()
  cleanup()

  renderWithWorkspace(<Palette onClose={() => {}} onNewTask={() => {}} />)
  await waitFor(() => expect(screen.getAllByText('Công việc mới').length).toBeGreaterThan(0))
  expect(screen.queryByText('New task')).toBeNull()
  cleanup()

  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  await waitFor(() => expect(screen.getAllByText('Mục tiêu').length).toBeGreaterThan(0))
  // below 1100 px the toggle reads "Objective"
  expect(screen.getAllByText('Mục tiêu').length).toBeGreaterThan(0)
  expect(screen.queryByText('Mine')).toBeNull()
  expect(screen.queryByText('By objective')).toBeNull()
})

test('what people typed is never translated', () => {
  setLanguage('vi')
  render(
    <MemoryRouter>
      <Sidebar role="member" workspace="Harbor" user="Maya" projects={[{ id: 'p', name: 'Inbox', docs: [] }]} activeProject="p" inbox={0} myTasks={0} />
      <PaletteView query="" onQueryChange={() => {}} onClose={() => {}} groups={[{ heading: 'Tasks', items: [{ id: 't', icon: null, title: 'Today', meta: 'Memory', onSelect: () => {} }] }]} />
    </MemoryRouter>,
  )
  expect(screen.getAllByText('Today').length).toBeGreaterThan(0)
  expect(screen.getAllByText('Memory').length).toBeGreaterThan(0)
  expect(screen.getAllByText('Inbox').length).toBeGreaterThan(0)
  expect(screen.getAllByText('Hộp thư').length).toBeGreaterThan(0)
})
