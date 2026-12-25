import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ObjectivesMatrix } from './ObjectivesMatrix'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

test('shows a legend and a glyph per state, and sends the project filter', async () => {
  const urls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    urls.push(String(input))
    return Response.json({
      objectives: [{ objective_id: 'o1', title: 'Grow', members: [{ user_id: 'a', state: 'at_risk', percent: 40 }, { user_id: 'b', state: 'none', percent: null }] }],
    })
  }) as unknown as typeof fetch
  const members = [
    { user: { id: 'a', name: 'Ana' }, capacity: 10, load: 1, done: 0, overdue: 0, blocked: 0, features_done: 0 },
    { user: { id: 'b', name: 'Ben' }, capacity: 10, load: 1, done: 0, overdue: 0, blocked: 0, features_done: 0 },
  ]
  renderWithWorkspace(
    <ObjectivesMatrix workspaceId="workspace-1" query={{ period: 'week', from: '', team: '', project_id: 'p1' } as never} members={members as never} />,
  )
  const legend = await screen.findByRole('list', { name: 'Legend' })
  expect(legend.querySelectorAll('svg').length).toBe(4)
  expect(legend.textContent).toContain('Achieved')
  expect(document.querySelector('[title="At risk, 40%"] svg')?.getAttribute('class')).toContain('text-warn')
  expect(document.querySelector('[title="Not started"] svg')?.getAttribute('class')).toContain('text-muted-foreground')
  expect(urls.some((u) => u.includes('project_id=p1'))).toBe(true)
})
