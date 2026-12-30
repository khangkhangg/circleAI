import { afterEach, expect, test } from 'bun:test'
import { useEffect, useState } from 'react'
import { QueryClient } from '@tanstack/react-query'
import { act, cleanup, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { useWorkload } from './api'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

let setRev: (rev: string) => void = () => {}
function Probe() {
  const [rev, set] = useState('a')
  useEffect(() => { setRev = set }, [set])
  useWorkload('workspace-1', { period: 'week', from: '', project_id: 'p', team: '', rev })
  return null
}

test('an edit asks the service once: a new rev waits for the invalidation after the PATCH', async () => {
  const urls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    urls.push(String(input))
    return Response.json({ unit: 'points', members: [] })
  }) as unknown as typeof fetch
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  renderWithWorkspace(<Probe />, { client })
  await waitFor(() => expect(urls.length).toBe(1))
  act(() => setRev('b'))
  await new Promise((resolve) => setTimeout(resolve, 50))
  expect(urls.length).toBe(1)
  await client.invalidateQueries({ queryKey: ['circleai', 'workload', 'workspace-1'] })
  expect(urls.length).toBe(2)
  expect(urls[1]).toContain('rev=b')
})
