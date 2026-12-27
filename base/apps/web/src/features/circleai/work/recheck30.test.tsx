import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, screen, waitFor, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { WorkPage } from './WorkPage'

/** Neo recheck 30: row names, Esc, Ctrl+Z, one primary button, row cap, toolbars. */
const original = globalThis.fetch
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = original })

type Mode = 'loading' | 500 | 403 | 404 | 'ok'
let mode: Mode = 'ok'
let tasks: object[] = []
const task = (more: object = {}) => ({ id: 't', title: 'Fix it', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'none', number: 7, position: 1, created_at: '2026-12-14T09:00:00Z', updated_at: '2026-12-14T09:00:00Z', ...more })
const routes: [RegExp, unknown][] = [
  [/\/(relations|attachments)$/, []],
  [/\/proof$/, { proposal: null }],
  [/\/requirements\/?/, { links: [], declined: [], meetings: [] }],
  [/\/features$/, { features: [] }],
  [/\/statuses\/?/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }] }],
  [/\/members\/?/, { items: [{ user_id: 'u1', id: 'm1', display_name: 'Maya Okafor', email: 'maya@example.com', role: 'member', avatar_url: null, version: 1 }], next_cursor: null }],
]

function install() {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method !== 'GET') return Response.json({ ok: true })
    if (mode === 'loading') return new Promise<Response>(() => {})
    if (mode === 500 || mode === 403 || mode === 404) return Response.json({ error: 'no' }, { status: mode })
    const hit = routes.find(([path]) => path.test(url.pathname))?.[1]
    if (/\/tasks\/?$/.test(url.pathname)) return Response.json({ items: tasks, next_cursor: null })
    if (/\/tasks\/[^/]+$/.test(url.pathname)) return Response.json(tasks[0] ?? task())
    return Response.json(hit ?? { items: [], next_cursor: null })
  }) as unknown as typeof fetch
}

const at = (path: string, element: ReactElement, route = '/projects/:projectId/work') => {
  install()
  renderWithWorkspace(<ShortcutProvider><Routes><Route path={route} element={element} /></Routes></ShortcutProvider>, { path })
}
const work = (query = '') => at(`/projects/p1/work${query}`, <WorkPage />)

const many = (n: number) => Array.from({ length: n }, (_, k) => task({ id: `t${k}`, title: `Task ${k}` }))

test('301 Esc clears the selection', async () => {
  const user = userEvent.setup()
  mode = 'ok'
  tasks = [task({ id: 'a', title: 'First' })]
  work()
  await screen.findByText('First')
  await user.click(screen.getByRole('button', { name: 'Select' }))
  await user.click(await screen.findByRole('checkbox', { name: /First/ }))
  expect(await screen.findByText('1 selected')).toBeTruthy()
  await user.keyboard('{Escape}')
  await waitFor(() => expect(!!screen.queryByText('1 selected')).toBe(false))
})

test('302 and 311 an empty Work page has no centre New task button, the header one stays', async () => {
  mode = 'ok'
  tasks = []
  work()
  await screen.findByText('No work yet')
  expect(screen.queryByRole('button', { name: 'New task' })).toBeNull()
  await userEvent.setup().keyboard('c')
  expect(await screen.findByRole('textbox', { name: 'New task' }, { timeout: 3000 })).toBeTruthy()
})

test('310 quick adds reach the server one after another, in the order typed', async () => {
  const user = userEvent.setup()
  mode = 'ok'
  tasks = [task({ id: 'a', title: 'First' })]
  work('?new=task')
  await screen.findByText('First')
  const open: string[] = []
  let running = 0
  let most = 0
  const inner = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    const body = input instanceof Request ? await input.clone().text() : String(init?.body ?? '')
    if (method === 'POST' && /\/tasks$/.test(new URL(input instanceof Request ? input.url : String(input), 'http://x').pathname)) {
      open.push(JSON.parse(body).title)
      running += 1
      most = Math.max(most, running)
      await new Promise((r) => setTimeout(r, 300))
      running -= 1
    }
    return inner(input, init)
  }) as typeof fetch
  const field = await screen.findByRole('textbox', { name: 'New task' })
  for (const name of ['one', 'two', 'three']) {
    await user.clear(field)
    await user.type(field, `${name}{Enter}`)
  }
  await waitFor(() => expect(open).toEqual(['one', 'two', 'three']))
  expect(most).toBe(1)
})

