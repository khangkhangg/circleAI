import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { CheckInPage, CheckInSkeleton } from './CheckInPage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const result = (id: string, owner: string, extra: Record<string, unknown> = {}) => ({
  id, name: `Result ${id}`, unit: 'number', how: 'typed', project_id: null, milestone_id: null, start: 0, target: 10, actual: 3, percent: 30,
  state: 'at_risk', reason: null, source: null, owner: { id: owner, name: owner }, can_type: true,
  history: [{ id: 1, value: 3, note: null, by_name: 'x', at: '2026-12-14T09:00:00Z' }], objective_id: 'o', ...extra,
})

function serve(keyResults: unknown[], sent: { path: string; method?: string; body?: Record<string, unknown> }[] = [], objectives?: unknown[]) {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method && init.method !== 'GET') {
      sent.push({ path: url.pathname, method: init.method, body: init.body ? JSON.parse(String(init.body)) : undefined })
      return Response.json({ id: 1 })
    }
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u', display_name: 'u', email: 'u@example.com' })
    if (/\/objectives$/.test(url.pathname)) {
      return Response.json({ period: '2026-Q4', start: '2026-10-01', end: '2026-12-31', can_edit: true, gone: 50,
        objectives: objectives ?? [{ id: 'o', name: 'Grow', visible: 'everyone', owner: { id: 'u', name: 'u' }, project_ids: [], on_track: 0, level: 'company', key_results: keyResults }],
        projects: [], members: [], teams: [] })
    }
    return Response.json({})
  }) as typeof fetch
}

test('each key result of mine is one compact card, Add sends the value and today, and Undo takes it back', async () => {
  const sent: { path: string; method?: string; body?: Record<string, unknown> }[] = []
  serve([result('a', 'u'), result('b', 'u'), result('c', 'someone-else')], sent)
  renderWithWorkspace(<CheckInPage />, { path: '/check-in' })
  const boxes = await screen.findAllByLabelText('New value')
  expect(boxes.length).toBe(2)
  expect(document.querySelector('textarea')).toBeNull()
  const user = userEvent.setup()
  await user.type(boxes[0] as HTMLElement, '4')
  await user.click(screen.getAllByRole('button', { name: 'Add' })[0] as HTMLElement)
  await waitFor(() => expect(sent.length).toBe(1))
  expect(sent[0]?.path).toMatch(/\/key-results\/\w+\/check-ins$/)
  expect(sent[0]?.body?.value).toBe('4')
  expect(String(sent[0]?.body?.date)).toMatch(/^\d{4}-\d\d-\d\d$/)
  expect(await screen.findByText('1 of 2 added')).not.toBeNull()
  await user.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(sent[1]?.method).toBe('DELETE'))
  expect(sent[1]?.path).toMatch(/\/check-ins\/1$/)
  await waitFor(() => expect(screen.getAllByLabelText('New value').length).toBe(2))
  expect(screen.getByText('0 of 2 added')).not.toBeNull()
})

test('Enter adds and focus moves to the next value box', async () => {
  serve([result('a', 'u'), result('b', 'u')])
  renderWithWorkspace(<CheckInPage />, { path: '/check-in' })
  const boxes = await screen.findAllByLabelText('New value')
  await waitFor(() => expect(document.activeElement).toBe(boxes[0]))
  const user = userEvent.setup()
  await user.type(boxes[0] as HTMLElement, '4{Enter}')
  await waitFor(() => expect(document.activeElement).toBe(boxes[1]))
})

test('only the first 10 show, Show more opens the rest, and cards sit under their objective', async () => {
  const many = Array.from({ length: 12 }, (_, n) => result(`k${n}`, 'u'))
  serve([], [], [
    { id: 'o1', name: 'Grow', visible: 'everyone', owner: { id: 'u', name: 'u' }, project_ids: [], on_track: 0, level: 'company', key_results: many.slice(0, 7) },
    { id: 'o2', name: 'Retain', visible: 'everyone', owner: { id: 'x', name: 'x' }, project_ids: [], on_track: 0, level: 'team', key_results: many.slice(7) },
  ])
  renderWithWorkspace(<CheckInPage />, { path: '/check-in' })
  expect((await screen.findAllByLabelText('New value')).length).toBe(10)
  expect(screen.getByRole('heading', { name: 'Grow' })).not.toBeNull()
  expect(screen.getByRole('heading', { name: 'Retain' })).not.toBeNull()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Show 2 more' }))
  expect(screen.getAllByLabelText('New value').length).toBe(12)
  expect(screen.queryByRole('button', { name: /Show .* more/ })).toBeNull()
})

test('a key result listed twice shows once in the cards and in Last week, and only typed ones count', async () => {
  serve([], [], [
    { id: 'o1', name: 'Grow', visible: 'everyone', owner: { id: 'u', name: 'u' }, project_ids: [], on_track: 0, level: 'company', key_results: [result('a', 'u'), result('auto', 'u', { can_type: false, how: 'project' })] },
    { id: 'o2', name: 'Team', visible: 'everyone', owner: { id: 'x', name: 'x' }, project_ids: [], on_track: 0, level: 'team', key_results: [result('a', 'u', { history: [{ id: 2, value: 5, note: null, by_name: 'x', at: '2026-12-20T09:00:00Z' }] })] },
  ])
  renderWithWorkspace(<CheckInPage />, { path: '/check-in' })
  expect((await screen.findAllByLabelText('New value')).length).toBe(1)
  expect(screen.getAllByText('Result a').length).toBe(2)
  expect(screen.queryByText('Result auto')).toBeNull()
  expect(screen.getByText('0 of 1 added')).not.toBeNull()
})

test('a suggestion from a meeting fills the value once used, and Ignore hides it', async () => {
  serve([
    { ...result('a', 'u'), suggestion: { value: 33, by: 'Daniel', at: '2026-12-17T00:12:00Z', quote: 'We are at 33 percent.' } },
    result('b', 'u'),
  ])
  renderWithWorkspace(<CheckInPage />, { path: '/check-in' })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Use 33' }))
  expect((screen.getAllByLabelText('New value')[0] as HTMLInputElement).value).toBe('33')
  await user.click(screen.getByRole('button', { name: 'Ignore' }))
  expect(screen.queryByRole('button', { name: 'Use 33' })).toBeNull()
})

test('Esc leaves for My OKRs', async () => {
  serve([result('a', 'u')])
  renderWithWorkspace(<Routes><Route path="/check-in" element={<CheckInPage />} /><Route path="/my-okrs" element={<p>Back at My OKRs</p>} /></Routes>, { path: '/check-in' })
  await screen.findAllByLabelText('New value')
  fireEvent.keyDown(document.body, { key: 'Escape' })
  expect(await screen.findByText('Back at My OKRs')).not.toBeNull()
})

test('the card shows the last value and the target', async () => {
  serve([result('a', 'u')])
  renderWithWorkspace(<CheckInPage />, { path: '/check-in' })
  expect(await screen.findByText(/Last 3 on .*Target 10\./)).not.toBeNull()
})

test('the loading skeleton is 4 cards with the real card shape', () => {
  const { container } = render(<CheckInSkeleton />)
  const cards = container.querySelectorAll('[aria-hidden]')
  expect(cards.length).toBe(4)
  expect(cards[0]?.className).toContain('min-h-16')
})

test('a key result with no target says Set a target first and has no value box', async () => {
  serve([result('a', 'u', { target: null })], [])
  renderWithWorkspace(<CheckInPage />, { path: '/check-in' })
  expect(await screen.findByText('Set a target first')).not.toBeNull()
  expect(screen.queryAllByLabelText('New value').length).toBe(0)
})
