import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ActivityPage } from './activity/ActivityPage'
import { AskPage } from './ask/AskPage'
import { ContextPage } from './context/ContextPage'
import { DecisionsPage } from './decisions/DecisionsPage'
import { HomePage } from './home/HomePage'
import { NotesPage } from './notes/NotesPage'
import { ObjectivesPage } from './planning/ObjectivesPage'
import { ProjectsPage } from './planning/ProjectsPage'
import { RoadmapPage } from './roadmap/RoadmapPage'

/** C51 and the failure rules, one page at a time: loading, a server error, a refusal and nothing yet. */
const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

type Mode = 'loading' | 500 | 403 | 'ok'
let mode: Mode = 'ok'
const rules = { access: 'workspace', guests: 0, ai: 'workspace', audio_delete_days: 30, remote: false, line: '' }
const progress = { period: '2026-Q4', days_left: 0, starts_in: 0, counts: { total: 0, on_track: 0, at_risk: 0, done: 0 }, gone: 100, projects: [], members: [], objectives: [], ended: false, can_edit: true, closed: false, can_rank: true, can_value: true }
const bodies: [string, unknown][] = [
  ['/decisions', { decisions: [], ai_off: false }],
  ['/context', { entries: [], can_edit: true, rules }],
  ['/asks', { ai: 'on', questions: [] }],
  ['/insights', { problems: [], improvements: [] }],
  ['/objectives', progress],
  ['/portfolio', { ...progress, can_rank: true }],
  ['/activity', { events: [] }],
  ['/notes', { notes: [], next_cursor: null, items: [] }],
  ['/inbox', { waiting: [], proposals: [], decisions: [], items: [], next_cursor: null }],
  ['/home', { scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] }],
]
function install() {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method !== 'GET') return Response.json({ ok: true })
    if (mode === 'loading') return new Promise<Response>(() => {})
    if (mode === 500 || mode === 403) return Response.json({ error: 'no' }, { status: mode })
    return Response.json(bodies.find(([part]) => url.pathname.includes(part))?.[1] ?? { items: [], next_cursor: null })
  }) as unknown as typeof fetch
}
const at = (route: string, element: ReactElement, path: string) => {
  install()
  renderWithWorkspace(<Routes><Route path={route} element={element} /></Routes>, { path })
}

const pages: { name: string; route: string; path: string; element: ReactElement; title: RegExp; empty: string; action?: string }[] = [
  { name: 'Home', route: '/projects/:projectId/home', path: '/projects/p1/home', element: <HomePage />, title: /Project home/, empty: 'Add the milestones of this project', action: 'Add milestone' },
  { name: 'Roadmap', route: '/projects/:projectId/roadmap', path: '/projects/p1/roadmap', element: <RoadmapPage />, title: /Roadmap/, empty: 'No milestones yet' },
  { name: 'Decisions', route: '/projects/:projectId/decisions', path: '/projects/p1/decisions', element: <DecisionsPage />, title: /Decisions/, empty: 'No decisions yet' },
  { name: 'Context', route: '/projects/:projectId/context', path: '/projects/p1/context', element: <ContextPage />, title: /Context/, empty: 'Nothing to remember yet', action: 'Add context' },
  { name: 'Ask', route: '/projects/:projectId/ask', path: '/projects/p1/ask', element: <AskPage />, title: /Ask/, empty: 'Ask your first question' },
  { name: 'Objectives', route: '/objectives', path: '/objectives?period=2026-Q4', element: <ObjectivesPage />, title: /Objectives/, empty: 'No objectives for' },
  { name: 'Projects', route: '/projects', path: '/projects', element: <ProjectsPage />, title: /Projects/, empty: 'No projects yet' },
  { name: 'Activity', route: '/projects/:projectId/activity', path: '/projects/p1/activity', element: <ActivityPage />, title: /Activity/, empty: 'No activity yet' },
  { name: 'Notes', route: '/notes', path: '/notes', element: <NotesPage />, title: /Notes/, empty: 'No notes yet', action: 'New note' },
]

for (const page of pages) {
  test(`${page.name}: loading shows the page title and a skeleton`, async () => {
    mode = 'loading'
    at(page.route, page.element, page.path)
    expect(await screen.findByRole('heading', { level: 1, name: page.title })).toBeTruthy()
    expect(document.querySelector('[aria-label="Loading"], [aria-busy="true"]')).not.toBeNull()
  }, 20_000)

  test(`${page.name}: a server error says so plainly and Try again recovers`, async () => {
    mode = 500
    at(page.route, page.element, page.path)
    expect((await screen.findAllByText(/Could not save|server failed|could not|Could not/i)).length).toBeGreaterThan(0)
    mode = 'ok'
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(!!screen.queryByRole('button', { name: 'Try again' })).toBe(false), { timeout: 8000 })
  }, 30_000)

  test(`${page.name}: a refusal says so and has no Try again`, async () => {
    mode = 403
    at(page.route, page.element, page.path)
    expect((await screen.findAllByText(/permission|cannot see|not allowed/i)).length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  }, 20_000)

  test(`${page.name}: nothing yet says one sentence and offers one action`, async () => {
    mode = 'ok'
    at(page.route, page.element, page.path)
    expect(await screen.findByText(new RegExp(page.empty))).toBeTruthy()
    if (page.action) expect(screen.getAllByRole('button', { name: page.action }).length).toBeGreaterThan(0)
  }, 20_000)
}
