import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { CheckInPage } from './CheckInPage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const result = (id: string, owner: string) => ({ id, name: `Result ${id}`, unit: 'number', how: 'typed', project_id: null, milestone_id: null, start: 0, target: 10, actual: 3, percent: 30, state: 'at_risk', reason: null, source: null, owner: { id: owner, name: owner }, can_type: true, history: [{ id: 1, value: 3, note: null, by_name: 'x', at: '2026-12-14T09:00:00Z' }], objective_id: 'o' })

test('each key result of mine has its own form, with its own date, and a save sends that date', async () => {
  const sent: { path: string; body: Record<string, unknown> }[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method && init.method !== 'GET') { sent.push({ path: url.pathname, body: JSON.parse(String(init.body)) }); return Response.json({ id: 1 }) }
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u', display_name: 'u', email: 'u@example.com' })
    if (/\/objectives$/.test(url.pathname)) return Response.json({ period: '2026-Q4', start: '2026-10-01', end: '2026-12-31', can_edit: true, gone: 50, objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', owner: { id: 'u', name: 'u' }, project_ids: [], on_track: 0, level: 'company', key_results: [result('a', 'u'), result('b', 'u'), result('c', 'someone-else')] }], projects: [], members: [], teams: [] })
    return Response.json({})
  }) as typeof fetch
  renderWithWorkspace(<CheckInPage />, { path: '/check-in' })
  const forms = await screen.findAllByRole('button', { name: 'Add check-in' })
  expect(forms.length).toBeGreaterThan(0)
  expect(forms.length).toBeLessThanOrEqual(2)
  const user = userEvent.setup()
  const [value] = await screen.findAllByLabelText('New value')
  await user.type(value!, '4')
  await user.click(forms[0]!)
  await waitFor(() => expect(sent.length).toBe(1))
  expect(sent[0]!.path).toMatch(/key-results\/\w+\/check-ins$/)
  expect(sent[0]!.body.value).toBe('4')
  expect(String(sent[0]!.body.date)).toMatch(/^\d{4}-\d\d-\d\d$/)
})

test('a suggestion from a meeting fills the value only when used, and the narrow sheet shows one key result at a time', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u', display_name: 'u', email: 'u@example.com' })
    if (/\/objectives$/.test(url.pathname)) return Response.json({ period: '2026-Q4', start: '2026-10-01', end: '2026-12-31', can_edit: true, gone: 50, objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', owner: { id: 'u', name: 'u' }, project_ids: [], on_track: 0, level: 'company', key_results: [{ ...result('a', 'u'), suggestion: { value: 33, by: 'Daniel', at: '2026-12-17T00:12:00Z', quote: 'We are at 33 percent.' } }, result('b', 'u')] }], projects: [], members: [], teams: [] })
    return Response.json({})
  }) as typeof fetch
  renderWithWorkspace(<CheckInPage />, { path: '/check-in' })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Use 33' }))
  expect((screen.getAllByLabelText('New value')[0] as HTMLInputElement).value).toBe('33')
  const forms = document.querySelectorAll('form')
  expect(forms[0]!.className).not.toContain('max-sm:hidden')
  expect(forms[1]!.className).toContain('max-sm:hidden')
  await user.click(screen.getByRole('button', { name: 'Ignore' }))
  expect(screen.queryByRole('button', { name: 'Use 33' })).toBeNull()
})

test('the first box has focus, a save empties the form, and Esc leaves for My OKRs', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method && init.method !== 'GET') return Response.json({ id: 1 })
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u', display_name: 'u', email: 'u@example.com' })
    if (/\/objectives$/.test(url.pathname)) return Response.json({ period: '2026-Q4', start: '2026-10-01', end: '2026-12-31', can_edit: true, gone: 50, objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', owner: { id: 'u', name: 'u' }, project_ids: [], on_track: 0, level: 'company', key_results: [result('a', 'u')] }], projects: [], members: [], teams: [] })
    return Response.json({})
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/check-in" element={<CheckInPage />} /><Route path="/my-okrs" element={<p>Back at My OKRs</p>} /></Routes>, { path: '/check-in' })
  const user = userEvent.setup()
  const box = (await screen.findByLabelText('New value')) as HTMLInputElement
  await waitFor(() => expect(document.activeElement).toBe(box))
  await user.type(box, '4')
  await user.click(screen.getByRole('button', { name: 'On track' }))
  await user.click(screen.getByRole('button', { name: 'Add check-in' }))
  await waitFor(() => expect(box.value).toBe(''))
  fireEvent.keyDown(document.body, { key: 'Escape' })
  expect(await screen.findByText('Back at My OKRs')).not.toBeNull()
})

test('the title line shows the last value and the target, and the note is a tall box', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u', display_name: 'u', email: 'u@example.com' })
    if (/\/objectives$/.test(url.pathname)) return Response.json({ period: '2026-Q4', start: '2026-10-01', end: '2026-12-31', can_edit: true, gone: 50, objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', owner: { id: 'u', name: 'u' }, project_ids: [], on_track: 0, level: 'company', key_results: [result('a', 'u')] }], projects: [], members: [], teams: [] })
    return Response.json({})
  }) as typeof fetch
  renderWithWorkspace(<CheckInPage />, { path: '/check-in' })
  expect(await screen.findByText(/Last 3 on .*\. Target 10\./)).not.toBeNull()
  expect(document.querySelector('textarea[name="note"]')).not.toBeNull()
})

// Chrome's calendar button is a Tab stop inside the date box: the box is :focus-within there, not :focus
test('the date box keeps its focus ring when Tab lands on the calendar button', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u', display_name: 'u', email: 'u@example.com' })
    if (/\/objectives$/.test(url.pathname)) return Response.json({ period: '2026-Q4', start: '2026-10-01', end: '2026-12-31', can_edit: true, gone: 50, objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', owner: { id: 'u', name: 'u' }, project_ids: [], on_track: 0, level: 'company', key_results: [result('a', 'u')] }], projects: [], members: [], teams: [] })
    return Response.json({})
  }) as typeof fetch
  renderWithWorkspace(<CheckInPage />, { path: '/check-in' })
  await screen.findAllByLabelText('New value')
  expect(document.querySelector('input[name="date"]')?.className).toContain('focus-within:shadow-focus')
})
