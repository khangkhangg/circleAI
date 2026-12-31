import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { useLocation } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ObjectivesPage } from './ObjectivesPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

const answer = (routes: [RegExp, unknown][]) => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const empty: [RegExp, unknown][] = [[/\/(relations|attachments)$/, []], [/\/requirements\?/, { links: [], declined: [], meetings: [] }]]
    return Response.json([...routes, ...empty].find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

test('7 key results show 3, expand in place with Show 2 more and fold back', async () => {
  const result = (id: string, name: string, how: string, actual: number) => ({ id, name, how, unit: 'number', start: 0, target: 6, actual, state: 'on_track', percent: 50, expected: null, due: null, direction: 'up', project_id: null, milestone_id: null, reason: null, history: [], owner: { id: 'u', name: 'Hana' }, source: null, can_type: false })
  answer([[/insights/, { problems: [], improvements: [] }], [/objectives\?/, { period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 0, gone: 100, projects: [], members: [],
    objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: { id: 'u', name: 'Hana' }, key_results: Array.from({ length: 7 }, (_, i) => result(`kr${i}`, `Result ${i}`, 'typed', i)) }] }]])
  renderWithWorkspace(<ObjectivesPage />, { path: '/objectives?period=2026-Q4' })
  expect(await screen.findByText('Result 0')).toBeTruthy()
  expect(screen.queryByText('Result 3')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Show 4 more' }))
  expect(screen.getByText('Result 4')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Show fewer' }))
  expect(screen.queryByText('Result 3')).toBeNull()
})

test('a link with focus=value lands in the check-in value field', async () => {
  const result = (id: string, name: string, how: string, actual: number) => ({ id, name, how, unit: 'number', start: 0, target: 6, actual, state: 'on_track', percent: 50, expected: null, due: null, direction: 'up', project_id: null, milestone_id: null, reason: null, history: [], owner: { id: 'u', name: 'Hana' }, source: null, can_type: true })
  answer([[/insights/, { problems: [], improvements: [] }], [/objectives\?/, { period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 0, gone: 100, projects: [], members: [],
    objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: { id: 'u', name: 'Hana' }, key_results: Array.from({ length: 7 }, (_, i) => result(`kr${i}`, `Result ${i}`, 'typed', i)) }] }]])
  renderWithWorkspace(<ObjectivesPage />, { path: '/objectives?period=2026-Q4&result=kr0&focus=value' })
  await waitFor(() => expect((document.activeElement as HTMLInputElement | null)?.name).toBe('value'))
})

test('the key result panel has no Save button, it saves by itself', async () => {
  const result = (id: string, name: string, how: string, actual: number) => ({ id, name, how, unit: 'number', start: 0, target: 6, actual, state: 'on_track', percent: 50, expected: null, due: null, direction: 'up', project_id: null, milestone_id: null, reason: null, history: [], owner: { id: 'u', name: 'Hana' }, source: null, can_type: true })
  answer([[/insights/, { problems: [], improvements: [] }], [/objectives\?/, { period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 0, gone: 100, projects: [], members: [],
    objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: { id: 'u', name: 'Hana' }, key_results: Array.from({ length: 7 }, (_, i) => result(`kr${i}`, `Result ${i}`, 'typed', i)) }] }]])
  renderWithWorkspace(<ObjectivesPage />, { path: '/objectives?period=2026-Q4&result=kr0' })
  await screen.findByRole('button', { name: 'Close panel' })
  expect(screen.queryAllByRole('button', { name: /^Save\b/ })).toHaveLength(0)
})

test('an objective link opens that objective panel', async () => {
  const result = (id: string, name: string, how: string, actual: number) => ({ id, name, how, unit: 'number', start: 0, target: 6, actual, state: 'on_track', percent: 50, expected: null, due: null, direction: 'up', project_id: null, milestone_id: null, reason: null, history: [], owner: { id: 'u', name: 'Hana' }, source: null, can_type: true })
  answer([[/comments/, { comments: [] }], [/insights/, { problems: [], improvements: [] }], [/objectives\?/, { period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 0, gone: 100, projects: [], members: [],
    objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: { id: 'u', name: 'Hana' }, key_results: Array.from({ length: 7 }, (_, i) => result(`kr${i}`, `Result ${i}`, 'typed', i)) }] }]])
  renderWithWorkspace(<ObjectivesPage />, { path: '/objectives?period=2026-Q4&objective=o' })
  expect(await screen.findByRole('button', { name: 'Close panel' })).toBeTruthy()
})

test('the At risk line is 13 px muted and the key result rows run the full width of the header', async () => {
  const result = (id: string, name: string, state: string) => ({ id, name, how: 'typed', unit: 'number', start: 0, target: 6, actual: 1, state, percent: 20, expected: null, due: null, direction: 'up', project_id: null, milestone_id: null, source: null, reason: null, owner: { id: 'u', name: 'Hana' }, can_type: true, history: [] })
  answer([[/insights/, { problems: [], improvements: [] }], [/objectives\/?/, { period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 0, gone: 100, objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: { id: 'u', name: 'Hana' }, key_results: [result('k1', 'Slipping result', 'at_risk')] }], members: [], projects: [], period_list: [] }]])
  renderWithWorkspace(<ObjectivesPage />, { path: '/objectives?period=2026-Q4' })
  const risk = (await screen.findByText(/At risk:/)).closest('p')!
  expect(risk.className).toContain('text-sm text-muted-foreground')
  const rows = screen.getAllByText('Slipping result').map((node) => node.closest('.border-b')).filter(Boolean)
  expect(rows.length).toBeGreaterThan(0)
  for (const row of rows) expect(row!.className).not.toContain('max-w-')
    // the header cells use the same column template as the rows, so Set by stays over its cells
    expect(screen.getByText('Set by').closest('[data-head]')!.className).toContain('grid-cols-')
    expect(screen.getByText('Set by').className).toContain('@3xl:block')
    // the header and every key result row use one column template class, so each column has the same x
    expect(document.querySelector('[data-key-result] > div')!.className).toContain('kr-cols')
    expect(screen.getByText('Set by').closest('[data-head]')!.className).toContain('kr-cols')
})

test('UI09: closing the panel takes the result out of the address', async () => {
  const result = (id: string, name: string) => ({ id, name, how: 'typed', unit: 'number', start: 0, target: 6, actual: 3, state: 'on_track', percent: 50, expected: null, due: null, direction: 'up', project_id: null, milestone_id: null, reason: null, history: [], owner: { id: 'u', name: 'Hana' }, source: null, can_type: true })
  answer([[/insights/, { problems: [], improvements: [] }], [/objectives\/?/, { period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 0, gone: 100, projects: [], members: [], objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: { id: 'u', name: 'Hana' }, key_results: [result('kr0', 'Result 0')] }] }]])
  const Where = () => <p data-testid="where">{useLocation().search}</p>
  renderWithWorkspace(<><ObjectivesPage /><Where /></>, { path: '/objectives?period=2026-Q4&result=kr0' })
  expect(screen.getByTestId('where').textContent).toContain('result=kr0')
  fireEvent.click(await screen.findByRole('button', { name: 'Close panel' }))
  await waitFor(() => expect(screen.getByTestId('where').textContent).not.toContain('result='))
})
