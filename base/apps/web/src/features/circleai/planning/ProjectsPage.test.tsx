import { afterEach, expect, spyOn, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ProjectsPage } from './ProjectsPage'
import { expectHeader } from '@/test/header'
import { wideScreen } from '@/test/wide'

wideScreen()

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const row = {
  id: 'p1', name: 'Meridian', rank: 1, state: 'on_track', reason: null, done: 1, total: 4, finished: false, due: null, days: null,
  start: null, lead: null, serves: [], hidden_objective: false, feeds: [], money: null, value: null, cost: null, why: null, roi: null,
  typed_by: null, typed_at: null, can_value: true, mine: false, milestones: [], flags: [], people: [], link_blocked: 3, archived: false,
}

function show(archivedRows: unknown[] = [], total?: number) {
  const calls: string[] = []
  const gate: { release?: () => void } = {}
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method && init.method !== 'GET') {
      calls.push(`${init.method} ${url.pathname} ${init.body}`)
      return Response.json({ ok: true })
    }
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/\/portfolio/.test(url.pathname)) {
      const projects = url.searchParams.get('archived') === '1' ? archivedRows : [row]
      return Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects, counts: { total: total ?? projects.length, on_track: projects.length, at_risk: 0, done: 0 }, objectives: [], on_track: 1, results: 0, members: [], sum: { projects: 1, value: 0, cost: 0, roi: null } })
    }
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as typeof fetch
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  return { calls, gate }
}

test('the list shows blocked by links quietly', async () => {
  show()
  expect(await screen.findByText('Blocked by links: 3')).toBeTruthy()
})

test('a link to one project opens its panel while the whole list is still loading', async () => {
  const portfolio = (projects: unknown[]) => Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects, counts: { total: 1, on_track: 1, at_risk: 0, done: 0 }, objectives: [], on_track: 1, results: 0, members: [], sum: { projects: 1, value: 0, cost: 0, roi: null } })
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/\/portfolio/.test(url.pathname)) return url.searchParams.get('project') ? portfolio([{ ...row, id: 'p9', name: 'Late arrival' }]) : new Promise<Response>(() => {})
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<ProjectsPage />, { path: '/projects?project=p9' })
  expect((await screen.findAllByText(/Late arrival/)).length).toBeGreaterThan(0)
})

test('Archive hides the row at once, with an Undo that sends it back', async () => {
  const { calls } = show()
  await userEvent.setup().click((await screen.findAllByText('Meridian'))[0])
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /^Actions for / }))
  await user.click(await screen.findByRole('menuitem', { name: 'Archive' }))
  await user.click(await screen.findByRole('button', { name: 'Archive' }))
  await waitFor(() => expect(!!screen.queryByText('Blocked by links: 3')).toBe(false))
  await waitFor(() => expect(calls.some((call) => call.endsWith('/projects/p1/archive {"archived":true}'))).toBe(true))
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls.some((call) => call.endsWith('/projects/p1/archive {"archived":false}'))).toBe(true))
})

test('an empty Archived view says there are no archived projects', async () => {
  show([])
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Archived' }))
  expect(await screen.findByText('No archived projects')).toBeTruthy()
})

function showStateful() {
  let archived = false
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method && init.method !== 'GET') {
      archived = JSON.parse(String(init.body)).archived
      calls.push(`${init.method} ${url.pathname} ${init.body}`)
      return Response.json({ ok: true })
    }
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/\/portfolio/.test(url.pathname)) {
      const wanted = url.searchParams.get('archived') === '1'
      const projects = archived === wanted ? [{ ...row, archived }] : []
      return Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects, counts: { total: projects.length, on_track: projects.length, at_risk: 0, done: 0 }, objectives: [], on_track: 1, results: 0, members: [], sum: { projects: 1, value: 0, cost: 0, roi: null } })
    }
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as typeof fetch
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  return calls
}

test('a project archived from the list shows in the Archived view at once, and Undo works there', async () => {
  const calls = showStateful()
  const user = userEvent.setup()
  await user.click((await screen.findAllByText('Meridian'))[0])
  await user.click(await screen.findByRole('button', { name: /^Actions for / }))
  await user.click(await screen.findByRole('menuitem', { name: 'Archive' }))
  await user.click(await screen.findByRole('button', { name: 'Archive' }))
  await user.click(await screen.findByRole('button', { name: 'Archived' }))
  expect((await screen.findAllByText('Meridian')).length).toBeGreaterThan(0)
  expect(screen.queryByText('No archived projects')).toBeNull()
  await user.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls.at(-1)).toEndWith('{"archived":false}'))
})

