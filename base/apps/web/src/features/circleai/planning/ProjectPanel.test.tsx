import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ProjectPanelPending } from './ProjectPanel'
import { ProjectsPage } from './ProjectsPage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const row = {
  id: 'p1', name: 'Meridian', rank: 1, state: 'on_track', reason: null, done: 1, total: 4, finished: false, due: '2026-12-01', days: null,
  start: null, lead: { id: 'u1', name: 'Dana Lee' }, serves: [], hidden_objective: false, feeds: [], money: false, value: null, cost: null,
  why: null, roi: null, typed_by: null, typed_at: null, can_value: false, mine: false,
  milestones: [{ id: 'm1', name: 'Beta', done: 1, total: 4, state: 'in_progress', due: '2026-11-01', proposed: null }],
  flags: [], people: [], link_blocked: 0, archived: false,
}

function Where() {
  return <output data-testid="where">{useLocation().search}</output>
}

function show(canRank: boolean, search = '?project=p1', over: object = {}, objectives: object[] = [], total = 1) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/portfolio/.test(url.pathname)) {
      return Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: canRank, projects: [{ ...row, ...over }], counts: { total: 1, on_track: 1, at_risk: 0, done: 0 }, objectives, on_track: 0, results: 0, members: [], sum: { projects: 1, value: 0, cost: 0, roi: null }, truncated: false, total_projects: total })
    }
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects" element={<><ProjectsPage /><Where /></>} /></Routes>, { path: `/projects${search}` })
}

test('the address opens the project panel with lead, dates, milestones and the settings link', async () => {
  show(true)
  fireEvent.click(await screen.findByRole('button', { name: /Actions for Meridian/ }))
  expect(await screen.findByRole('menuitem', { name: 'Project settings' })).toBeTruthy()
  expect(screen.getByText('Milestones')).toBeTruthy()
  expect(screen.getByText('Dates')).toBeTruthy()
})

test('a member reads the panel: no settings link and the lead is not a picker', async () => {
  show(false)
  expect(await screen.findByText('Milestones')).toBeTruthy()
  fireEvent.click(await screen.findByRole('button', { name: /Actions for Meridian/ }))
  expect(await screen.findByRole('menuitem', { name: 'Open project' })).toBeTruthy()
  expect(screen.queryByRole('menuitem', { name: 'Project settings' })).toBeNull()
  expect(screen.queryByRole('button', { name: 'Dana Lee' })).toBeNull()
})

test('picking a row writes it to the address and closing removes it', async () => {
  show(false, '')
  fireEvent.click((await screen.findAllByText('Meridian'))[0])
  await waitFor(() => expect(screen.getByTestId('where').textContent).toContain('project=p1'))
  fireEvent.click(screen.getAllByRole('button', { name: 'Close panel' }).at(-1)!)
  await waitFor(() => expect(screen.getByTestId('where').textContent).not.toContain('project='))
})

test('the panel shows the rank among all projects', async () => {
  show(true, '?project=p1', { rank: 2, can_value: true }, [], 374)
  expect(await screen.findByText(/2 of 374/)).toBeTruthy()
  cleanup()
})

test('a project with no tasks says so instead of On track', async () => {
  show(true, '?project=p1', { total: 0, done: 0, milestones: [] })
  expect(await screen.findByText('No tasks yet')).toBeTruthy()
  expect(within(screen.getByRole('region', { name: 'Project' })).queryByText('On track')).toBeNull()
})

test('the title keeps its height when the panel is taller than the window', async () => {
  show(true)
  expect((await screen.findByRole('textbox', { name: 'Name' })).className).toContain('shrink-0')
})

test('the header menu holds the project actions, and Delete only for the owner', async () => {
  show(true, '?project=p1', { can_value: true })
  fireEvent.click(await screen.findByRole('button', { name: /Actions for Meridian/ }))
  for (const name of ['Open project', 'Copy link', 'Archive', 'Delete']) expect(await screen.findByRole('menuitem', { name })).toBeTruthy()
  cleanup()
  show(false, '?project=p1', { can_value: true })
  fireEvent.click(await screen.findByRole('button', { name: /Actions for Meridian/ }))
  expect(await screen.findByRole('menuitem', { name: 'Copy link' })).toBeTruthy()
  expect(screen.queryByRole('menuitem', { name: 'Delete' })).toBeNull()
})

test('the lead picker can clear the lead', async () => {
  show(true)
  fireEvent.click(await screen.findByRole('button', { name: 'Lead' }))
  expect(await screen.findByRole('option', { name: 'No lead' })).toBeTruthy()
})

test('the header names the project and its place in the list', async () => {
  show(true)
  expect(await screen.findByText('Project 1 of 1')).toBeTruthy()
})

