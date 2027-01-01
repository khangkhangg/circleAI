import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WhatsNew } from './WhatsNew'

const originalFetch = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = originalFetch
})

const entry = (slug: string, seen: boolean) => ({ slug, version: slug, title: `Title ${slug}`, summary: `About ${slug}`, published_at: '2026-12-18T00:00:00Z', seen })

function mount(unread: number) {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${String(input)} ${String(init?.body ?? '')}`)
    if (init?.method === 'POST') return new Response(null, { status: 204 })
    return Response.json({ unread, entries: [entry('v1-4', false), entry('v1-3', true)] })
  }) as typeof fetch
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <WhatsNew />
    </QueryClientProvider>,
  )
  return calls
}

test('an unread entry shows a dot, and opening the popover clears it and marks all seen', async () => {
  const calls = mount(1)
  const button = await screen.findByRole('button', { name: "What's new, unread" })
  fireEvent.click(button)
  expect(await screen.findByText('Title v1-4')).toBeTruthy()
  await waitFor(() => expect(screen.getByRole('button', { name: "What's new" })).toBeTruthy())
  expect(calls.some((call) => call === 'POST /api/me/whats-new/seen {"all":true}')).toBe(true)
})

test('nothing unread shows no dot and does not post on open', async () => {
  const calls = mount(0)
  fireEvent.click(await screen.findByRole('button', { name: "What's new" }))
  expect(await screen.findByText('Title v1-3')).toBeTruthy()
  expect(calls.some((call) => call.startsWith('POST'))).toBe(false)
})

test('Escape closes the popover', async () => {
  mount(0)
  fireEvent.click(await screen.findByRole('button', { name: "What's new" }))
  await screen.findByText('Title v1-4')
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByText('Title v1-4')).toBeNull())
})
