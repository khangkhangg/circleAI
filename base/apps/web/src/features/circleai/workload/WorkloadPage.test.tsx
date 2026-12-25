import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { WorkloadPage } from './WorkloadPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

const objectives = { total: 4, on_track: 3, at_risk: 1, achieved: 0, avg_progress: 60 }
const member = (id: string, name: string, load: number, extra = {}) => ({
  user: { id, name }, capacity: 10, load, done: 2, overdue: 0, blocked: 0, features_done: 5, objectives,
  trend: [{ from: '2026-10-01', load: 3, done: 1 }, { from: '2026-11-01', load: 5, done: 2 }], ...extra,
})

const answer = (members: unknown[], set: string[] = ['maya']) => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/workload\/settings/.test(url)) return Response.json({ unit: 'points', default_week: 10, set, capacity: {} })
    if (/workload\?/.test(url)) return Response.json({ unit: 'points', period: 'week', from: '2026-12-01', to: '2026-12-07', members })
    return Response.json({ projects: [], objectives: [], items: [] })
  }) as typeof fetch
}

test('an owner sees who is over capacity, who has room and the chips', async () => {
  answer([member('maya', 'Maya Okafor', 12, { overdue: 2 }), member('priya', 'Priya Nair', 4)])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  expect(await screen.findByText('1 member over capacity, 1 has room')).toBeTruthy()
  expect(screen.getByText('Over by 2 pts')).toBeTruthy()
  expect(screen.getByText('60% free')).toBeTruthy()
  expect(screen.getByText('Overdue 2')).toBeTruthy()
  expect(screen.getAllByText('3 of 4 on track')).toHaveLength(2)
})

test('the Objectives tab lists each member with a disabled Nudge', async () => {
  answer([member('maya', 'Maya Okafor', 12)])
  renderWithWorkspace(<WorkloadPage />, { path: '/workload' })
  fireEvent.click(await screen.findByRole('tab', { name: 'Objectives' }))
  expect((await screen.findByRole('button', { name: 'Nudge' }) as HTMLButtonElement).disabled).toBe(true)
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