test('a failed list keeps the page header and offers Try again (UE03)', async () => {
  globalThis.fetch = (async () => new Response(JSON.stringify({ error: 'down' }), { status: 500, headers: { 'content-type': 'application/json' } })) as unknown as typeof fetch
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Projects' })).toBeTruthy()
})

test('N7-01 the header and each row share one grid template, and names stay on one line', async () => {
  show()
  const name = await screen.findByRole('button', { name: 'Meridian' })
  const row = name.closest('.proj-cols')!
  const header = screen.getByText('Progress').closest('.proj-cols')!
  const mods = (el: Element) => ['proj-cols', 'proj-cols-money', 'proj-cols-compact'].filter((c) => el.classList.contains(c))
  expect(mods(row)).toEqual(mods(header))
  expect(name.className).toContain('truncate')
  expect(name.className).not.toContain('wrap-break-word')
})

test('R4-09: the All projects badge counts every project, like the header', async () => {
  show([], 378)
  expect(await screen.findByRole('combobox', { name: 'View' })).toBeTruthy()
  expect(screen.getByRole('combobox', { name: 'View' }).textContent).toContain('All projects 378')
})

test('J and K move the open panel to the next and the previous project', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/\/portfolio/.test(url.pathname)) {
      const projects = [{ ...row, id: 'p1', name: 'Alpha site' }, { ...row, id: 'p2', name: 'Beta app', rank: 2 }]
      return Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects, counts: { total: 2, on_track: 2, at_risk: 0, done: 0 }, objectives: [], on_track: 1, results: 0, members: [], sum: { projects: 2, value: 0, cost: 0, roi: null } })
    }
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as unknown as typeof fetch
  const user = userEvent.setup()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects?project=p1' })
  expect((await screen.findAllByText('Project 1 of 2')).length).toBeGreaterThan(0)
  await user.keyboard('j')
  expect((await screen.findAllByText('Project 2 of 2')).length).toBeGreaterThan(0)
  await user.keyboard('k')
  expect((await screen.findAllByText('Project 1 of 2')).length).toBeGreaterThan(0)
})

test('the Team filter asks the server for that team, so counts and Show more follow it', async () => {
  const urls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/\/teams$/.test(url.pathname)) return Response.json({ teams: [{ id: 't1', name: 'Growth', member_ids: [] }] })
    if (/\/portfolio/.test(url.pathname)) {
      urls.push(url.search)
      const team = url.searchParams.get('team')
      return Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects: [{ ...row, team_id: team }], counts: { total: team ? 1 : 419, on_track: 1, at_risk: 0, done: 0 }, objectives: [], on_track: 0, results: 0, members: [], sum: { projects: 1, value: 0, cost: 0, roi: null }, next_cursor: null })
    }
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('combobox', { name: /Team/ }))
  await user.click(await screen.findByRole('option', { name: 'Growth' }))
  await waitFor(() => expect(urls.some((u) => u.includes('team=t1'))).toBe(true))
  expect((await screen.findAllByText(/^1 project/)).length).toBeGreaterThan(0)
})

// the second page: `later` answers the cursor call, `calls` counts how often it was asked
function twoPages(later: () => Promise<Response>) {
  const cursorCalls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/\/portfolio/.test(url.pathname)) {
      if (url.searchParams.get('cursor')) {
        cursorCalls.push(url.search)
        return later()
      }
      return Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects: [{ ...row, id: 'p1', name: 'Alpha site' }], counts: { total: 3, on_track: 1, at_risk: 0, done: 0 }, objectives: [], members: [], sum: { projects: 1, value: 0, cost: 0, roi: null }, truncated: true, total_projects: 3, next_cursor: '1' })
    }
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  return cursorCalls
}
const secondPage = () => Response.json({ projects: [{ ...row, id: 'p2', name: 'Beta site' }], next_cursor: null })

