import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ReleasesPage } from './ReleasesPage'

const original = globalThis.fetch
afterEach(() => { globalThis.fetch = original; cleanup() })

function show(releases: object[], tracking = true) {
  globalThis.fetch = (async (url: string) =>
    url.includes('flag=1')
      ? Response.json({ tracking })
      : Response.json({ releases, history: [], task_counts: { m1: 3, m2: 2 }, task_total: 9 })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/releases" element={<ReleasesPage />} /></Routes>, { role: 'owner', path: '/projects/p1/releases' })
}

test('lists each release with its date, status and task count, and links to the gate', async () => {
  show([{ id: 'r1', name: 'v1.4', launch_date: '2026-12-30', status: 'planned', label: null, milestone_ids: ['m1', 'm2'] }])
  expect(await screen.findByText('v1.4')).toBeTruthy()
  expect(screen.getByText('Planned')).toBeTruthy()
  expect(screen.getByText('5 tasks')).toBeTruthy()
  expect(screen.getByText('v1.4').closest('a')?.getAttribute('href')).toBe('/projects/p1/release?release=r1')
})

test('no releases shows the empty line', async () => {
  show([])
  expect(await screen.findByText('No releases yet')).toBeTruthy()
})

test('a project with release tracking off lists no releases', async () => {
  show([{ id: 'r1', name: 'v1.4', launch_date: '2026-12-30', status: 'planned', label: null, milestone_ids: [] }], false)
  expect(await screen.findByText('Release tracking is off for this project.')).toBeTruthy()
  expect(screen.queryByText('v1.4')).toBeNull()
})
