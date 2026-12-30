import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { DecisionsPage } from './decisions/DecisionsPage'
import { HomePage } from './home/HomePage'
import { InboxPage } from './inbox/InboxPage'
import { AlignmentPage } from './planning/AlignmentPage'
import { InsightsPage } from './planning/InsightsPage'
import { MyOkrsPage } from './planning/MyOkrsPage'
import { ObjectivesPage } from './planning/ObjectivesPage'
import { ReleasePage } from './release/ReleasePage'
import { ReleasesPage } from './release/ReleasesPage'
import { RoadmapPage } from './roadmap/RoadmapPage'
import { WorkloadPage } from './workload/WorkloadPage'

/** C60: every data screen has a loading, an empty and an error state, and the error never shows the raw message. */
const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

type Mode = 'pending' | 'empty' | 'error'
const RAW = /Failed to fetch|\b500\b|stack|TypeError|\{"|undefined/i
const progress = { period: '2026-Q4', days_left: 0, starts_in: 0, counts: { total: 0, on_track: 0, at_risk: 0, done: 0 }, gone: 100, projects: [], members: [], objectives: [], ended: false, can_edit: true, closed: false, can_rank: true, can_value: true }
const bodies: [string, unknown][] = [
  ['/auth/me', { id: 'u', display_name: 'Maya Okafor', email: 'm@example.com' }],
  ['/my-year', { year: '2026', quarters: [{ period: '2026-Q4', score: 0, objectives: 0 }] }],
  ['/objectives', progress],
  ['/decisions', { decisions: [], ai_off: false }],
  ['/context', { entries: [], can_edit: true }],
  ['/insights', { problems: [], improvements: [], due: [] }],
  ['/portfolio', { ...progress }],
  ['/inbox', { waiting: [], applied: [], declined: [], unnamed: [], next_cursor: null, proposal_notices: [], quality_notices: [] }],
  ['/home', { scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] }],
  ['/workload/help-requests', { received: [] }],
  ['/workload/notices', { notices: [] }],
  ['/workload/teams', { teams: [] }],
  ['/workload/settings', { unit: 'hours', default_week: 40, set: [], capacity: {} }],
  ['/workload', { members: [], teams: [], projects: [], objectives: [], period: 'week' }],
  ['/releases', { releases: [], history: [], task_counts: {}, task_total: 0 }],
  ['/release', { tracking: false }],
]

function install(mode: Mode) {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method !== 'GET') return Response.json({ ok: true })
    if (mode === 'pending') return new Promise<Response>(() => {})
    if (mode === 'error') throw new Error('Failed to fetch')
    const hit = bodies.find(([part]) => url.pathname.endsWith(part)) ?? bodies.find(([part]) => url.pathname.includes(part))
    return Response.json(hit?.[1] ?? { items: [], notes: [], next_cursor: null })
  }) as unknown as typeof fetch
}

const at = (route: string, element: ReactElement, path: string) => {
  renderWithWorkspace(<Routes><Route path={route} element={element} /></Routes>, { path })
}

const pages: { name: string; route: string; path: string; element: ReactElement }[] = [
  { name: 'Home', route: '/projects/:projectId/home', path: '/projects/p1/home', element: <HomePage /> },
  { name: 'Objectives', route: '/objectives', path: '/objectives?period=2026-Q4', element: <ObjectivesPage /> },
  { name: 'Alignment', route: '/alignment', path: '/alignment', element: <AlignmentPage /> },
  { name: 'My OKRs', route: '/my-okrs', path: '/my-okrs', element: <MyOkrsPage /> },
  { name: 'Insights', route: '/insights', path: '/insights', element: <InsightsPage /> },
  { name: 'Decisions', route: '/projects/:projectId/decisions', path: '/projects/p1/decisions', element: <DecisionsPage /> },
  { name: 'Inbox', route: '/inbox', path: '/inbox', element: <InboxPage /> },
  { name: 'Workload', route: '/workload', path: '/workload', element: <WorkloadPage /> },
  { name: 'Roadmap', route: '/projects/:projectId/roadmap', path: '/projects/p1/roadmap', element: <RoadmapPage /> },
  { name: 'Release', route: '/projects/:projectId/release', path: '/projects/p1/release', element: <ReleasePage /> },
  { name: 'Releases', route: '/projects/:projectId/releases', path: '/projects/p1/releases', element: <ReleasesPage /> },
]

for (const page of pages) {
  test(`${page.name}: pending shows a busy skeleton`, async () => {
    install('pending')
    at(page.route, page.element, page.path)
    await waitFor(() => expect(document.querySelector('[aria-busy="true"], [role="status"], [aria-label="Loading"]') || screen.queryByText(/Loading/)).not.toBeNull(), { timeout: 8000 })
  }, 20_000)

  test(`${page.name}: empty says what is missing and offers a next step`, async () => {
    install('empty')
    at(page.route, page.element, page.path)
    // the empty state is the h2 (or the only heading) whose block also holds a button or a link
    await waitFor(() => {
      const h2 = screen.queryAllByRole('heading', { level: 2 })
      const found = (h2.length ? h2 : screen.queryAllByRole('heading')).filter((h) => h.textContent?.trim() && h.parentElement?.querySelector('button, a'))
      expect(found.length).toBeGreaterThan(0)
    }, { timeout: 15_000 })
  }, 30_000)

  test(`${page.name}: error shows Try again, no raw message, and Try again refetches`, async () => {
    install('error')
    at(page.route, page.element, page.path)
    const retry = await screen.findByRole('button', { name: /Try again|Retry/ }, { timeout: 15_000 })
    expect(document.body.textContent ?? '').not.toMatch(RAW)
    let calls = 0
    const failing = globalThis.fetch
    globalThis.fetch = ((...args: Parameters<typeof fetch>) => { calls += 1; return failing(...args) }) as typeof fetch
    fireEvent.click(retry)
    await waitFor(() => expect(calls).toBeGreaterThan(0), { timeout: 8000 })
  }, 40_000)
}