test('a done project says so and stays editable', async () => {
  show(true, '?project=p1', { finished: true, state: 'done', can_value: true })
  expect(await screen.findByText('This project is done.')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Lead' })).toBeTruthy()
})

test('an address for a project that is gone says so', async () => {
  show(true, '?project=nope')
  expect(await screen.findByText('This project does not exist or you cannot see it')).toBeTruthy()
})

test('the comment box shows its key hint before anything is typed', async () => {
  show(true)
  const hint = await screen.findByText('Ctrl+Enter to add')
  expect(hint.closest('form')).toBeTruthy()
})

test('N7-16 the title is 24 px and the header has previous and next arrows', async () => {
  show(false, '?project=p1', { people: [{ id: 'u1', name: 'Dana Lee' }, { id: 'u2', name: 'Rin Aoki' }] })
  expect((await screen.findByRole('heading', { name: 'Meridian' })).className).toContain('text-panel')
  expect(screen.getByRole('button', { name: 'Previous project' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Next project' })).toBeTruthy()
  expect(screen.queryByText('Access')).toBeNull() // shown for private projects only
})

test('N7-16 the admin title is 24 px and Add an objective is an inline row, not a boxed input', async () => {
  show(true, '?project=p1', { can_value: true })
  expect((await screen.findByRole('textbox', { name: 'Name' })).className).toContain('text-panel')
  const add = await screen.findByRole('combobox', { name: 'Add objective' })
  expect(add.textContent).toContain('Add an objective')
  expect(add.parentElement!.className).not.toContain('border')
})

test('a picked objective shows as a chip before the server answers', async () => {
  show(true, '?project=p1', { can_value: true }, [{ id: 'o1', name: 'Ship it', results: 2, period: '2026-Q4', key_results: [] }])
  const real = globalThis.fetch
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
    (init?.method ?? (input instanceof Request ? input.method : 'GET')) === 'PATCH' ? new Promise(() => {}) : real(input, init)) as typeof fetch
  fireEvent.click(await screen.findByRole('combobox', { name: /Add (an )?objective/ }))
  fireEvent.click(await screen.findByRole('option', { name: /Ship it/ }))
  expect(await screen.findByRole('button', { name: /Remove Ship it/ })).toBeTruthy()
})

test('the objectives a project serves share one Open objectives link under a Key results heading', async () => {
  const goal = (id: string) => ({ id, name: `Goal ${id}`, results: 1, on_track: 0, period: '2026-Q4', key_results: [] })
  show(true, '?project=p1', { can_value: true, serves: [{ id: 'o1', name: 'Goal o1', period: '2026-Q4', key_results: [] }, { id: 'o2', name: 'Goal o2', period: '2026-Q4', key_results: [] }] }, [goal('o1'), goal('o2')])
  expect(await screen.findAllByRole('link', { name: 'Open objectives' })).toHaveLength(1)
  expect(screen.queryAllByRole('link', { name: 'Open objective' })).toHaveLength(0)
  expect(screen.getByRole('heading', { name: 'Key results' })).toBeTruthy()
})


test('the People block is there before anyone is named, so nothing shifts', async () => {
  show(true, '?project=p1')
  expect(await screen.findByText('No one yet')).toBeTruthy()
})

test('Open roadmap shows the focus ring and is 44 px high on touch', async () => {
  show(true, '?project=p1')
  const link = await screen.findByRole('link', { name: 'Open roadmap' })
  expect(link.className).toContain('focus-visible:shadow-focus')
  expect(link.className).toContain('touch:min-h-11')
})

test('the milestone line wraps, so Open roadmap never cuts it', async () => {
  show(true)
  const line = await screen.findByText(/^1 milestone, next Beta/)
  expect(line.className).not.toContain('truncate')
  expect(line.parentElement?.className).toContain('flex-wrap')
})

test('one milestone reads in the singular', async () => {
  show(true, '?project=p1')
  expect(await screen.findByText(/^1 milestone, next Beta/)).toBeTruthy()
})

test('Details has a chevron and closes on a click', async () => {
  show(true, '?project=p1', { can_value: true })
  const button = await screen.findByRole('button', { name: 'Details' })
  expect(button.getAttribute('aria-expanded')).toBe('true')
  expect(button.querySelector('svg')).not.toBeNull()
  fireEvent.click(button)
  expect(button.getAttribute('aria-expanded')).toBe('false')
})

test('a deep link shows the panel frame at once while the list loads', () => {
  renderWithWorkspace(<ProjectPanelPending onClose={() => {}} />)
  expect(screen.getByRole('region', { name: 'Project' })).toBeTruthy()
})
test('key results show at once for a picked objective while the whole portfolio is still loading', async () => {
  let served = false
  let whole = 0
  const results = [{ id: 'k1', name: 'Reach 10 users', unit: 'number', how: 'typed', project_id: null, milestone_id: null, state: 'on_track', percent: 50, actual: 5, expected: 5, target: 10, due: null, direction: 'up', reason: null, source: null, owner: null, can_type: false, tag: null, history: [], moves: [], confidence: null, gap: false, quiet_days: null }]
  const goal = { id: 'o1', name: 'Ship it', results: 1, on_track: 0, period: '2026-Q4', key_results: results }
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method === 'PATCH') { served = true; return Response.json({ ok: true }) }
    if (/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/portfolio/.test(url.pathname)) {
      const alone = url.searchParams.get('project')
      if (!alone && whole++ > 0) return new Promise(() => {}) // the 364 project refetch that took 32 s
      const one = { ...row, can_value: true, serves: served ? [goal] : [] }
      return Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects: [one], counts: { total: 1, on_track: 1, at_risk: 0, done: 0 }, objectives: [goal], members: [], sum: { projects: 1, value: 0, cost: 0, roi: null }, truncated: false, total_projects: 1 })
    }
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects" element={<><ProjectsPage /><Where /></>} /></Routes>, { path: '/projects?project=p1' })
  fireEvent.click(await screen.findByRole('combobox', { name: /Add (an )?objective/ }))
  fireEvent.click(await screen.findByRole('option', { name: /Ship it/ }))
  expect(await screen.findByRole('heading', { name: 'Key results' }, { timeout: 3000 })).toBeTruthy()
})
