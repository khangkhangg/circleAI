import { afterEach, expect, spyOn, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor, within } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { toast } from 'sonner'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ProjectsPage } from './ProjectsPage'
import { wideScreen } from '@/test/wide'

wideScreen()

const original = globalThis.fetch
const originalMedia = window.matchMedia
const originalObserver = globalThis.ResizeObserver
afterEach(() => {
  cleanup()
  globalThis.fetch = original
  window.matchMedia = originalMedia
  globalThis.ResizeObserver = originalObserver
})

const row = {
  id: 'p1', name: 'Meridian', rank: 1, state: 'on_track', reason: '', done: 1, total: 4, finished: false,
  due: null, days: null, start: null, lead: null, serves: [], hidden_objective: false, feeds: [], money: null,
  value: null, cost: null, why: null, roi: null, typed_by: null, typed_at: null, can_value: true, mine: false,
  milestones: [], flags: [], people: [], link_blocked: 0, archived: false,
}
const objectives = ['Grow', 'Income', 'Retention'].map((name, i) => ({
  id: `o${i + 1}`, name, project_ids: ['p1'], projects: 10 + i, on_track: 1, results: 1, key_results: [],
}))
const leads = [
  { id: 'u1', name: 'Hana', projects: 3, objectives: 1 },
  { id: 'me1', name: 'Mina', projects: 2, objectives: 0 },
  { id: 'u3', name: 'Omar', projects: 1, objectives: 2 },
]
const me = {
  id: 'me1', email: 'mina@example.com', display_name: 'Mina', installation_admin: false, root: false,
  has_password: true, avatar_url: null,
}

/** Stubs the service. `calls` is every request as "METHOD path body", `urls` is each list request's query. */
function serve({ rankFails = false, empty = '', holdLead = false, holdMove = false, pages = false, twins = '' } = {}) {
  let release = () => {}
  const gate = new Promise<void>((resolve) => { release = resolve })
  let moved = false
  const calls: string[] = []
  const urls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method && init.method !== 'GET') calls.push(`${init.method} ${url.pathname} ${init.body}`)
    if (url.pathname.endsWith('/auth/me')) return Response.json(me)
    if (/\/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/rank-move/.test(url.pathname)) {
      if (holdMove) await gate
      moved = true
      return rankFails ? new Response(JSON.stringify({ error: 'down' }), { status: 500, headers: { 'content-type': 'application/json' } }) : Response.json({ ok: true })
    }
    if (/\/portfolio/.test(url.pathname)) {
      urls.push(url.search)
      const led = url.searchParams.get('lead')
      if (holdLead && led) await gate
      const cursor = url.searchParams.get('cursor')
      const beta = { ...row, id: 'p2', name: 'Beta app', rank: 2 }
      const gamma = { ...row, id: 'p3', name: 'Gamma app', rank: 3 }
      const delta = { ...row, id: 'p4', name: 'Delta app', rank: 4 }
      let projects = led ? [row] : [row, beta]
      if (pages) projects = cursor ? [gamma, delta] : moved ? [{ ...delta, rank: 1 }, { ...row, rank: 2 }] : [row, beta]
      else if (moved) projects = [{ ...beta, rank: 1 }, { ...row, rank: 2 }]
      if (empty === 'all' || (empty && (led || url.searchParams.get('objective')))) projects = []
      return Response.json({
        period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects,
        counts: { total: projects.length, on_track: projects.length, at_risk: 0, done: 0 },
        objectives: twins ? [...objectives, { ...objectives[0], id: twins, level: 'team', period: '2026-Q3' }] : objectives, no_objective: 7, on_track: 1, results: 0, members: [], sum: { projects: 1, value: 0, cost: 0, roi: null },
        leads, total_projects: 40, truncated: false, next_cursor: pages && !cursor ? 'c2' : null,
      })
    }
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as typeof fetch
  return { calls, urls, release }
}

const rankButton = async (rank: number) => screen.findByRole('button', { name: new RegExp(`^Rank ${rank}`) })

test('Move to top sits above Move up and is off on rank 1', async () => {
  serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  await userEvent.setup().click(await rankButton(1))
  const items = screen.getAllByRole('menuitem')
  expect(items.map((item) => item.textContent)).toEqual(['Move to top', 'Move up', 'Move down'])
  expect(items[0]?.getAttribute('aria-disabled')).toBe('true')
  expect(items[1]?.getAttribute('aria-disabled')).toBe('true')
  expect(items[2]?.getAttribute('aria-disabled')).toBeNull()
})

