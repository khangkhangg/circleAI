import { QueryClient } from '@tanstack/react-query'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { shortDate } from '@/lib/format'
import { RebalanceDialog } from './RebalanceDialog'
import { WorkloadPage } from './WorkloadPage'
import { wideScreen } from '@/test/wide'

wideScreen()

const originalFetch = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = originalFetch
})

const member = (id: string, name: string) => ({
  user: { id, name }, capacity: 10, load: 4, done: 2, overdue: 0, blocked: 0, features_done: 0,
  objectives: { total: 0, on_track: 0, at_risk: 0, achieved: 0, avg_progress: 0 }, trend: [],
})

// route: url pattern -> body (or a Response); everything else gets the page defaults
function answer(routes: [RegExp, unknown][], members: unknown[] = [member('maya', 'Maya Okafor')]) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    for (const [re, body] of routes) if (re.test(url)) return body instanceof Response ? body : Response.json(body)
    if (/\/workload\/settings/.test(url)) return Response.json({ unit: 'points', default_week: 10, set: ['maya'] })
    if (/\/workload\/teams/.test(url)) return Response.json({ teams: [] })
    if (/\/workload\?/.test(url)) return Response.json({ unit: 'points', period: 'week', from: '2026-12-01', to: '2026-12-07', members })
    return Response.json({ projects: [], objectives: [], items: [] })
  }) as typeof fetch
}

const detail = (extra = {}) => ({
  user: { id: 'maya', name: 'Maya Okafor' }, weeks: [], key_results: [], features_done: [], features_by_month: {}, tasks: [], days: [], ...extra,
})

test('the bars draw open load in grey, not the accent blue', async () => {
  answer([])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  await screen.findByText('Maya Okafor')
  expect(document.querySelector('ul[aria-label="Team load"] .bg-primary')).toBeNull()
  expect(document.querySelector('ul[aria-label="Team load"] .bg-muted-foreground')).not.toBeNull()
})

test('an error shows the plain title, not the last range numbers', async () => {
  answer([], [{ ...member('maya', 'Maya Okafor'), load: 14 }])
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  renderWithWorkspace(<WorkloadPage />, { path: '/workload', client })
  await screen.findByText(/over capacity/)
  answer([[/\/workload\?/, new Response('x', { status: 500 })]])
  await client.refetchQueries({ queryKey: ['circleai', 'workload'] })
  await screen.findByText('Try again')
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Workload')
})

