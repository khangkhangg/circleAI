import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { QueryClient } from '@tanstack/react-query'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { stall, WorkloadPage } from './WorkloadPage'
import { wideScreen } from '@/test/wide'
import { expectHeader } from '@/test/header'

wideScreen()

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); seen.length = 0; globalThis.fetch = originalFetch })

const objectives = { total: 4, on_track: 3, at_risk: 1, achieved: 0, avg_progress: 60 }
const member = (id: string, name: string, load: number, extra = {}) => ({
  user: { id, name }, capacity: 10, load, done: 2, overdue: 0, blocked: 0, features_done: 5, objectives,
  trend: [{ from: '2026-10-01', load: 3, done: 1 }, { from: '2026-11-01', load: 5, done: 2 }], ...extra,
})

const seen: string[] = []
const answer = (members: unknown[], set: string[] = ['maya'], more: (url: string) => unknown = () => undefined) => {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    seen.push(`${init?.method ?? 'GET'} ${url}`)
    const extra = more(url)
    if (extra !== undefined) return Response.json(extra)
    if (/workload\/settings/.test(url)) return Response.json({ unit: 'points', default_week: 10, set, capacity: {} })
    if (/workload\?/.test(url)) return Response.json({ unit: 'points', period: 'week', from: '2026-12-01', to: '2026-12-07', members })
    return Response.json({ projects: [], objectives: [], items: [] })
  }) as typeof fetch
}

test('an owner sees who is over capacity, who has room and the chips', async () => {
  answer([member('maya', 'Maya Okafor', 12, { overdue: 2 }), member('priya', 'Priya Nair', 4)])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  expect(await screen.findByText('1 member over capacity, 1 has room')).toBeTruthy()
  const chip = screen.getByText('Over by 2 pts')
  expect(chip.className).toContain('bg-danger-tint')
  expect(chip.className).toContain('text-danger')
  expect(screen.getByText('60% free')).toBeTruthy()
  expect(screen.getByLabelText('Overdue 2 for Maya Okafor')).toBeTruthy()
    expect(screen.getByLabelText('Overdue 0 for Priya Nair').textContent).toContain('–')
  expect(screen.getAllByText('3 of 4 on track')).toHaveLength(2)
})

const grow = (url: string) => /workload\/objectives/.test(url)
  ? { objectives: [{ objective_id: 'o1', title: 'Grow', members: [{ user_id: 'maya', state: 'at_risk', percent: 40 }] }] }
  : undefined
const suggestion = { from_user: 'maya', to_user: 'priya', task_ids: ['t1'], points: 2, from_before: 12, from_after: 10, to_before: 4, to_after: 6, reason: 'Maya Okafor is over capacity.' }
const two = [member('maya', 'Maya Okafor', 12), member('priya', 'Priya Nair', 4)]

test('the role is not pulled up over the 44 px name tap box', async () => {
  answer([member('maya', 'Maya Okafor', 12)])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  const name = (await screen.findAllByText('Maya Okafor')).find((node) => node.hasAttribute('data-member'))!
  expect(name.nextElementSibling!.className).not.toContain('touch:-mt-2')
})

