import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { fullDay } from './dayTime'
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

function serve(extra: { releases: unknown[]; task_counts?: Record<string, number>; task_total?: number }, posts: string[] = []) {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof URL ? input.href : typeof input === 'string' ? input : input.url)
    if (init?.method === 'POST') {
      posts.push(String(init.body))
      return Response.json({ made: 'r2' })
    }
    if (/\/releases\b/.test(url)) return Response.json({ history: [], ...extra })
    if (/\/milestones\b/.test(url)) return Response.json({ items: [{ id: 'm1', name: 'Beta', target_at: '2027-02-01', version: 1 }], next_cursor: null })
    return Response.json(gate)
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/release" element={<ReleasePage />} /></Routes>, { role: 'owner', path: '/projects/p1/release' })
}

test('with no release a manager gets a primary New release button and Enter saves the dialog', async () => {
  const posts: string[] = []
  serve({ releases: [], task_counts: {}, task_total: 0 }, posts)
  fireEvent.click(await screen.findByRole('button', { name: 'New release' }))
  const name = await screen.findByPlaceholderText(/For example/)
  fireEvent.change(name, { target: { value: 'v2' } })
  fireEvent.keyDown(name, { key: 'Enter' })
  await waitFor(() => expect(posts.some((body) => body.includes('"name":"v2"'))).toBe(true))
})

test('scope rows show task counts and a summary of what is outside', async () => {
  serve({ releases: [{ id: 'r1', name: 'v1.4', launch_date: null, status: 'planned', label: null, milestone_ids: ['m1'] }], task_counts: { m1: 3 }, task_total: 5 })
  expect(await screen.findByText('3 tasks in scope, 2 outside')).toBeTruthy()
  expect(screen.getByText('3 tasks')).toBeTruthy()
    expect(screen.getByText(fullDay('2027-02-01'))).toBeTruthy()
})

test('Edit scope opens a dialog that previews the count and saves with Save scope', async () => {
  serve({ releases: [{ id: 'r1', name: 'v1.4', launch_date: null, status: 'planned', label: null, milestone_ids: ['m1'] }], task_counts: { m1: 3 }, task_total: 5 })
  const inner = globalThis.fetch
  const puts: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method === 'PUT') { puts.push(String(init.body)); return Response.json({ ok: true, cleared: [] }) }
    return inner(input, init)
  }) as typeof fetch
  fireEvent.click(await screen.findByRole('button', { name: 'Edit scope' }))
  const dialog = await screen.findByRole('dialog')
  expect(dialog.textContent).toContain('3 tasks in scope, 2 outside')
  fireEvent.click(within(dialog).getByText('Beta'))
  await waitFor(() => expect(dialog.textContent).toContain('0 tasks in scope, 5 outside'))
  fireEvent.click(screen.getByRole('button', { name: 'Save scope' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Save and clear sign-offs' }))
  await waitFor(() => expect(puts.some((body) => body.includes('"milestone_ids":[]'))).toBe(true))
})

/** RJ17 and RJ18: at 390 the picker is a full width list and the scope dialog scrolls with a stacked Save. */
test('the picker is a full width list and the scope dialog fits the phone', async () => {
  serve({ releases: [{ id: 'r1', name: 'v1.4', launch_date: null, status: 'planned', label: null, milestone_ids: ['m1'] }], task_counts: { m1: 3 }, task_total: 5 })
  fireEvent.click(await screen.findByRole('button', { name: 'Release' }))
  expect((await screen.findByRole('menu')).className).toContain('phone-menu')
  fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
  fireEvent.click(await screen.findByRole('button', { name: 'Edit scope' }))
  const dialog = await screen.findByRole('dialog')
  expect(dialog.className).toMatch(/max-h-\[calc/)
  expect(dialog.className).toContain('overflow-y-auto')
  expect(within(dialog).getByRole('button', { name: 'Save scope' }).parentElement!.className).toContain('flex-col-reverse')
})