test('Move to top posts direction top for that project', async () => {
  const { calls } = serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  await user.click(await rankButton(2))
  await user.click(screen.getByRole('menuitem', { name: 'Move to top' }))
  await waitFor(() => expect(calls.some((call) => call.endsWith('/projects/p2/rank-move {"direction":"top"}'))).toBe(true))
})

test('a failed Move to top shows an error toast', async () => {
  serve({ rankFails: true })
  const error = spyOn(toast, 'error').mockImplementation((() => '') as typeof toast.error)
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  await user.click(await rankButton(2))
  await user.click(screen.getByRole('menuitem', { name: 'Move to top' }))
  await waitFor(() => expect(error).toHaveBeenCalled())
  error.mockRestore()
})

test('the Objectives picker takes several, counts them, filters by search and closes on Escape', async () => {
  serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'All objectives' }))
  expect(screen.getAllByRole('option')).toHaveLength(4)
  await user.click(screen.getByRole('option', { name: /Grow/ }))
  await user.click(screen.getByRole('option', { name: /Income/ }))
  const button = await screen.findByRole('button', { name: /^Objectives/ })
  await waitFor(() => expect(within(button).getByText('2')).toBeTruthy())
  await user.type(screen.getByPlaceholderText('Find an objective'), 'Incom')
  expect(screen.getAllByRole('option')).toHaveLength(1)
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('option')).toBeNull()
})

test('clicking a lead avatar filters the list, the count line names the lead and clearing undoes it', async () => {
  const { urls } = serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: /^Hana:/ }))
  await waitFor(() => expect(urls.some((search) => search.includes('lead=u1'))).toBe(true))
  expect(await screen.findByText('Showing 1 of 40 projects for Hana')).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Clear leads' }))
  // the no-lead list is already cached from the first load, so no new request is expected
  expect(await screen.findByText('Showing 2 of 40 projects')).toBeTruthy()
  expect(urls.filter((search) => !search.includes('lead='))).toHaveLength(1)
  expect(screen.queryByText(/projects for Hana/)).toBeNull()
})

test('the viewer avatar comes first in the stack', async () => {
  serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  await screen.findByRole('button', { name: /^Hana:/ })
  await waitFor(() => {
    const names = screen.getAllByRole('button').filter((button) => button.hasAttribute('aria-pressed')).map((button) => button.getAttribute('aria-label'))
    expect(names[0]).toStartWith('Mina:')
  })
})

test('the chips row is absent with no objective, shows one chip, and Clear objectives drops them all', async () => {
  const { urls } = serve()
  const none = renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  await screen.findByText('Showing 2 of 40 projects')
  expect(screen.queryByRole('group', { name: 'Objectives' })).toBeNull()
  none.unmount()

  renderWithWorkspace(<ProjectsPage />, { path: '/projects?objective=o1' })
  const group = await screen.findByRole('group', { name: 'Objectives' })
  expect(within(group).getAllByRole('button', { name: /^Remove / })).toHaveLength(1)
  cleanup()

  renderWithWorkspace(<ProjectsPage />, { path: '/projects?objective=o1,o2' })
  const two = await screen.findByRole('group', { name: 'Objectives' })
  expect(within(two).getAllByRole('button', { name: /^Remove / })).toHaveLength(2)
  await waitFor(() => expect(urls.at(-1)).toContain('objective=o1'))
  await userEvent.setup().click(screen.getByRole('button', { name: 'Clear objectives' }))
  await waitFor(() => expect(urls.at(-1)).not.toContain('objective='))
  expect(screen.queryByRole('group', { name: 'Objectives' })).toBeNull()
})

test('the count line header is sticky and publishes its height as --proj-head-h', async () => {
  serve()
  globalThis.ResizeObserver = class {
    callback: (entries: unknown[]) => void
    constructor(callback: (entries: unknown[]) => void) { this.callback = callback }
    observe() { this.callback([]) }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const line = await screen.findByText('Showing 2 of 40 projects')
  const head = line.closest('.sticky')
  expect(head?.className).toContain('top-0')
  expect(head?.className).toContain('z-10')
  expect(head?.className).toContain('bg-background')
  const scroller = line.closest('.overflow-y-auto') as HTMLElement | null
  await waitFor(() => expect(scroller?.style.getPropertyValue('--proj-head-h')).toMatch(/^\d+(\.\d+)?px$/))
  const css = readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')
  expect(css).toContain('top: var(--proj-head-h, 0px)')
})

function phoneWidth() {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('max-width: 639px') || query.includes('max-width: 1279px'), media: query, addEventListener() {}, removeEventListener() {},
  })) as unknown as typeof window.matchMedia
}

