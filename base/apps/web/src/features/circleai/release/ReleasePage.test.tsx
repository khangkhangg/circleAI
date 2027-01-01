import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ReleasePage } from './ReleasePage'

const original = globalThis.fetch
afterEach(() => { globalThis.fetch = original; cleanup() })

const requirement = (state: string, value: string) => ({ key: 'requirements', title: 'Every requirement has a test', state, value, detail: '' })

function show(check: ReturnType<typeof requirement>, extra: object = {}, role: 'owner' | 'member' = 'owner') {
  const gate = { tracking: true, verdict: { state: 'at_risk', pass: 0, fail: 1, wait: 0, total: 1, reason: '' }, tests: { found: false, cases: 0, passed: 0, blocked: 0 }, bugs: { open: 0, by_severity: {}, oldest_days: null, opened_week: 0, closed_week: 0 }, attention: [], project: 'Meridian', launch: null, checked_at: '2026-12-23T00:00:00Z', blockers: [], checks: [check], signers: [], custom_signers: false, red: 0, go_ok: false, go_label: null, no_go_ok: false, can_record: false, can_set_signers: false, can_sign: false, past: [], summary: null, members: [] }
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input instanceof URL ? input.href : typeof input === 'string' ? input : input.url)
    return Response.json(/\/release\b/.test(url) ? { ...gate, ...extra } : { tracking: true })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/release" element={<ReleasePage />} /></Routes>, { role, path: '/projects/p1/release' })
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

test('a task title with a date in the Sev check stays as typed', async () => {
  show({ key: 'serious', title: 'No open Sev1 or Sev2 bugs', state: 'fail', value: '1 open', detail: 'UX test 2026-12-25 Sev1 bug in scope' })
  expect(await screen.findByText('UX test 2026-12-25 Sev1 bug in scope')).toBeTruthy()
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

test('a red check turns Record go off for a member and asks an owner to confirm', async () => {
  const fail = { key: 'serious', title: 'No open Sev1 or Sev2 bugs', state: 'fail', value: '2 open', detail: '' }
  const open = { can_record: true, go_ok: true, red: 1, checks: [fail] }
  show(fail, open, 'member')
  expect(await screen.findByText('Go is off: 1 check is red')).toBeTruthy()
  expect((screen.getByText('Record go').closest('button') as HTMLButtonElement).disabled).toBe(true)
  cleanup()
  show(fail, open)
  const posts: string[] = []
  const base = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'POST') posts.push(String(init.body))
    return base(input, init)
  }) as typeof fetch
  fireEvent.click(await screen.findByText('Record go'))
  expect(await screen.findByText('1 check is not green. Record go anyway?')).toBeTruthy()
  expect(screen.getByText(/Not green: No open Sev1 or Sev2 bugs/, { selector: 'p' })).toBeTruthy()
  fireEvent.click(screen.getByText('Record go anyway'))
  await waitFor(() => expect(posts).toEqual([JSON.stringify({ verdict: 'go', force: true })]))
})

const recorded = () => {
  const posts: string[] = []
  const base = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'POST') posts.push(String(init.body))
    return base(input, init)
  }) as typeof fetch
  return posts
}
const rows = (...states: string[]) => states.map((state, i) => ({ key: `k${i}`, title: state === 'wait' ? 'Regression run on this build' : `Check ${i}`, state, value: '', detail: '' }))
const open = { can_record: true, go_ok: true }

test('five green checks and one waiting: Record go asks first, names the waiting check, then records with force', async () => {
  const checks = rows('pass', 'pass', 'pass', 'pass', 'pass', 'wait')
  show(checks[0]!, { ...open, checks })
  await screen.findByText('Record go')
  const posts = recorded()
  fireEvent.click(screen.getByText('Record go'))
  expect(await screen.findByText('1 check is not green. Record go anyway?')).toBeTruthy()
  expect(screen.getByText(/Not green: Regression run on this build/, { selector: 'p' })).toBeTruthy()
  expect(document.activeElement?.textContent).toBe('Cancel')
  expect(posts).toEqual([])
  fireEvent.click(screen.getByText('Record go anyway'))
  await waitFor(() => expect(posts).toEqual([JSON.stringify({ verdict: 'go', force: true })]))
})

test('all green: Record go records at once', async () => {
  const checks = rows('pass', 'pass')
  show(checks[0]!, { ...open, checks })
  await screen.findByText('Record go')
  const posts = recorded()
  fireEvent.click(screen.getByText('Record go'))
  await waitFor(() => expect(posts).toEqual([JSON.stringify({ verdict: 'go' })]))
  expect(screen.queryByText(/Record go anyway/)).toBeNull()
})

