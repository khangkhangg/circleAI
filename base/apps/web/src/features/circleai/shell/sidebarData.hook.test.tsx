import { afterEach, expect, test } from 'bun:test'
import { cleanup, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { useSidebarData } from './sidebarData'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

function Probe() {
  useSidebarData('workspace-1', 'u1', [], false)
  return null
}

test('the sidebar side calls wait 1 s so the page asks for its own data first', async () => {
  const seen: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    seen.push(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url)
    return Response.json({ items: [], waiting: [], unnamed: [], pages: [], teamspaces: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Probe />, { path: '/workload' })
  await new Promise((resolve) => setTimeout(resolve, 300))
  expect(seen.filter((url) => /teamspaces|notifications|inbox/.test(url))).toEqual([])
  await waitFor(() => expect(seen.some((url) => /teamspaces/.test(url))).toBe(true), { timeout: 3000 })
  expect(seen.some((url) => /notifications/.test(url))).toBe(true)
})
