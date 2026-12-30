import { afterEach, expect, spyOn, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ProjectsPage } from './ProjectsPage'

const original = globalThis.fetch
const scrolled = Element.prototype.scrollIntoView
afterEach(() => {
  cleanup()
  globalThis.fetch = original
  Element.prototype.scrollIntoView = scrolled
})

const row = { id: 'p1', name: 'Alpha site', rank: 1, state: 'on_track', reason: null, done: 1, total: 4, finished: false, due: null, days: null, start: null, lead: null, serves: [], hidden_objective: false, feeds: [], money: null, value: null, cost: null, why: null, roi: null, typed_by: null, typed_at: null, can_value: true, mine: false, milestones: [], flags: [], people: [], link_blocked: 0, archived: false }

/** The list shows 1 of 3 projects; each cursor call is answered by `later()`. */
function twoPages(later: () => Promise<Response>) {
  const cursorCalls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/insights/.test(url.pathname)) return Response.json({ problems: [], improvements: [], due: [] })
    if (/portfolio/.test(url.pathname)) {
      if (url.searchParams.get('cursor')) {
        cursorCalls.push(url.search)
        return later()
      }
      return Response.json({ period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects: [row], counts: { total: 3, on_track: 3, at_risk: 0, done: 0 }, objectives: [], members: [], truncated: true, total_projects: 3, next_cursor: '1', sum: { projects: 1, value: 0, cost: 0, roi: null } })
    }
    return Response.json({ items: [], next_cursor: null, comments: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<ProjectsPage />, { path: '/projects' })
  return cursorCalls
}

const secondPage = () => Response.json({ projects: [{ ...row, id: 'p2', name: 'Beta site' }, { ...row, id: 'p3', name: 'Gamma site' }], next_cursor: null })

test('two clicks on Show more send one request, and the button is gone when no page is left', async () => {
  let release = () => {}
  const cursorCalls = twoPages(() => new Promise<Response>((done) => { release = () => done(secondPage()) }))
  const button = await screen.findByRole('button', { name: 'Show more' })
  fireEvent.click(button)
  fireEvent.click(button)
  release()
  expect((await screen.findAllByText('Beta site')).length).toBeGreaterThan(0)
  expect(cursorCalls.length).toBe(1)
  expect(screen.queryByRole('button', { name: /Show more|Loading/ })).toBeNull()
})

test('the first new row is scrolled into view and takes focus, and the count is announced', async () => {
  const scrolls: unknown[] = []
  Element.prototype.scrollIntoView = function (arg?: unknown) { scrolls.push(arg) }
  twoPages(async () => secondPage())
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Show more' }))
  await waitFor(() => expect(document.activeElement).toBe(document.querySelector('[data-project-row="p2"] button')))
  expect(scrolls).toContainEqual({ block: 'nearest' })
  expect(screen.getByRole('status', { name: '' }).textContent).toBe('Showing 3 of 3 projects')
})

test('a failed page says so with Try again, leaves the button usable, and the retry loads the page', async () => {
  let n = 0
  const cursorCalls = twoPages(async () => (++n === 1 ? new Response('no', { status: 400 }) : secondPage()))
  const error = spyOn(toast, 'error').mockImplementation((() => 1) as typeof toast.error)
  try {
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Show more' }))
    await waitFor(() => expect(error).toHaveBeenCalled())
    const [message, options] = error.mock.calls[0] as unknown as [string, { action: { label: string; onClick: () => void } }]
    expect(message).toBe('Could not load more projects')
    expect(options.action.label).toBe('Try again')
    expect(screen.getByRole('button', { name: 'Show more' }).hasAttribute('disabled')).toBe(false)
    options.action.onClick()
    expect((await screen.findAllByText('Beta site')).length).toBeGreaterThan(0)
    expect(cursorCalls.length).toBe(2)
  } finally {
    error.mockRestore()
  }
})