test('a red and a waiting check are both named in the guard', async () => {
  const checks = rows('fail', 'wait')
  show(checks[0]!, { ...open, red: 1, checks })
  await screen.findByText('Record go')
  fireEvent.click(screen.getByText('Record go'))
  expect(await screen.findByText('2 checks are not green. Record go anyway?')).toBeTruthy()
  expect(screen.getByText(/Not green: Check 0, Regression run on this build/, { selector: 'p' })).toBeTruthy()
})

const gate0 = { tracking: true, verdict: { state: 'at_risk', pass: 0, fail: 1, wait: 0, total: 1, reason: '' }, tests: { found: false, cases: 0, passed: 0, blocked: 0 }, bugs: { open: 0, by_severity: {}, oldest_days: null, opened_week: 0, closed_week: 0 }, attention: [], project: 'Meridian', launch: null, checked_at: '2026-12-23T00:00:00Z', blockers: [], checks: [], signers: [], custom_signers: false, red: 0, go_ok: false, go_label: null, no_go_ok: false, can_record: false, can_set_signers: false, can_sign: false, past: [], summary: null, members: [] }
const serve = (rel: object | null | undefined, releases: object) => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input instanceof URL ? input.href : typeof input === 'string' ? input : input.url)
    if (/\/releases\b/.test(url)) return Response.json(releases)
    if (/\/release\b/.test(url)) return Response.json({ ...gate0, ...(rel === undefined ? {} : { release: rel }) })
    return Response.json({ tracking: true })
  }) as typeof fetch
}
const noPage = async (role: 'owner' | 'member') => {
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/release" element={<ReleasePage />} /></Routes>, { role, path: '/projects/p1/release' })
 
  expect(await screen.findByText('No release yet')).toBeTruthy()
}

test('a new project with no release opens for owner and member', async () => {
  for (const role of ['owner', 'member'] as const) {
    serve(null, { releases: [], history: [] })
    await noPage(role)
    cleanup()
  }
})

test('one release exists but the gate has no release', async () => {
  const r = { id: 'r1', name: 'v1', launch_date: null, status: 'planned', milestone_ids: [] }
  serve(undefined, { releases: [r], history: [] })
  await noPage('owner')
})

test('no releases but history has rows', async () => {
  const h = { release_id: 'gone', at: '2026-12-01T00:00:00Z', who: 'Ann', scope: { milestones: [], label: null }, cleared: [] }
  serve(undefined, { releases: [], history: [h] })
  await noPage('owner')
})

test('with tracking off the page says so and owners get a link to settings', async () => {
  show(requirement('pass', 'ok'), { tracking: false })
  expect(await screen.findByText('Release tracking is off for this project.')).toBeTruthy()
  expect(screen.getByText('Open project settings').getAttribute('href')).toBe('/tasks/projects/p1/settings')
})

test('with tracking off owners can turn it on from the page, members cannot', async () => {
  show(requirement('pass', 'ok'), { tracking: false }, 'owner')
  expect(await screen.findByRole('button', { name: 'Turn on release tracking' })).toBeTruthy()
  cleanup()
  show(requirement('pass', 'ok'), { tracking: false }, 'member')
  await screen.findByText('Release tracking is off for this project.')
  expect(screen.queryByRole('button', { name: 'Turn on release tracking' })).toBeNull()
})

test('the service answers 404 while tracking is off: the page stays on /release and says so', async () => {
  globalThis.fetch = (async () => Response.json({ error: 'Not found' }, { status: 404 })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/release" element={<ReleasePage />} /><Route path="/projects/:projectId/home" element={<p>HOME</p>} /></Routes>, { role: 'owner', path: '/projects/p1/release' })
  expect(await screen.findByText('Release tracking is off for this project.')).toBeTruthy()
  expect(screen.queryByText('HOME')).toBeNull()
  expect(screen.getByText('Open project settings').getAttribute('href')).toBe('/tasks/projects/p1/settings')
})

test('a member sees the off message without the settings link', async () => {
  globalThis.fetch = (async () => Response.json({ error: 'Not found' }, { status: 404 })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/release" element={<ReleasePage />} /></Routes>, { role: 'member', path: '/projects/p1/release' })
  expect(await screen.findByText('Release tracking is off for this project.')).toBeTruthy()
  expect(screen.queryByText('Open project settings')).toBeNull()
})

test('UD08: Open coverage opens the matrix doc, and is hidden when the project has no matrix doc', async () => {
  show(requirement('fail', '1 of 3 covered'), { tests: { found: true, matrix_id: 'mx1' } })
  expect((await screen.findByText('Open coverage')).closest('a')?.getAttribute('href')).toBe('/docs/mx1')
  cleanup()
  show(requirement('fail', '1 of 3 covered'), { tests: { found: true, matrix_id: null } })
  expect(await screen.findByText('Every requirement has a test')).toBeTruthy()
  expect(screen.queryByText('Open coverage')).toBeNull()
})