test('the Objectives tab lists each member with no Nudge button', async () => {
  answer([member('maya', 'Maya Okafor', 12)], ['maya'], grow)
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  fireEvent.click(await screen.findByRole('button', { name: 'Objectives' }))
  expect(await screen.findByTitle('At risk, 40%')).toBeTruthy()
  expect(screen.getByText('Grow')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Nudge' })).toBeNull()
})

test('a workspace with no stored capacity says so', async () => {
  answer([member('maya', 'Maya Okafor', 4)], [])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  expect(await screen.findByText(/Capacity is not set for everyone/)).toBeTruthy()
})

test('a member gets a no-access page', () => {
  answer([])
  renderWithWorkspace(<WorkloadPage />, { role: 'member', path: '/workload' })
  expect(screen.getByText('You do not have access to Workload')).toBeTruthy()
})

test('an empty team shows an empty state', async () => {
  answer([])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  expect(await screen.findByText('No members to show')).toBeTruthy()
})

test('the team select lists teams and filters the query', async () => {
  answer([member('maya', 'Maya Okafor', 4)], ['maya'], (url) => /workload\/teams/.test(url) ? { teams: [{ id: 'core', name: 'Core', member_count: 1 }] } : undefined)
  renderWithWorkspace(<WorkloadPage />, { path: '/workload?team=core' })
  expect(await screen.findByText('Maya Okafor')).toBeTruthy()
  expect(seen.some((call) => /\/workload\?.*team=core/.test(call))).toBe(true)
})

test('Rebalance shows before and after, and Accept applies the move', async () => {
  answer(two, ['maya', 'priya'], (url) => /workload\/rebalance\?/.test(url) ? { suggestions: [suggestion] }
    : /workload\/rebalance\/apply/.test(url) ? { apply_id: 'a1', moved: ['t1'], failed: [] } : undefined)
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  fireEvent.click(await screen.findByRole('button', { name: 'Rebalance' }))
  expect(await screen.findByText('Move 1 task to Priya Nair')).toBeTruthy()
  expect(screen.getByText('120%')).toBeTruthy()
  expect(screen.getByText('60%')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Accept' }))
  await waitFor(() => expect(seen.some((call) => call.startsWith('POST') && /rebalance\/apply/.test(call))).toBe(true))
})

test('Rebalance shows the keyed reason, and falls back to the English reason for an unknown key', async () => {
  const keyed = { ...suggestion, reason: 'English fallback', reason_key: 'over_capacity_move_small', reason_args: { from: 'Maya', to: 'Priya', from_load: 12, from_cap: 10, unit: 'points', to_load: 4, to_cap: 10 } }
  answer(two, ['maya', 'priya'], (url) => (/\/workload\/rebalance\?/.test(url) ? { suggestions: [keyed, { ...suggestion, from_user: 'priya', to_user: 'maya', reason_key: 'unknown_key' }] } : undefined))
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  fireEvent.click(await screen.findByRole('button', { name: 'Rebalance' }))
  expect(await screen.findByText('Maya is over capacity (12 of 10 points), Priya has room (4 of 10).')).toBeTruthy()
  expect(screen.getByText('Maya Okafor is over capacity.')).toBeTruthy()
})

test('the row menu rebalances only that person', async () => {
  answer(two, ['maya', 'priya'], (url) => (/\/workload\/rebalance\?/.test(url) ? { suggestions: [], blocked_reason: null, blocked: [{ user_id: 'maya', reason: 'blocked' }] } : undefined))
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  fireEvent.click(await screen.findByRole('button', { name: 'More, Maya Okafor' }))
  fireEvent.click(await screen.findByText('Rebalance this person'))
  expect(await screen.findByText(/Nothing can move: the open tasks/)).toBeTruthy()
})

test('the row menu button hides at rest like the Objectives rows do', async () => {
  answer([member('maya', 'Maya Okafor', 12)])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  expect((await screen.findByRole('button', { name: 'More, Maya Okafor' })).hasAttribute('data-row-menu')).toBe(true)
})

test('Rebalance with no suggestions says nobody is over capacity', async () => {
  answer(two, ['maya', 'priya'], (url) => /workload\/rebalance\?/.test(url) ? { suggestions: [] } : undefined)
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  fireEvent.click(await screen.findByRole('button', { name: 'Rebalance' }))
  expect(await screen.findByText('Nobody is over capacity')).toBeTruthy()
})

test('the member panel Workload tab shows a bar strip of points by day', async () => {
  const days = Array.from({ length: 7 }, (_, n) => ({ date: `2026-12-0${n + 1}`, points: n }))
  const detail = { user: { id: 'maya', name: 'Maya Okafor' }, weeks: [], key_results: [], features_done: [], features_by_month: {}, tasks: [], days }
  answer([member('maya', 'Maya Okafor', 12, { overdue: 2 })], ['maya'], (url) => (/\/workload\/member\/maya/.test(url) ? detail : undefined))
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  fireEvent.click(await screen.findByText('Maya Okafor'))
  expect((await screen.findByLabelText('Points by day')).querySelectorAll('li').length).toBe(7)
})

test('Overdue opens the member panel on those tasks, and the chip clears the filter', async () => {
  const detail = { user: { id: 'maya', name: 'Maya Okafor' }, weeks: [], key_results: [], features_done: [], features_by_month: {},
    tasks: [{ id: 't1', title: 'Fix login', project_id: 'p1', project: 'Meridian', due: '2026-12-01', points: 2, blocked: false, version: 4 }] }
  answer([member('maya', 'Maya Okafor', 12, { overdue: 2 })], ['maya'], (url) => /workload\/member\/maya/.test(url) ? detail : undefined)
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  fireEvent.click(await screen.findByLabelText('Overdue 2 for Maya Okafor'))
  expect(await screen.findByText('Fix login')).toBeTruthy()
  expect(seen.some((call) => /member\/maya\?.*filter=overdue/.test(call))).toBe(true)
  expect(screen.getByText('From the team table: Overdue')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filter' }))
  await waitFor(() => expect(!!screen.queryByText('Fix login')).toBe(false))
})

test('the features done and trend columns have headers, and Escape closes the member panel back onto its row', async () => {
  const detail = { user: { id: 'maya', name: 'Maya Okafor' }, weeks: [], key_results: [], features_done: [], features_by_month: {}, tasks: [], days: [] }
  answer([member('maya', 'Maya Okafor', 12)], ['maya'], (url) => (/\/workload\/member\/maya/.test(url) ? detail : undefined))
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  expect(await screen.findByText('Features done')).toBeTruthy()
  expect(screen.getByLabelText('Features done 5').textContent).toBe('5')
  expect(screen.getByText('Over capacity')).toBeTruthy()
  expect(screen.getByText('Trend')).toBeTruthy()
  const row = screen.getByRole('button', { name: 'Maya Okafor' })
  fireEvent.click(row)
  expect(await screen.findByRole('region', { name: 'Maya Okafor' })).toBeTruthy()
  fireEvent.keyDown(document.body, { key: 'Escape' })
  await waitFor(() => expect(!!screen.queryByRole('region', { name: 'Maya Okafor' })).toBe(false))
  await waitFor(() => expect(document.activeElement).toBe(row))
})

test('a team load that never answers turns into an error with Try again', async () => {
  stall.ms = 50
  answer([])
  const real = globalThis.fetch
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof Request ? input.url : input.href
    return /\/workload\?/.test(url) ? new Promise(() => {}) : real(input, init)
  }) as typeof fetch
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy()
  expect(screen.getByText(/taking too long/)).toBeTruthy()
  stall.ms = 20_000
})

test('N7-15 the date line names its scope and a project that is not listed never shows its raw id', async () => {
  answer([member('maya', 'Maya Okafor', 12)])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload?project=0a1b2c3d-aaaa-bbbb-cccc-000011112222' })
  expect(await screen.findByText(/ to .*, This project$/)).toBeTruthy()
  expect(document.body.textContent).not.toContain('0a1b2c3d')
  cleanup()
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  expect(await screen.findByText(/ to .*, All projects$/)).toBeTruthy()
})

test('UF20: rows the week strip already loaded show at once while the page read is still out', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(['circleai', 'workload', 'workspace-1', 'week', '', ''], { unit: 'points', period: 'week', from: '2026-12-01', to: '2026-12-07', members: [member('maya', 'Maya Okafor', 4)] })
  globalThis.fetch = (() => new Promise(() => {})) as unknown as typeof fetch
  renderWithWorkspace(<WorkloadPage />, { path: '/workload', client })
  expect(await screen.findByText('Maya Okafor')).toBeTruthy()
})

test('rows that stand in for a read still running are marked as loading', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(['circleai', 'workload', 'workspace-1', 'week', '', ''], { unit: 'points', period: 'week', from: '2026-12-01', to: '2026-12-07', members: [member('maya', 'Maya Okafor', 4)] })
  globalThis.fetch = (() => new Promise(() => {})) as unknown as typeof fetch
  renderWithWorkspace(<WorkloadPage />, { path: '/workload', client })
  expect(await screen.findByText('Loading this team')).toBeTruthy()
  expect(screen.getByLabelText('Team load').getAttribute('aria-busy')).toBe('true')
})

test('the header is concept A: one h1, the 7 tabs, one 44 px control row', async () => {
  answer([member('maya', 'Maya Okafor', 12)])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  await expectHeader('Workload')
})