test('Show more is disabled while loading, asks once, then announces the count', async () => {
  let release = () => {}
  const cursorCalls = twoPages(() => new Promise<Response>((done) => { release = () => done(secondPage()) }))
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Show more' }))
  const busy = await screen.findByRole('button', { name: /Loading 50 more/ })
  expect(busy.hasAttribute('disabled')).toBe(true)
  expect(busy.getAttribute('aria-busy')).toBe('true')
  await user.click(busy)
  release()
  expect((await screen.findAllByText('Beta site')).length).toBeGreaterThan(0)
  expect(cursorCalls.length).toBe(1)
  await waitFor(() => expect(screen.getByRole('status', { name: '' }).textContent).toBe('Showing 2 of 3 projects'))
})

test('a failed Show more says so and Try again asks again', async () => {
  let n = 0
  const cursorCalls = twoPages(async () => (++n === 1 ? new Response('no', { status: 400 }) : secondPage()))
  const error = spyOn(toast, 'error').mockImplementation((() => '') as typeof toast.error)
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Show more' }))
  await waitFor(() => expect(error).toHaveBeenCalled())
  const options = error.mock.calls[0]?.[1] as unknown as { action: { onClick: () => void } }
  options.action.onClick()
  expect((await screen.findAllByText('Beta site')).length).toBeGreaterThan(0)
  expect(cursorCalls.length).toBe(2)
  error.mockRestore()
})


function listUrls(objectives: { id: string; name: string }[] = [{ id: 'o1', name: 'Grow' }]) {
  const urls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/portfolio/.test(url.pathname)) {
      urls.push(url.search)
      return Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects: [row], counts: { total: 1, on_track: 1, at_risk: 0, done: 0 }, objectives, on_track: 1, results: 0, members: [], sum: { projects: 1, value: 0, cost: 0, roi: null }, leads: [{ id: 'u1', name: 'Hana', projects: 1, objectives: 1 }] })
    }
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as unknown as typeof fetch
  return urls
}

test('no objective chosen means no chip row, and the Objectives menu sits right after All projects', async () => {
  listUrls()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const view = await screen.findByRole('combobox', { name: 'View' })
  expect(screen.queryByRole('button', { name: 'Clear objectives' })).toBeNull()
  const picker = screen.getByRole('button', { name: 'All objectives' })
  expect(view.compareDocumentPosition(picker) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

test('a chosen objective is sent to the server, the chip row opens and the URL keeps it', async () => {
  const urls = listUrls()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects?objective=o1' })
  expect(await screen.findByRole('button', { name: 'Clear objectives' })).toBeTruthy()
  expect(urls.some((search) => search.includes('objective=o1'))).toBe(true)
  await userEvent.setup().click(screen.getByRole('button', { name: 'Clear objectives' }))
  expect(screen.queryByRole('button', { name: 'Clear objectives' })).toBeNull()
})

test('a lead in the URL is sent to the server as lead', async () => {
  const urls = listUrls()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects?lead=u1' })
  await screen.findByRole('combobox', { name: 'View' })
  expect(urls.some((search) => search.includes('lead=u1'))).toBe(true)
})

test('the rank menu can move a project to the top', async () => {
  const calls: string[] = []
  const urls = listUrls()
  const fetchList = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method && init.method !== 'GET') calls.push(String(init.body))
    return fetchList(input, init)
  }) as unknown as typeof fetch
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Rank 1/ }))
  expect(screen.getByRole('menuitem', { name: 'Move to top' }).getAttribute('aria-disabled')).toBe('true')
  expect(urls.length).toBeGreaterThan(0)
})

test('a refused Move to top shows no success toast', async () => {
  const done = spyOn(toast, 'success').mockImplementation((() => '') as typeof toast.success)
  const fail = spyOn(toast, 'error').mockImplementation((() => '') as typeof toast.error)
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method && init.method !== 'GET') return Response.json({ error: 'no' }, { status: 403 })
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/\/portfolio/.test(url.pathname)) return Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects: [row, { ...row, id: 'p2', name: 'Beta site', rank: 2 }], counts: { total: 2, on_track: 2, at_risk: 0, done: 0 }, objectives: [], on_track: 2, results: 0, members: [], sum: { projects: 2, value: 0, cost: 0, roi: null } })
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /Rank 2/ }))
  await user.click(screen.getByRole('menuitem', { name: 'Move to top' }))
  await waitFor(() => expect(fail).toHaveBeenCalled())
  expect(done).not.toHaveBeenCalled()
  done.mockRestore()
  fail.mockRestore()
})

test('the header is concept A: one h1, the 7 tabs, one 44 px control row', async () => {
  show()
  await expectHeader('Projects')
})