test('an empty list names the filter, or offers Invite people when nothing is set', async () => {
  answer([[/\/workload\/teams/, { teams: [{ id: 'core', name: 'Core', member_count: 1 }] }]], [])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload?team=core' })
  expect(await screen.findByText('Nothing matches')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Clear filters' })).toBeTruthy()
  cleanup()
  answer([], [])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  const invite = await screen.findByRole('button', { name: 'Invite people' })
  expect(invite.getAttribute('href')).toBe('/settings/members')
})

test('the locked page links to My tasks', async () => {
  answer([])
  renderWithWorkspace(<WorkloadPage />, { role: 'member', path: '/workload' })
  const link = await screen.findByRole('button', { name: 'My tasks' })
  expect(link.getAttribute('href')).toBe('/tasks?view=mine')
})

test('the capacity banner has no second Set capacity button', async () => {
  answer([[/\/workload\/settings/, { unit: 'points', default_week: 10, set: [] }]])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  await screen.findByText(/Capacity is not set for everyone/)
  expect(screen.getAllByRole('button', { name: 'Set capacity' })).toHaveLength(1)
})

test('the Team picker is hidden until a team exists', async () => {
  answer([])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  await screen.findByText('Maya Okafor')
  expect(screen.queryByText('Team:')).toBeNull()
  cleanup()
  answer([[/\/workload\/teams/, { teams: [{ id: 'core', name: 'Core', member_count: 1 }] }]])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  expect(await screen.findByText('Team:')).toBeTruthy()
})

test('member panel: task dates are words, not ISO', async () => {
  const tasks = [{ id: 't1', title: 'Fix login', project_id: 'p1', project: 'Meridian', due: '2026-12-01', points: 2, blocked: false }]
  answer([[/\/workload\/member\/maya/, detail({ tasks })]])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload?member=maya&filter=overdue' })
  expect(await screen.findByText(shortDate('2026-12-01'))).toBeTruthy()
  expect(screen.queryByText('2026-12-01')).toBeNull()
})

test('member panel: a late task says Overdue 6 days in red and Move to sits in the row menu', async () => {
  const due = new Date(Date.now() - 6 * 864e5).toLocaleDateString('en-CA')
  const tasks = [{ id: 't1', title: 'Fix login', project_id: 'p1', project: 'Meridian', due, points: 2, blocked: false }]
  answer([[/\/workload\/member\/maya/, detail({ weeks: [{ week: 'w', tasks }] })]], [member('maya', 'Maya Okafor'), member('lee', 'Lee Tran')])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload?member=maya' })
  expect((await screen.findByText('Overdue 6 days')).className).toContain('text-danger')
  expect(screen.queryByRole('button', { name: 'Move to' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Actions for Fix login' })).toBeTruthy()
})

test('member panel: the filtered list shows the same Overdue days text and row menu', async () => {
  const due = new Date(Date.now() - 6 * 864e5).toLocaleDateString('en-CA')
  const tasks = [{ id: 't1', title: 'Fix login', project_id: 'p1', project: 'Meridian', due, points: 2, blocked: false }]
  answer([[/\/workload\/member\/maya/, detail({ tasks })]], [member('maya', 'Maya Okafor'), member('lee', 'Lee Tran')])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload?member=maya&filter=overdue' })
  expect((await screen.findByText('Overdue 6 days')).className).toContain('text-danger')
  expect(screen.getByRole('button', { name: 'Actions for Fix login' })).toBeTruthy()
})

test('member panel: key results with the same name show their own objective', async () => {
  const key_results = [
    { id: 'k1', name: 'Ship it', objective: { name: 'May goals' }, percent: 10, state: 'on_track' },
    { id: 'k2', name: 'Ship it', objective: { name: 'Q2 goals' }, percent: 20, state: 'on_track' },
  ]
  answer([[/\/workload\/member\/maya/, detail({ key_results })]])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload?member=maya&tab=objectives' })
  expect(await screen.findByText(/May goals/)).toBeTruthy()
  expect(screen.getByText(/Q2 goals/)).toBeTruthy()
})

test('member panel: a key result line leaves out an empty objective name', async () => {
  const key_results = [{ id: 'k1', name: 'Ship it', objective: { name: '' }, percent: 57, state: 'at_risk' }]
  answer([[/\/workload\/member\/maya/, detail({ key_results })]])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload?member=maya&tab=objectives' })
  const line = await screen.findByText(/57%/)
  expect(line.textContent).toBe('57% · At risk')
})

test('member panel: Delivery shows month names, and no chart when nothing shipped', async () => {
  answer([[/\/workload\/member\/maya/, detail()]])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload?member=maya&tab=delivery' })
  expect(await screen.findByText('No features done in this range.')).toBeTruthy()
  expect(document.querySelector('[role="tablist"] ~ div .h-24')).toBeNull()
  cleanup()
  const f = { id: 'f1', title: 'Search', done: 'Dec 2' }
  answer([[/\/workload\/member\/maya/, detail({ features_done: [f], features_by_month: { '2026-12': 1 } })]])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload?member=maya&tab=delivery' })
  expect(await screen.findByText('Dec')).toBeTruthy()
  expect(screen.queryByText('12')).toBeNull()
})

test('rebalance with nothing to move shows only Close', async () => {
  globalThis.fetch = (async () => Response.json({ unit: 'points', suggestions: [], blocked_reason: 'no_room' })) as unknown as typeof fetch
  renderWithWorkspace(<RebalanceDialog query={{ period: 'week', from: '', team: '' }} members={[]} onEdit={() => {}} onClose={() => {}} />)
  expect(await screen.findByText(/Nothing can move/)).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Accept' })).toBeNull()
  expect(screen.getAllByRole('button', { name: 'Close' }).length).toBeGreaterThan(0)
})
