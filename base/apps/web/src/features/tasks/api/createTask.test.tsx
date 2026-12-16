import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, expect, test } from 'bun:test'
import type { ReactNode } from 'react'
import { queryKeys } from '@/api/queryKeys'
import { useCreateTask } from './tasks'

const originalFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = originalFetch
})

test('a new task shows at once and is taken away again when the save fails', async () => {
  let fail!: () => void
  globalThis.fetch = (() => new Promise<Response>((_, reject) => (fail = () => reject(new Error('down'))))) as unknown as typeof fetch
  const client = new QueryClient()
  const key = queryKeys.tasks.list('w1', { project_id: 'p1', exhaustive: true })
  client.setQueryData(key, { pages: [{ items: [], next_cursor: null }], pageParams: [undefined] })
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>
  const { result } = renderHook(() => useCreateTask('w1'), { wrapper })
  const items = () => (client.getQueryData(key) as { pages: Array<{ items: Array<{ title: string }> }> }).pages[0].items
  let saved!: Promise<unknown>
  act(() => {
    saved = result.current.mutateAsync({ title: 'New', project_id: 'p1', status_id: 's1' }).catch(() => 'failed')
  })
  await waitFor(() => expect(items().map((item) => item.title)).toEqual(['New']))
  fail()
  expect(await saved).toBe('failed')
  await waitFor(() => expect(items()).toEqual([]))
})
