import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ReleasePage } from './ReleasePage'

const original = globalThis.fetch
afterEach(() => {
  globalThis.fetch = original
  cleanup()
})

const gate = {
  tracking: true, verdict: { state: 'ready', pass: 1, fail: 0, wait: 0, total: 1, reason: '' }, project: 'Meridian', launch: null, checked_at: '2026-12-23T00:00:00Z',
  tests: { found: false, cases: 0, passed: 0, blocked: 0 }, bugs: { open: 1, by_severity: {}, oldest_days: null, opened_week: 0, closed_week: 0 },
  attention: [], blockers: [], checks: [], signers: [{ user_id: 'u1', name: 'Hana', role: 'Required', state: 'go', at: null, me: false }],
  custom_signers: false, red: 0, go_ok: true, go_label: null, no_go_ok: false, can_record: false, can_set_signers: false, can_sign: false, past: [], summary: null, members: [],
  release: { id: 'r1', name: 'v1.4', launch_date: '2027-02-12', status: 'planned' }, outside: ['Slot freezes'],
}
const records = { releases: [{ id: 'r1', name: 'v1.4', launch_date: '2027-02-12', status: 'planned', label: null, milestone_ids: [] }],
  history: [{ release_id: 'r1', at: '2026-12-23T00:00:00Z', who: 'Maya', scope: { milestones: [], label: null }, cleared: ['Hana'] }] }

test('the picker names the release and the scope warns about an open Sev1 outside it', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input instanceof URL ? input.href : typeof input === 'string' ? input : input.url)
    return Response.json(/\/releases\b/.test(url) ? records : /\/release\b/.test(url) ? gate : { items: [] })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/release" element={<ReleasePage />} /></Routes>, { role: 'owner', path: '/projects/p1/release' })
  expect(await screen.findByText(/Open Sev1 outside this release: Slot freezes/)).toBeTruthy()
  expect(screen.getByLabelText('Release').textContent).toContain('v1.4')
  expect(await screen.findByText(/Scope changed by Maya, which cleared the sign-offs of Hana/)).toBeTruthy()
})