test('on a phone the filters sit behind a Filters button with a count and a sheet', async () => {
  serve()
  phoneWidth()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects?objective=o1,o2' })
  const button = await screen.findByRole('button', { name: /^Filters/ })
  expect(button.textContent).toContain('2')
  expect(screen.queryByRole('combobox', { name: 'View' })).toBeNull()
  await userEvent.setup().click(button)
  const sheet = await screen.findByRole('dialog')
  expect(within(sheet).getByRole('combobox', { name: 'View' })).toBeTruthy()
  expect(within(sheet).getByRole('button', { name: /^Objectives/ })).toBeTruthy()
  expect(within(sheet).getByRole('button', { name: 'Show 2 projects' })).toBeTruthy()
})

test('an empty filtered list says no projects match and Clear filters resets lead and objective', async () => {
  const { urls } = serve({ empty: 'filtered' })
  renderWithWorkspace(<ProjectsPage />, { path: '/projects?lead=u1&objective=o1' })
  expect(await screen.findByText('No projects match these filters')).toBeTruthy()
  expect(screen.queryByText('No projects yet')).toBeNull()
  await userEvent.setup().click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(await screen.findByText('Meridian')).toBeTruthy()
  expect(urls.at(-1)).not.toContain('lead=')
  expect(urls.at(-1)).not.toContain('objective=')
})

test('a workspace with no projects keeps No projects yet', async () => {
  serve({ empty: 'all' })
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  expect(await screen.findByText('No projects yet')).toBeTruthy()
})

test('the objective menu counts come from the server, not from the loaded rows', async () => {
  serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  await userEvent.setup().click(await screen.findByRole('button', { name: 'All objectives' }))
  expect(screen.getByRole('option', { name: /Grow/ }).textContent).toContain('10')
  expect(screen.getByRole('option', { name: /Income/ }).textContent).toContain('11')
})

test('the count line says Updating while a new filter loads, then shows the new numbers', async () => {
  const { release } = serve({ holdLead: true })
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  await userEvent.setup().click(await screen.findByRole('button', { name: /^Hana:/ }))
  expect(await screen.findByText('Updating…')).toBeTruthy()
  expect(screen.queryByText(/Showing/)).toBeNull()
  release()
  expect(await screen.findByText('Showing 1 of 40 projects for Hana')).toBeTruthy()
  expect(screen.queryByText('Updating…')).toBeNull()
})

test('choosing No objective asks the server for objective=none', async () => {
  const { urls } = serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'All objectives' }))
  await user.click(screen.getByRole('option', { name: /No objective/ }))
  await waitFor(() => expect(urls.at(-1)).toContain('objective=none'))
})

test('lead and objective values are URL encoded in the request', async () => {
  const { urls } = serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects?lead=a%26b' })
  await screen.findByText('Meridian')
  expect(urls.some((search) => search.includes('lead=a%26b'))).toBe(true)
})

test('Move to top moves the row and at once and toasts only after the server answers', async () => {
  const success = spyOn(toast, 'success').mockImplementation((() => '') as typeof toast.success)
  const { release } = serve({ holdMove: true })
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  await user.click(await rankButton(2))
  await user.click(screen.getByRole('menuitem', { name: 'Move to top' }))
  const names = () => [...document.querySelectorAll('[data-project-row]')].map((el) => el.textContent ?? '')
  await waitFor(() => expect(names()[0]).toContain('Beta app'))
  const toasted = () => success.mock.calls.some((call) => call[0] === 'Moved to top')
  expect(toasted()).toBe(false)
  release()
  await waitFor(() => expect(toasted()).toBe(true))
  success.mockRestore()
})

