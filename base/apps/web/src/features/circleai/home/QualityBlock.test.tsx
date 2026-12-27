import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { QualityBlock } from './QualityBlock'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const quality = {
  tracking: true,
  bugs: { open: 1, by_severity: { Sev1: 0, Sev2: 1, Sev3: 0, Sev4: 0 }, oldest_days: 2, opened_week: 1, closed_week: 0 },
  tests: { build: '12', at: '2026-12-01', pass_rate: 90, previous: null, trend: [90], blocked: 0 },
  attention: [], requirements: null, burnup: [], verdict: { state: 'at_risk' },
}

test('the Quality block links to the Release gate and says so', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input instanceof Request ? input.url : input)
    return Response.json(url.includes('flag=1') ? { tracking: true } : url.includes('quality') ? quality : { blockers: [] })
  }) as typeof fetch
  renderWithWorkspace(<QualityBlock workspaceId="w1" projectId="p1" guest={false} />)
  const links = await screen.findAllByRole('link', { name: 'Open Release' })
  expect(links[0].getAttribute('href')).toBe('/projects/p1/release')
  expect(screen.queryByRole('link', { name: 'Open Quality report' })).toBeNull()
})
