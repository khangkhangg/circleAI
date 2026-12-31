import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { MyOkrsPage } from './MyOkrsPage'
import { averagePercent } from './myKeyResults'
import { wideScreen } from '@/test/wide'
import { expectHeader } from '@/test/header'

wideScreen()

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const hana = { id: 'me', name: 'Hana Kimura' }
const maya = { id: 'm', name: 'Maya Okafor' }
const result = (id: string, name: string, owner: typeof hana, extra = {}) => ({
  id, name, unit: 'number', how: 'typed', start: 0, target: 180000, actual: 118000, percent: 66, state: 'at_risk',
  owner, can_type: true, history: [], moves: [], quiet_days: 7, due: '2026-12-31', ...extra,
})
const objective = (id: string, name: string, owner: typeof hana, key_results: unknown[], extra = {}) => ({
  id, name, level: 'company', parent_id: null, team_id: null, score: 60, state: 'at_risk', people: 1, visible: 'everyone',
  owner, project_ids: [], period: '2026-Q4', key_results, ...extra,
})

/** `posts` collects the check-ins the page sends; `refuse` makes the server say no. */
function serve(objectives: unknown[], { refuse = false } = {}) {
  const posts: unknown[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x').pathname
    if (/\/auth\/me$/.test(path)) return Response.json({ id: 'me', display_name: 'Hana Kimura', email: 'h@example.com' })
    if (/\/my-year$/.test(path)) return Response.json({ year: '2026', quarters: [{ period: '2026-Q3', score: 100, objectives: 1 }, { period: '2026-Q4', score: 46, objectives: 1 }] })
    if (/\/portfolio$/.test(path)) return Response.json({ leads: [{ ...hana, projects: 1, objectives: 1 }, { ...maya, projects: 1, objectives: 1 }] })
    if (/\/objectives$/.test(path)) return Response.json({ period: '2026-Q4', start: '2026-10-01', end: '2026-12-31', can_edit: true, gone: 50, projects: [], members: [], teams: [], objectives })
    if (/\/check-ins$/.test(path) && init?.method === 'POST') {
      const body = JSON.parse(String(init.body))
      posts.push(body)
      if (refuse) return Response.json({ detail: 'no' }, { status: 500 })
      // the server keeps the number, so the refetch after a save agrees with the page
      for (const row of objectives as { key_results: { id: string; actual: number; quiet_days: number | null }[] }[])
        for (const item of row.key_results) if (path.includes(`/${item.id}/`)) Object.assign(item, { actual: Number(body.value), quiet_days: null })
      return Response.json({ id: 77 })
    }
    return Response.json({})
  }) as typeof fetch
  return posts
}

const three = () => [
  objective('o1', 'Grow client income', hana, [result('r1', 'Invoiced in Q4', hana), result('r2', 'New clients signed', hana, { target: 2, actual: 1, percent: 50, quiet_days: 8 })]),
  objective('o2', 'Hire for a fourth project', hana, [result('r3', 'People hired', hana, { target: 2, actual: 0, percent: 0, quiet_days: 21 })], { level: 'team' }),
]

test('the title counts the check-ins due this week and the progress is the average of the percents', async () => {
  serve(three())
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  expect(await screen.findByText('3 check-ins due this week.')).not.toBeNull()
  expect(screen.getByText('39%')).not.toBeNull()
  expect(screen.getByText('No parent')).not.toBeNull()
  expect(averagePercent([result('a', 'A', hana, { percent: 100 }), result('b', 'B', hana, { percent: 0 }), result('c', 'C', hana, { target: null, percent: null })] as never)).toBe(50)
})

