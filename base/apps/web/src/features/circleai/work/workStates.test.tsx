import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { ItemPage } from './ItemPage'
import { WorkPage } from './WorkPage'

/** C51 and the accessibility rules for the Work page: list, board, timeline, panel and task page. */
const original = globalThis.fetch
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = original })

type Mode = 'loading' | 500 | 403 | 404 | 'ok'
let mode: Mode = 'ok'
let tasks: object[] = []
// dates follow the clock, so the done task stays inside the default week window on any day
const NOW = new Date().toISOString()
const task = (more: object = {}) => ({ id: 't', title: 'Fix it', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'none', number: 7, position: 1, created_at: NOW, updated_at: NOW, ...more })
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
const VIEWS = [['list', ''], ['board', '?view=board'], ['timeline', '?view=timeline']] as const

for (const [name, query] of VIEWS) {
  test(`work ${name}: loading shows the title, one h1 and a skeleton`, async () => {
    mode = 'loading'
    work(query)
    expect((await screen.findAllByRole('heading', { level: 1 })).length).toBe(1)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Work')
    expect(document.querySelector('[aria-label="Loading"], [aria-busy="true"]')).not.toBeNull()
  }, 60_000)

  test(`work ${name}: a server error says so and Try again recovers`, async () => {
    mode = 500
    work(query)
    expect((await screen.findAllByText(/could not load/i, {}, { timeout: 8000 })).length).toBeGreaterThan(0)
    mode = 'ok'
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))
    await waitFor(() => expect(!!screen.queryByRole('button', { name: 'Try again' })).toBe(false), { timeout: 8000 })
  }, 60_000)

  test(`work ${name}: a refusal says so and has no Try again`, async () => {
    mode = 403
    work(query)
    expect((await screen.findAllByText(/permission/i, {}, { timeout: 8000 })).length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  }, 60_000)

  test(`work ${name}: every button, link and field has a name, and status is not shown by colour alone`, async () => {
    mode = 'ok'
    tasks = [task({ id: 'a', title: 'Old' }), task({ id: 'b', title: 'Newer', status_id: 'done' })]
    work(query)
    await screen.findByText('Old', {}, { timeout: 15000 })
    const bad = [...document.querySelectorAll<HTMLElement>('button, a[href], input, textarea, select, [role="button"], [role="checkbox"]')]
      .filter((el) => !named(el) && !el.id.endsWith('-hidden-input'))
    expect(bad.map((el) => el.outerHTML.slice(0, 120))).toEqual([])
    if (name === 'list') expect(screen.getAllByRole('button', { name: /^Status: / }).length).toBe(2)
  }, 60_000)
}

/** The accessible name the way a screen reader finds it, close enough for a check. */
function named(el: HTMLElement) {
  if (el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('aria-labelledby')) return true
  if (el.textContent?.trim()) return true
  if (el.id && document.querySelector(`label[for="${el.id}"]`)) return true
  return Boolean(el.closest('label')?.textContent?.trim()) || el.getAttribute('type') === 'hidden'
}

test('work list: nothing yet says one sentence and the C key opens the add row', async () => {
  mode = 'ok'
  tasks = []
  work()
  expect(await screen.findByRole('heading', { name: 'No work yet' }, { timeout: 15000 })).toBeTruthy()
  fireEvent.keyDown(document.body, { key: 'c', code: 'KeyC' })
  expect(await screen.findByRole('textbox', { name: 'New task' }, { timeout: 15000 })).toBeTruthy()
}, 60_000)

test('work board: an empty column says No tasks and offers New task in it', async () => {
  mode = 'ok'
  tasks = [task({ id: 'a', title: 'Old' })]
  work('?view=board')
  await userEvent.click(await screen.findByRole('button', { name: 'Display' }, { timeout: 15000 }))
  fireEvent.click(await screen.findByRole('switch', { name: 'Show empty groups' }))
  const done = await screen.findByRole('region', { name: /Done.*0 tasks/ }, { timeout: 15000 })
  expect(within(done).getByText('No tasks')).toBeTruthy()
  expect(within(done).getByRole('button', { name: 'New task in Done' })).toBeTruthy()
}, 60_000)

test('work list: filters with no match say so and Clear filters brings the tasks back', async () => {
  mode = 'ok'
  tasks = [task({ id: 'a', title: 'Old' })]
  work('?owner=u1')
  fireEvent.click(await screen.findByRole('button', { name: 'Clear filters' }, { timeout: 15000 }))
  expect(await screen.findByText('Old', {}, { timeout: 15000 })).toBeTruthy()
}, 60_000)

test('work list: the page has one h1, rows and chips show a focus ring, and the row menu returns focus on Esc', async () => {
  const user = userEvent.setup()
  mode = 'ok'
  tasks = [task({ id: 'a', title: 'Old' })]
  work()
  const row = (await screen.findByText('Old', {}, { timeout: 15000 })).closest('[role="row"]') as HTMLElement
  expect(screen.getAllByRole('heading', { level: 1 }).length).toBe(1)
  expect(row.className).toContain('focus-visible')
  const trigger = within(row).getByRole('button', { name: /^Actions for/  })
  trigger.focus()
  await user.keyboard('{Enter}')
  const item = await screen.findByRole('menuitem', { name: /^Open/ }, { timeout: 15000 })
  expect(item.className).toContain('focus')
  await user.keyboard('{Escape}')
  await waitFor(() => expect(!!screen.queryByRole('menuitem', { name: /^Open/ })).toBe(false))
  expect(document.activeElement).toBe(trigger)
}, 60_000)

