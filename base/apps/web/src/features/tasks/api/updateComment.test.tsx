import { afterEach, expect, test } from 'bun:test'
import { act, renderHook } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useUpdateTaskComment } from './tasks'

const original = globalThis.fetch
afterEach(() => { globalThis.fetch = original })

test('the update settles only after the comments refetch, so a second edit sends the fresh version', async () => {
  globalThis.fetch = (async () => Response.json({ id: 'c1', body: 'x', version: 2 })) as unknown as typeof fetch
  const client = new QueryClient()
  let release: () => void = () => {}
  client.invalidateQueries = (() => new Promise<void>((resolve) => { release = resolve })) as never
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>
  const { result } = renderHook(() => useUpdateTaskComment('w1', 't1'), { wrapper })
  let settled = false
  const done = act(async () => { await result.current.mutateAsync({ commentId: 'c1', bodyJson: [], version: 1 }); settled = true })
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(settled).toBe(false)
  release()
  await done
  expect(settled).toBe(true)
})
