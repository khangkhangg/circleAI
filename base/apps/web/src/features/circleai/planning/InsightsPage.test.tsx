import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { InsightsPage } from './InsightsPage'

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
