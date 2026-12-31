import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ObjectivesPage } from './ObjectivesPage'
import { wideScreen } from '@/test/wide'
import { expectHeader } from '@/test/header'

wideScreen()

const originalFetch = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = originalFetch
})

const who = (id: string, name: string) => ({ id, name })
const result = (id: string, name: string, owner = who('u', 'Hana'), extra: object = {}) => ({ id, name, how: 'typed', unit: 'number', start: 0, target: 6, actual: 1, state: 'on_track', percent: 20, expected: null, due: null, direction: 'up', project_id: null, milestone_id: null, owner, history: [], can_type: true, can_edit: true, source: null, reason: null, tag: null, ...extra })
const row = (id: string, name: string, owner: ReturnType<typeof who>, results: unknown[], extra: object = {}) => ({ id, name, visible: 'everyone', on_track: 1, project_ids: [], owner, key_results: results, level: 'company', team_id: null, parent_id: null, score: 20, state: 'on_track', people: 1, ...extra })
const hana = who('u', 'Hana')
const maya = who('m', 'Maya')
const base = (objectives: unknown[], extra: object = {}) => ({ period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 3, gone: 100, projects: [{ id: 'p1', name: 'Meridian' }], members: [hana, maya], teams: [{ id: 't1', name: 'Product', member_ids: ['u'] }], objectives, ...extra })

function show(path: string, payload: unknown, status = 200) {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    calls.push(`${init?.method ?? 'GET'} ${url.pathname}${init?.body ? ` ${init.body}` : ''}`)
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [] })
    if (/\/comments/.test(url.pathname)) return Response.json({ comments: [] })
    if (/\/portfolio/.test(url.pathname)) return Response.json({ projects: [] })
    if (/\/objectives$/.test(url.pathname) && (!init?.method || init.method === 'GET')) return Response.json(payload, { status })
    return Response.json({ id: 'x', ok: true })
  }) as typeof fetch
  renderWithWorkspace(<ObjectivesPage />, { path })
  return calls
}

const three = () =>
  base([
    row('a', 'Grow activation', hana, [result('k1', 'Activation rate')]),
    row('b', 'Reduce churn', maya, [result('k2', 'Churn', maya)]),
    row('c', 'Launch checklist', maya, [result('k3', 'Checklist done', hana)], { team_id: 't1' }),
  ])

const shownCount = (text: string) => screen.findByText((_, node) => node?.getAttribute('aria-live') === 'polite' && node.textContent === text)

test('no filter: no chip row and the count says all', async () => {
  show('/objectives?period=2026-Q4', three())
  expect(await shownCount('Showing 3 of 3 objectives')).toBeTruthy()
  expect(screen.queryByRole('group', { name: 'Objectives' })).toBeNull()
})

test('a lead narrows the list to her objectives and to objectives with a key result she owns', async () => {
  show('/objectives?period=2026-Q4&lead=u', three())
  expect(await shownCount('Showing 2 of 3 objectives for Hana')).toBeTruthy()
  expect(screen.queryByText('Reduce churn')).toBeNull()
  expect(screen.getByText('Launch checklist')).toBeTruthy()
})

test('chosen objectives show as chips and Clear objectives takes them away', async () => {
  show('/objectives?period=2026-Q4&objectives=a,b', three())
  const chips = await screen.findByRole('group', { name: 'Objectives' })
  expect(within(chips).getByRole('button', { name: 'Remove Grow activation' })).toBeTruthy()
  expect(await shownCount('Showing 2 of 3 objectives')).toBeTruthy()
  await userEvent.setup().click(within(chips).getByRole('button', { name: 'Clear objectives' }))
  expect(await shownCount('Showing 3 of 3 objectives')).toBeTruthy()
  expect(screen.queryByRole('group', { name: 'Objectives' })).toBeNull()
})

test('Move up is off on the first row, Move down on the last, and Move to top is sent', async () => {
  const calls = show('/objectives?period=2026-Q4', three())
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'More for Grow activation' }))
  expect((await screen.findByRole('menuitem', { name: 'Move up' })).getAttribute('aria-disabled')).toBe('true')
  expect(screen.getByRole('menuitem', { name: 'Move down' }).getAttribute('aria-disabled')).toBeNull()
  await user.keyboard('{Escape}')
  await user.click(screen.getByRole('button', { name: 'More for Launch checklist' }))
  expect((await screen.findByRole('menuitem', { name: 'Move down' })).getAttribute('aria-disabled')).toBe('true')
  await user.click(screen.getByRole('menuitem', { name: 'Move to top' }))
  await waitFor(() => expect(calls.some((call) => call.startsWith('POST /ai/workspaces/workspace-1/objectives/c/move') && call.includes('"top"'))).toBe(true))
})

test('Archive asks first and Undo restores it', async () => {
  const calls = show('/objectives?period=2026-Q4', three())
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'More for Reduce churn' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Archive' }))
  expect(calls.some((call) => call.startsWith('DELETE'))).toBe(false)
  await user.click(await screen.findByRole('button', { name: 'Archive' }))
  await waitFor(() => expect(calls.some((call) => call.startsWith('DELETE ') && call.includes('/objectives/b'))).toBe(true))
  await user.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls.some((call) => call.includes('/objectives/b/restore'))).toBe(true))
})

