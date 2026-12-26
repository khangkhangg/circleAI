import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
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