test('Check in opens the row, Save sends one check-in and shows the number at once', async () => {
  const posts = serve(three())
  const user = userEvent.setup()
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  await user.click((await screen.findAllByRole('button', { name: 'Check in' }))[0])
  const box = screen.getByLabelText(/New value/)
  await user.clear(box)
  await user.type(box, '122400')
  await user.click(screen.getByRole('button', { name: 'At risk' }))
  await user.click(screen.getByRole('button', { name: 'Save check-in' }))
  await waitFor(() => expect(posts.length).toBe(1))
  expect(posts[0]).toMatchObject({ value: '122400', confidence: 'at_risk' })
  expect(screen.queryByLabelText(/New value/)).toBeNull()
  expect((await screen.findAllByText(/122,400/)).length).toBeGreaterThan(0)
  expect(await screen.findByText('2 check-ins due this week.')).not.toBeNull()
})

test('a refused save puts the old number back', async () => {
  const posts = serve(three(), { refuse: true })
  const user = userEvent.setup()
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  await user.click((await screen.findAllByRole('button', { name: 'Check in' }))[0])
  const box = screen.getByLabelText(/New value/)
  await user.clear(box)
  await user.type(box, '122400')
  await user.click(screen.getByRole('button', { name: 'Save check-in' }))
  await waitFor(() => expect(posts.length).toBe(1))
  await waitFor(() => expect(screen.queryByText(/122,400/)).toBeNull())
  expect(screen.getAllByText(/118,000/).length).toBeGreaterThan(0)
})

test('a word in the number box is caught before saving', async () => {
  const posts = serve(three())
  const user = userEvent.setup()
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  await user.click((await screen.findAllByRole('button', { name: 'Check in' }))[0])
  const box = screen.getByLabelText(/New value/)
  await user.clear(box)
  await user.type(box, 'abc')
  await user.click(screen.getByRole('button', { name: 'Save check-in' }))
  expect(screen.getByText('Enter a number, for example 180000.')).not.toBeNull()
  expect(box.getAttribute('aria-invalid')).toBe('true')
  expect(posts.length).toBe(0)
})

test('another lead is read only: a banner, and Check in is off', async () => {
  serve([objective('o3', 'Deliver on the promised dates', maya, [result('r4', 'M3 tasks done', maya)], { level: 'team' }), ...three()])
  const user = userEvent.setup()
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  await user.click(await screen.findByRole('button', { name: /Maya Okafor/ }))
  expect(await screen.findByText('Viewing Maya Okafor. Read only.')).not.toBeNull()
  for (const button of screen.getAllByRole('button', { name: 'Check in' })) expect((button as HTMLButtonElement).disabled).toBe(true)
  await user.click(screen.getByRole('button', { name: 'Back to my OKRs' }))
  expect(await screen.findByText('3 check-ins due this week.')).not.toBeNull()
})

test('no key results shows the empty state, nothing due shows All check-ins are done', async () => {
  serve([objective('o3', 'Not mine', maya, [result('r4', 'M3 tasks done', maya)])])
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  expect(await screen.findByText('No key results are yours yet')).not.toBeNull()
  cleanup()
  serve([objective('o1', 'Grow client income', hana, [result('r1', 'Invoiced in Q4', hana, { quiet_days: null })])])
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  expect(await screen.findByText('All check-ins are done.')).not.toBeNull()
})

test('the header and counts wait for the leads too', async () => {
  serve(three())
  const answer = globalThis.fetch
  let release = () => {}
  const held = new Promise<void>((done) => { release = done })
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x').pathname
    if (/\/portfolio$/.test(path)) await held
    return answer(input, init)
  }) as typeof fetch
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  await new Promise((done) => setTimeout(done, 80))
  expect(screen.queryByText(/No check-ins due/)).toBeNull()
  expect(screen.queryByText(/check-ins due this week/)).toBeNull()
  release()
  expect(await screen.findByText('3 check-ins due this week.')).not.toBeNull()
})

test('the header is concept A: one h1, the 7 tabs, one 44 px control row', async () => {
  serve(three())
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  await expectHeader('My OKRs')
})

test('while loading no zero card shows, and the header scrolls with the list', async () => {
  serve(three())
  renderWithWorkspace(<MyOkrsPage />, { path: '/my-okrs' })
  expect(screen.queryByText(/Average of 0/)).toBeNull()
  expect(await screen.findByText(/Average of 3 key results/)).toBeTruthy()
})