test('filters that match nothing say so with one Clear filters button', async () => {
  show('/objectives?period=2026-Q4&lead=zz', three())
  expect(await screen.findByText('No objectives match these filters')).toBeTruthy()
  expect(await shownCount('Showing 0 of 3 objectives')).toBeTruthy()
  expect(screen.getAllByRole('button', { name: 'Clear filters' })).toHaveLength(1)
})

test('the page that cannot load keeps its header and says what happened', async () => {
  show('/objectives?period=2026-Q4', { error: 'down' }, 500)
  expect(await screen.findByRole('heading', { name: 'Objectives' })).toBeTruthy()
  expect(await screen.findByText(/Could not load objectives/)).toBeTruthy()
})

test('a guest who is refused sees the no access page and an Ask for access button that is off', async () => {
  show('/objectives?period=2026-Q4', { error: 'no' }, 403)
  expect(await screen.findByText('You cannot see this page')).toBeTruthy()
  expect((screen.getByRole('button', { name: 'Ask for access' }) as HTMLButtonElement).disabled).toBe(true)
})

test('a member sees how many key results are kept back', async () => {
  show('/objectives?period=2026-Q4', base([row('a', 'Hire', hana, [], { hidden_results: 2 })], { can_edit: false }))
  expect(await screen.findByText('2 key results are for owners and admins')).toBeTruthy()
  expect(screen.queryByText('No key results yet')).toBeNull()
})

test('a check-in says what the server wrote and Undo deletes it', async () => {
  const calls: string[] = []
  const payload = base([row('a', 'Hire', hana, [result('k1', 'People hired', hana, { target: 2, actual: 0 })])])
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    calls.push(`${init?.method ?? 'GET'} ${url.pathname}`)
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [] })
    if (/\/comments/.test(url.pathname)) return Response.json({ comments: [] })
    if (/\/portfolio/.test(url.pathname)) return Response.json({ projects: [] })
    if (/check-ins$/.test(url.pathname) && init?.method === 'POST') return Response.json({ id: 'ci9', ok: true, value: 1, previous: 0, target: 2, text: '1', target_text: '2' })
    if (/\/objectives$/.test(url.pathname) && (!init?.method || init.method === 'GET')) return Response.json(payload)
    return Response.json({ id: 'x', ok: true })
  }) as typeof fetch
  renderWithWorkspace(<ObjectivesPage />, { path: '/objectives?period=2026-Q4&result=k1' })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Add a check-in/ }))
  await user.type(await screen.findByLabelText('New value'), '1')
  await user.click(screen.getByRole('button', { name: 'Add check-in' }))
  expect(await screen.findByText('People hired is now 1 of 2.')).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls).toContain('DELETE /ai/workspaces/workspace-1/check-ins/ci9'))
})

test('a new objective can serve a project and start from a preset', async () => {
  const preset = { name: 'hire', title: 'Hire', key_results: [{ name: 'People hired', unit: 'number', how: 'typed', target: 2, needs: null }] }
  const calls = show('/objectives?period=2026-Q4', base([row('a', 'Grow', hana, [result('k1', 'First')])], { presets: [preset] }))
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'New objective' }))
  await user.type(screen.getByRole('textbox', { name: /Objective name/ }), 'Hire for design')
  await user.click(screen.getByRole('button', { name: 'Serves a project' }))
  await user.click(await screen.findByText('Meridian'))
  await user.keyboard('{Escape}')
  await user.click(screen.getByRole('button', { name: 'Hire' }))
  expect(screen.getByText(/People hired\./)).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Add' }))
  await waitFor(() => expect(calls.some((call) => call.startsWith('POST /ai/workspaces/workspace-1/objectives {') && call.includes('"project_ids":["p1"]'))).toBe(true))
  await waitFor(() => expect(calls.some((call) => call.includes('/key-results {"preset":"hire"}'))).toBe(true))
})

test('a project with AI off says so where Suggest key results would be', async () => {
  show('/objectives?period=2026-Q4', base([row('a', 'Grow', hana, [result('k1', 'First')])], { projects: [{ id: 'p1', name: 'Meridian', ai_off: true }] }))
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'New objective' }))
  expect((screen.getByRole('button', { name: 'Suggest key results' }) as HTMLButtonElement).disabled).toBe(true)
  await user.click(screen.getByRole('button', { name: 'Serves a project' }))
  await user.click(await screen.findByText('Meridian'))
  expect(await screen.findByText('AI is off for this project.')).toBeTruthy()
})

