import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { AlignmentPage } from './AlignmentPage'
import { MyOkrsPage } from './MyOkrsPage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const person = { id: 'u', name: 'Maya Okafor' }
const result = (id: string, extra = {}) => ({ id, name: `R ${id}`, unit: 'number', how: 'typed', start: 0, target: 10, actual: 3, percent: 30, state: 'at_risk', owner: person, can_type: true, history: [], moves: [], quiet_days: null, ...extra })
const objective = (id: string, level: string, parent_id: string | null, score: number, key_results: unknown[], extra = {}) => ({ id, name: `O ${id}`, visible: 'everyone', owner: person, project_ids: [], level, parent_id, team_id: null, score, state: 'at_risk', people: 1, period: '2026-Q4', key_results, ...extra })

function serve(objectives: unknown[]) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const path = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x').pathname
    if (/\/auth\/me$/.test(path)) return Response.json({ id: 'u', display_name: 'Maya Okafor', email: 'm@example.com' })
    if (/\/my-year$/.test(path)) return Response.json({ year: '2026', quarters: [{ period: '2026-Q4', score: 43, objectives: 1 }] })
    if (/\/objectives$/.test(path)) return Response.json({ period: '2026-Q4', start: '2026-10-01', end: '2026-12-31', can_edit: true, gone: 50, projects: [], members: [], teams: [], objectives })
    return Response.json({})
  }) as typeof fetch
}

test('Alignment shows what the children score, the owner reason, a New objective button and the quiet footer', async () => {
  serve([
    objective('p', 'company', null, 43, [], { risk_reason: 'Waiting on clinic data' }),
    objective('a', 'team', 'p', 88, [result('1', { quiet_days: 20 })]),
    objective('b', 'team', 'p', 50, [result('2', { quiet_days: 15 })]),
  ])
  renderWithWorkspace(<AlignmentPage />, { path: '/alignment' })
  expect(await screen.findByText(/Children score 0\.88 and 0\.50\./)).not.toBeNull()
  expect(screen.getByText(/Maya: "Waiting on clinic data"/)).not.toBeNull()
  expect(screen.getByText('New objective').closest('a')?.getAttribute('href')).toBe('/objectives?new=1')
  expect(screen.getByText('2 objectives have no check-in for 14 days. They show as Quiet.')).not.toBeNull()
})

test('My OKRs has a Where I help card with three lines and a bar for each quarter of my year', async () => {
  serve([objective('t', 'team', null, 40, []), objective('p', 'person', 't', 43, [result('1', { moves: [{ project_id: 'p1', tasks: [{ id: 'x', title: 'X', done: true, due: null, assignee_ids: [] }, { id: 'y', title: 'Y', done: false, due: null, assignee_ids: [] }] }] })])])
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  expect(await screen.findByText('Contributing to 1 team objective')).not.toBeNull()
  expect(screen.getByText('Owner of 2 objectives')).not.toBeNull()
  expect(screen.getByText('2 tasks linked, 1 done')).not.toBeNull()
  expect(await screen.findByText('43%')).not.toBeNull()
})

test('My OKRs has a New objective button and a clock on the check-in card, and Alignment names who owns each objective', async () => {
  serve([objective('p', 'person', null, 43, [result('1', { quiet_days: 9 })], { project_ids: ['a', 'b'] })])
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  expect((await screen.findByText('New objective')).closest('a')?.getAttribute('href')).toBe('/objectives?new=1')
  expect(document.querySelector('[aria-hidden] path[d^="M12 4a8"]')).not.toBeNull()
  cleanup()
  renderWithWorkspace(<AlignmentPage />, { path: '/alignment' })
  expect(await screen.findByText('Maya, 1 key result, 2 projects')).not.toBeNull()
  expect(screen.getByText(/unless the owner writes a reason/)).not.toBeNull()
})