test('304 row menu buttons name the task', async () => {
  mode = 'ok'
  tasks = [task({ id: 'a', title: 'First' }), task({ id: 'b', title: 'Second' })]
  work()
  expect(await screen.findByRole('button', { name: 'Actions for First' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Actions for Second' })).toBeTruthy()
})

test('305 a long group shows 25 rows and an n more button', async () => {
  const user = userEvent.setup()
  mode = 'ok'
  tasks = many(43)
  work()
  await screen.findByText('Task 0')
  expect(screen.queryByText('Task 30')).toBeNull()
  await user.click(screen.getByRole('button', { name: 'Show 18 more' }))
  expect(await screen.findByText('Task 42')).toBeTruthy()
})

test('307 the view bar is a toolbar and arrows move between its buttons', async () => {
  const user = userEvent.setup()
  mode = 'ok'
  tasks = [task({ id: 'a', title: 'First' })]
  work()
  await screen.findByText('First')
  const bar = screen.getAllByRole('toolbar').find((node) => node.getAttribute('aria-label') === 'View')!
  expect(bar).toBeTruthy()
  const first = within(bar).getAllByRole('button')[0]
  first.focus()
  await user.keyboard('{ArrowRight}')
  expect(document.activeElement).toBe(within(bar).getAllByRole('button')[1])
})

test('303 Ctrl+Z restores the last deleted task', async () => {
  const user = userEvent.setup()
  mode = 'ok'
  tasks = [task({ id: 'a', title: 'First' })]
  work()
  await screen.findByText('First')
  const log: string[] = []
  const inner = globalThis.fetch
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    log.push(`${init?.method ?? (input instanceof Request ? input.method : 'GET')} ${typeof input === 'string' ? input : input instanceof URL ? input.href : input.url}`)
    return inner(input, init)
  }) as typeof fetch
  await user.click(screen.getByRole('button', { name: 'Actions for First' }))
  await user.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  await waitFor(() => expect(log.some((line) => line.startsWith('DELETE'))).toBe(true))
  await user.keyboard('{Control>}z{/Control}')
  await waitFor(() => expect(log.some((line) => line.includes('restore'))).toBe(true))
})

test('308 the progress count has a fixed width and aligns right', async () => {
  const { ProgressBar } = await import('../components/labels')
  const { render } = await import('@testing-library/react')
  const view = render(<ProgressBar done={3} total={43} />)
  expect(view.getByText('3 of 43').className).toContain('min-w-16 shrink-0 text-right')
})

test('a quick add line that fails stays on screen with Retry, and the others are saved once', async () => {
  const user = userEvent.setup()
  mode = 'ok'
  tasks = [task({ id: 'a', title: 'First' })]
  work('?new=task')
  await screen.findByText('First')
  const sent: string[] = []
  const inner = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    const url = new URL(input instanceof Request ? input.url : String(input), 'http://x')
    if (method === 'POST' && /\/tasks$/.test(url.pathname)) {
      const title = JSON.parse(input instanceof Request ? await input.clone().text() : String(init?.body)).title
      sent.push(title)
      if (title === 'two' && sent.filter((item) => item === 'two').length === 1) return Response.json({ error: 'busy' }, { status: 500 })
    }
    return inner(input, init)
  }) as typeof fetch
  const field = await screen.findByRole('textbox', { name: 'New task' })
  for (const name of ['one', 'two', 'three']) {
    await user.clear(field)
    await user.type(field, `${name}{Enter}`)
  }
  await waitFor(() => expect(sent).toEqual(['one', 'two', 'three']))
  const lost = await screen.findByRole('button', { name: 'Retry "two"' })
  await user.click(lost)
  await waitFor(() => expect(sent).toEqual(['one', 'two', 'three', 'two']))
  await waitFor(() => expect(!!screen.queryByRole('button', { name: 'Retry "two"' })).toBe(false))
})
