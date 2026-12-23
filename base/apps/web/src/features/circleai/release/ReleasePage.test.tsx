import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ReleasePage } from './ReleasePage'

const original = globalThis.fetch
afterEach(() => { globalThis.fetch = original; cleanup() })

const requirement = (state: string, value: string) => ({ key: 'requirements', title: 'Every requirement has a test', state, value, detail: '' })

function show(check: ReturnType<typeof requirement>, extra: object = {}) {
  const gate = { tracking: true, verdict: { state: 'at_risk', pass: 0, fail: 1, wait: 0, total: 1, reason: '' }, tests: { found: false, cases: 0, passed: 0, blocked: 0 }, bugs: { open: 0, by_severity: {}, oldest_days: null, opened_week: 0, closed_week: 0 }, attention: [], project: 'Meridian', launch: null, checked_at: '2026-12-23T00:00:00Z', blockers: [], checks: [check], signers: [], custom_signers: false, red: 0, go_ok: false, go_label: null, no_go_ok: false, can_record: false, can_set_signers: false, can_sign: false, past: [], summary: null, members: [] }
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input instanceof URL ? input.href : typeof input === 'string' ? input : input.url)
    return Response.json(/\/release\b/.test(url) ? { ...gate, ...extra } : { tracking: true })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/release" element={<ReleasePage />} /></Routes>, { path: '/projects/p1/release' })
}

test('a project with a requirement shows the coverage row with its count', async () => {
  show(requirement('fail', '1 of 3 covered'))
  expect(await screen.findByText('Every requirement has a test')).toBeTruthy()
  expect(screen.getByText('1 of 3 covered')).toBeTruthy()
})

test('a project with no requirement hides the Not tracked row', async () => {
  show(requirement('na', 'Not tracked'))
  await screen.findByText(/Release gate/)
  expect(screen.queryByText('Every requirement has a test')).toBeNull()
})

test('a ticked check shows its day like the rest of the page, and the matrix row opens the doc', async () => {
  show({ key: 'rate', title: 'Pass rate', state: 'pass', value: '90%', detail: 'Ticked 2026-12-22.' }, { tests: { found: true, matrix_id: 'm1' } })
  expect(await screen.findByText(/Ticked Tue 22 Dec/)).toBeTruthy()
  expect(screen.getByText('Open matrix').closest('a')?.getAttribute('href')).toBe('/docs/m1')
})

test('the Open links use the doc ids the service returns, and hide the link when there is no doc', async () => {
  const row = (key: string, title: string) => ({ key, title, state: 'pass', value: 'ok', detail: '' })
  show(row('risks', 'Risks'), { risks: { found: true, open_high: 0, risk_id: 'rk1' } })
  expect((await screen.findByText('Open risks')).closest('a')?.getAttribute('href')).toBe('/docs/rk1')
  cleanup()
  show(row('rate', 'Pass rate'), { tests: { found: true, matrix_id: null } })
  expect(await screen.findByText('Pass rate')).toBeTruthy()
  expect(screen.queryByText('Open matrix')).toBeNull()
})

test('a build from the matrix shows read only with its source', async () => {
  show(requirement('pass', 'ok'), { can_set_signers: true, saved_build: '', tests: { found: true, build: '3.3.1' } })
  expect(await screen.findByText('Build from the Test matrix')).toBeTruthy()
  expect(screen.queryByPlaceholderText('For example 2.4.1')).toBeNull()
})