test('closing a quarter says how many results end each way', async () => {
  const preview = { ends: '2026-12-31', reopen_days: 14, achieved: 1, missed: 1, open: 0, key_results: [{ id: 'k1', name: 'A', objective_id: 'a', objective: 'Grow', owner: 'Hana', actual: 6, target: 6, percent: 100, text: '6', outcome: 'achieved' }, { id: 'k2', name: 'B', objective_id: 'a', objective: 'Grow', owner: 'Hana', actual: 1, target: 6, percent: 17, text: '1', outcome: 'missed' }] }
  show('/objectives?period=2026-Q4', base([row('a', 'Grow', hana, [result('k1', 'A', hana, { actual: 6 }), result('k2', 'B')])], { ended: true, close_preview: preview }))
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Close quarter' }))
  expect(await screen.findByText('2 key results to close: 1 achieved, 1 missed.')).toBeTruthy()
})

test('only an admin is offered Close when the quarter has ended', async () => {
  show('/objectives?period=2026-Q4', base([row('a', 'Grow', hana, [result('k1', 'A')])], { ended: true, close_preview: null }))
  await screen.findByText('Grow')
  expect(screen.queryByRole('button', { name: 'Close quarter' })).toBeNull()
})

test('a closed quarter names the last day to reopen it', async () => {
  show('/objectives?period=2026-Q4', base([row('a', 'Grow', hana, [result('k1', 'A', hana, { state: 'achieved' })])], { ended: true, can_edit: false, can_reopen: true, closed: { by_name: 'Hana', at: '2027-01-04T10:00:00Z', achieved: 4, missed: 2, reopen_days: 14, reopen_until: '2027-01-18' } }))
  expect(await screen.findByText(/4 achieved, 2 missed/)).toBeTruthy()
  expect(screen.getByTitle(/You can reopen this quarter until/)).toBeTruthy()
})

test('a year key result lists the quarter key results it adds up', async () => {
  const sum = result('k1', 'Invoiced', hana, { how: 'sum', can_type: false, state: 'not_started', target: 170000, unit: 'money', parts: [{ id: 'q', period: '2027-Q1', target: 170000, target_text: '$170,000' }], text: { actual: '$0', target: '$170,000', start: '$0', expected: '$0' }, pace: 0 })
  show('/objectives?period=2027&result=k1', base([row('a', 'Grow', hana, [sum], { period: '2027' })], { period: '2027', scope: 'year', period_label: '2027' }))
  expect(await screen.findByText('Sum of quarters')).toBeTruthy()
  expect(screen.getAllByText('$170,000').length).toBeGreaterThan(1)
  expect(screen.getByText('Expected by today $0. Pace today 0%.')).toBeTruthy()
})

test('the at-risk line puts a space before "and N more"', async () => {
  const late = (id: string, name: string) => result(id, name, hana, { state: 'at_risk', reason: 'late' })
  show('/objectives?period=2026-Q4', base([row('a', 'Grow', hana, [late('k1', 'Tasks done in a milestone'), late('k2', 'B'), late('k3', 'C')])]), 200)
  const line = await screen.findByText((_, node) => node?.tagName === 'P' && /^At risk:/.test(node.textContent ?? ''))
  expect(line.textContent).toMatch(/Tasks done in a milestone and 2 more$/)
})

test('chosen objectives sit under the control row, not in it, two chips and the rest behind +N more', async () => {
  show('/objectives?period=2026-Q4&objectives=a,b,c', three())
  const chips = await screen.findByRole('group', { name: 'Objectives' })
  expect(chips.closest('.sticky')).toBeNull()
  expect(within(chips).getAllByRole('button', { name: /^Remove / })).toHaveLength(2)
  expect(within(chips).getByRole('button', { name: '+1 more' })).toBeTruthy()
})

test('a new objective stays when an older list answers after the create', async () => {
  const calls = show('/objectives?period=2026-Q4', base([row('a', 'Grow', hana, [result('k1', 'First')])]))
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'New objective' }))
  await user.type(screen.getByRole('textbox', { name: /Objective name/ }), 'Brand new')
  await user.click(screen.getByRole('button', { name: 'Add' }))
  const lists = () => calls.filter((call) => call === 'GET /ai/workspaces/workspace-1/objectives').length
  await waitFor(() => expect(calls.some((call) => call.startsWith('POST /ai/workspaces/workspace-1/objectives'))).toBe(true))
  await waitFor(() => expect(lists()).toBeGreaterThan(1)) // the refetch after the save has none of the new row
  expect(screen.getAllByText('Brand new').length).toBeGreaterThan(0)
})

test('the row menu waits while the role is unknown', async () => {
  show('/objectives?period=2026-Q4', base([row('a', 'Grow', hana, [result('k1', 'First')])], { can_edit: undefined }))
  const menu = (await screen.findByRole('button', { name: 'More for Grow' })) as HTMLButtonElement
  expect(menu.disabled).toBe(true)
})

test('the pace mark shows on a key result that has not started', async () => {
  show('/objectives?period=2026-Q4', base([row('a', 'Grow', hana, [result('k1', 'First', hana, { percent: 0, actual: 0, pace: 40 })])]))
  await screen.findByText('First')
  expect(document.querySelector('[data-progress] [style*="left: 40%"]')).not.toBeNull()
})

test('the header is concept A: one h1, the 7 tabs, one 44 px control row', async () => {
  show('/objectives?period=2026-Q4', base([]))
  await expectHeader('Objectives')
})