test('task page: loading, a server error, a refusal and the names of its controls', async () => {
  mode = 'loading'
  at('/work/p1/t', <ItemPage />, '/work/:projectId/:taskId')
  expect(await screen.findByRole('heading', { level: 1 }, { timeout: 5000 }).catch(() => null)).toBeTruthy()
  cleanup()
  mode = 500
  at('/work/p1/t', <ItemPage />, '/work/:projectId/:taskId')
  expect((await screen.findAllByText(/could not load|not found/i, {}, { timeout: 8000 })).length).toBeGreaterThan(0)
  cleanup()
  mode = 403
  at('/work/p1/t', <ItemPage />, '/work/:projectId/:taskId')
  expect((await screen.findAllByText(/permission/i, {}, { timeout: 8000 })).length).toBeGreaterThan(0)
  expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  cleanup()
  mode = 'ok'
  tasks = [task()]
  at('/work/p1/t', <ItemPage />, '/work/:projectId/:taskId')
  await screen.findByLabelText('Title', {}, { timeout: 15000 })
  expect(screen.getAllByRole('heading', { level: 1 }).length).toBe(1)
  const bad = [...document.querySelectorAll<HTMLElement>('button, a[href], input, textarea, select, [role="button"]')].filter((el) => !named(el) && !el.id.endsWith('-hidden-input'))
  expect(bad.map((el) => el.outerHTML.slice(0, 120))).toEqual([])
}, 120_000)

test('task panel: Esc closes it from the keyboard and the controls have names', async () => {
  mode = 'ok'
  tasks = [task()]
  let closed = 0
  at('/work/p1/t', <ItemPage panel={{ taskId: 't', onClose: () => { closed += 1 }, onMove: () => {} }} />, '/work/:projectId/:taskId')
  await screen.findByText('Open full page', {}, { timeout: 15000 })
  const bad = [...document.querySelectorAll<HTMLElement>('button, a[href], input, textarea, select, [role="button"]')].filter((el) => !named(el) && !el.id.endsWith('-hidden-input'))
  expect(bad.map((el) => el.outerHTML.slice(0, 120))).toEqual([])
  fireEvent.keyDown(document.body, { key: 'Escape', code: 'Escape' })
  await waitFor(() => expect(closed).toBeGreaterThan(0))
}, 60_000)

test('work list: the Display panel and the view menu close on Esc and give focus back', async () => {
  const user = userEvent.setup()
  mode = 'ok'
  tasks = [task({ id: 'a', title: 'Old' })]
  work()
  await screen.findByText('Old', {}, { timeout: 15000 })
  for (const name of ['Display', /^Filter$/]) {
    const trigger = screen.getByRole('button', { name })
    trigger.focus()
    await user.keyboard('{Enter}')
    await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'), { timeout: 8000 })
    await user.keyboard('{Escape}')
    await waitFor(() => expect(trigger.getAttribute('aria-expanded')).not.toBe('true'), { timeout: 8000 })
    expect(document.activeElement).toBe(trigger)
  }
}, 60_000)

test('work: a project that does not exist is one plain page with a link to Projects and no banner', async () => {
  mode = 404
  work()
  expect(await screen.findByText('This project does not exist or you cannot see it', {}, { timeout: 8000 })).toBeTruthy()
  expect(screen.getByText('Projects').closest('a')!.getAttribute('href')).toBe('/projects')
  expect(screen.queryAllByRole('alert').length).toBe(0)
  expect(screen.queryByText(/cannot load|changes are safe/i)).toBeNull()
  for (const name of ['Filter', 'Display', 'Select', 'Save view', 'List', 'Board', 'Timeline']) expect(screen.queryByRole('button', { name })).toBeNull()
  expect(screen.queryByRole('tablist')).toBeNull()
}, 60_000)

test('work: at a narrow list width (panel open) the Owner and Progress headers are not drawn', async () => {
  mode = 'ok'
  tasks = [task()]
  work()
  expect((await screen.findByRole('columnheader', { name: 'Owner' }, { timeout: 8000 })).className).toContain('narrow-list:hidden')
  expect(screen.getByRole('columnheader', { name: 'Progress' }).className).toContain('narrow-list:hidden')
  expect(screen.getByRole('columnheader', { name: 'Due' }).className).not.toContain('narrow-list:hidden')
}, 60_000)

test('work: the list scroll area is the width container, so the narrow rules follow the panel', async () => {
  mode = 'ok'
  tasks = [task()]
  work()
  await screen.findByRole('columnheader', { name: 'Owner' }, { timeout: 8000 })
  const list = document.querySelector('.work-list')!
  expect(list.className).toContain('min-w-0')
  expect(list.className).toContain('flex-1')
  expect(list.className).toContain('overflow-y-auto')
  for (let node = list.parentElement; node; node = node.parentElement) expect(node.classList.contains('work-list')).toBe(false)
  const css = (await import('node:fs')).readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')
  expect(css).toContain('.work-list { container: work / inline-size; }')
}, 60_000)