test('a project moved to the top from page 2 shows once after Show more was used', async () => {
  const { release } = serve({ pages: true, holdMove: true })
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Show more' }))
  await screen.findByText('Delta app')
  await user.click(await rankButton(4))
  await user.click(screen.getByRole('menuitem', { name: 'Move to top' }))
  release()
  await waitFor(() => expect(screen.getAllByText('Delta app')).toHaveLength(1))
  await new Promise((resolve) => setTimeout(resolve, 100))
  expect(screen.getAllByText('Delta app')).toHaveLength(1)
})

test('the Rank menu is a menu, arrow keys move, Escape closes it and focus goes back to its button', async () => {
  serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  const trigger = await rankButton(2)
  await user.click(trigger)
  expect(await screen.findByRole('menu')).toBeTruthy()
  await user.keyboard('{ArrowDown}')
  expect(document.activeElement?.getAttribute('role')).toBe('menuitem')
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
  await waitFor(() => expect(document.activeElement).toBe(trigger))
})

test('on a phone the Filters button opens a dialog that keeps Tab inside and Escape gives focus back', async () => {
  window.matchMedia = ((query: string) => ({ matches: query.includes('max-width: 639px') || query.includes('max-width: 1279px'), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
  serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  const user = userEvent.setup()
  const button = await screen.findByRole('button', { name: /^Filters/ })
  expect(button.getAttribute('aria-haspopup')).toBe('dialog')
  await user.click(button)
  const dialog = await screen.findByRole('dialog')
  for (let i = 0; i < 8; i++) {
    await user.tab()
    expect(dialog.contains(document.activeElement)).toBe(true)
  }
  await user.keyboard('{Escape}')
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  await waitFor(() => expect(document.activeElement).toBe(button))
})

test('the objective menu is biggest first and No objective shows the service count', async () => {
  serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects/' })
  await userEvent.setup().click(await screen.findByRole('button', { name: 'All objectives' }))
  const options = screen.getAllByRole('option')
  expect(options.map((option) => option.textContent?.replace(/\d.*/, ''))).toEqual(['Retention', 'Income', 'Grow', 'No objective'])
  expect(options[3].textContent).toContain('7')
})

test('two objectives with one name tell themselves apart, one id shows once', async () => {
  serve({ twins: 'o9' })
  renderWithWorkspace(<ProjectsPage />, { path: '/projects/' })
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'All objectives' }))
  const grow = screen.getAllByRole('option').filter((option) => option.textContent?.startsWith('Grow'))
  expect(grow).toHaveLength(2)
  expect(grow.some((option) => option.textContent?.includes('Team, Q3 2026'))).toBe(true)
  cleanup()
  serve({ twins: 'o1' })
  renderWithWorkspace(<ProjectsPage />, { path: '/projects/' })
  await user.click(await screen.findByRole('button', { name: 'All objectives' }))
  expect(screen.getAllByRole('option').filter((option) => option.textContent?.startsWith('Grow'))).toHaveLength(1)
})

test('with No objective the count line shows the same total as the headline', async () => {
  serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects/?objective=none' })
  expect(await screen.findByText('Showing 2 of 2 projects')).toBeTruthy()
})

test('a filter dropdown keeps room for a readable label', async () => {
  serve()
  renderWithWorkspace(<ProjectsPage />, { path: '/projects/' })
  expect((await screen.findByRole('combobox', { name: 'View' })).className).toContain('min-w-28')
})

test('the sticky header measures the column header too, so rows stay below both', async () => {
  serve()
  const seen: Element[] = []
  globalThis.ResizeObserver = class {
    callback: (entries: unknown[]) => void
    constructor(callback: (entries: unknown[]) => void) { this.callback = callback }
    observe(target: Element) { seen.push(target); this.callback([]) }
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
  const was = ['offsetHeight', 'clientHeight'].map((key) => [key, Object.getOwnPropertyDescriptor(HTMLElement.prototype, key)] as const)
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 40 })
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => 24 })
  renderWithWorkspace(<ProjectsPage />, { path: '/projects/' })
  const line = await screen.findByText('Showing 2 of 40 projects')
  const scroller = line.closest('.overflow-y-auto') as HTMLElement
  await waitFor(() => expect(scroller.style.getPropertyValue('--proj-top-h')).toBe('64px'))
  expect(seen.some((element) => element.classList.contains('proj-sticky'))).toBe(true)
  for (const [key, descriptor] of was) if (descriptor) Object.defineProperty(HTMLElement.prototype, key, descriptor); else delete (HTMLElement.prototype as unknown as Record<string, unknown>)[key]
})
