import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { usePlanning } from './api'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

test('a refetch that fails keeps the page that loaded; a first load that fails is an error', async () => {
  let fail = false
  globalThis.fetch = (async () => fail ? Response.json({ error: 'busy' }, { status: 500 }) : Response.json({ projects: [] })) as unknown as typeof fetch
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>
  const { result } = renderHook(() => usePlanning<{ projects: unknown[] }>('w1', 'portfolio'), { wrapper })
  await waitFor(() => expect(result.current.data).toBeDefined())
  fail = true
  await result.current.refetch()
  await waitFor(() => expect(result.current.isFetching).toBe(false))
  expect(result.current.data).toEqual({ projects: [] })
  expect(result.current.isError).toBe(false)
  const first = renderHook(() => usePlanning('w1', 'other'), { wrapper })
  await waitFor(() => expect(first.result.current.isError).toBe(true))
})
