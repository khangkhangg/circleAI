import { afterEach, expect, test, vi } from 'bun:test'
import { act, cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { InsightsPage } from './InsightsPage'
import { expectHeader } from '@/test/header'

const originalFetch = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = originalFetch
})

test('while insights load the header shows and the body is a page-shaped skeleton', () => {
  globalThis.fetch = (() => new Promise(() => {})) as unknown as typeof fetch
  renderWithWorkspace(<InsightsPage />, { path: '/insights' })
  expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy()
  expect(screen.queryByRole('list', { name: 'Loading' })).toBeNull()
})

test('a failed insights load keeps the page and offers Try again', async () => {
  globalThis.fetch = (async () => new Response('{}', { status: 500 })) as unknown as typeof fetch
  renderWithWorkspace(<InsightsPage />, { path: '/insights' })
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy()
})

test('opening insights does not read the portfolio of every project', async () => {
  const urls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    urls.push(String(input))
    return new Response(JSON.stringify({ period: '2026-Q4', problems: [], improvements: [], due: [], objectives: [], projects: [] }), { status: 200, headers: { 'content-type': 'application/json' } })
  }) as unknown as typeof fetch
  renderWithWorkspace(<InsightsPage />, { path: '/insights' })
  await screen.findByText('Nothing needs you today')
  expect(urls.filter((u) => u.includes('portfolio'))).toEqual([])
})

test('Try again shows the skeleton again while the retry runs', async () => {
  let retried = false
  globalThis.fetch = (() => (retried ? new Promise(() => {}) : Promise.resolve(new Response('{}', { status: 500 })))) as unknown as typeof fetch
  renderWithWorkspace(<InsightsPage />, { path: '/insights' })
  const retry = await screen.findByRole('button', { name: 'Try again' })
  retried = true
  retry.click()
  await waitFor(() => expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy())
})

const row = (n: number) => ({
  key: `k${n}`, title: `Late plan ${n}`, detail: 'Nothing moved', owner: null, action: 'project',
  waiting_for: null, project_id: `p${n}`, result_id: null, objective_id: null, can_hide: false,
})

function serve(extra: Record<string, unknown>) {
  globalThis.fetch = (async () =>
    Response.json({
      period: '2026-Q4', problems: Array.from({ length: 120 }, (_, i) => row(i)), improvements: [], due: [], objectives: [], projects: [],
      ...extra,
    })) as unknown as typeof fetch
}

test('a long list paints 50 rows and Show more adds the rest, the count stays whole', async () => {
  serve({})
  renderWithWorkspace(<InsightsPage />, { path: '/insights' })
  expect(await screen.findByText('Late plan 0')).toBeTruthy()
  expect(screen.queryByText('Late plan 50')).toBeNull()
  expect(screen.getByText('120')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Show 70 more' }))
  expect(screen.getByText('Late plan 119')).toBeTruthy()
})

test('a partial answer says how many projects are still being counted', async () => {
  serve({ partial: true, skipped: 37 })
  renderWithWorkspace(<InsightsPage />, { path: '/insights' })
  expect(await screen.findByText('Still counting 37 projects. Numbers update on refresh.')).toBeTruthy()
})

test('a full answer has no counting hint', async () => {
  serve({})
  renderWithWorkspace(<InsightsPage />, { path: '/insights' })
  await screen.findByText('Late plan 0')
  expect(screen.queryByText(/Still counting/)).toBeNull()
})

test('the header is concept A: one h1, the 7 tabs, one 44 px control row', async () => {
  serve({})
  renderWithWorkspace(<InsightsPage />, { path: '/insights' })
  await expectHeader('Insights')
})

test('JB-3 a call that never answers ends in an error with Try again', async () => {
  vi.useFakeTimers()
  try {
    globalThis.fetch = ((_url: unknown, init?: RequestInit) => new Promise((_, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('aborted'))))) as unknown as typeof fetch
    renderWithWorkspace(<InsightsPage />, { path: '/insights' })
    await act(async () => { vi.advanceTimersByTime(46_000) })
    await act(async () => { vi.advanceTimersByTime(100) })
    expect(screen.getByText('This took too long. Try again.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
  } finally { vi.useRealTimers() }
})

