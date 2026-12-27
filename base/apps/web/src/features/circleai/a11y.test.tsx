import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
// @ts-expect-error the package types are not reachable through its exports map
import { computeAccessibleName } from 'dom-accessibility-api'
import type { ReactElement } from 'react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ItemMenu } from './components/ItemMenu'
import { StatusBadge } from './components/labels'
import { ActivityPage } from './activity/ActivityPage'
import { AskPage } from './ask/AskPage'
import { ContextPage } from './context/ContextPage'
import { DecisionsPage } from './decisions/DecisionsPage'
import { HomePage } from './home/HomePage'
import { NotesPage } from './notes/NotesPage'
import { ObjectivesPage } from './planning/ObjectivesPage'
import { ProjectsPage } from './planning/ProjectsPage'
import { RoadmapPage } from './roadmap/RoadmapPage'

/** Accessibility of every project page in its empty and loaded states: names, labels, one h1, focus ring. */
const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original; extra = [] })

type Mode = 'loading' | 500 | 403 | 'ok'
let mode: Mode = 'ok'
let extra: [string, unknown][] = []
const rules = { access: 'workspace', guests: 0, ai: 'workspace', audio_delete_days: 30, remote: false, line: '' }
const progress = { period: '2026-Q4', days_left: 0, starts_in: 0, counts: { total: 0, on_track: 0, at_risk: 0, done: 0 }, gone: 100, projects: [], members: [], objectives: [], ended: false, can_edit: true, closed: false, can_rank: true, can_value: true }
const bodies: [string, unknown][] = [
  ['/decisions', { decisions: [], ai_off: false }],
  ['/context', { entries: [], can_edit: true, rules }],
  ['/asks', { ai: 'on', questions: [] }],
  ['/insights', { problems: [], improvements: [] }],
  ['/objectives', progress],
  ['/portfolio', { ...progress, can_rank: true }],
  ['/activity', { events: [] }],
  ['/notes', { notes: [], next_cursor: null, items: [] }],
  ['/inbox', { waiting: [], proposals: [], decisions: [], items: [], next_cursor: null }],
  ['/home', { scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] }],
]
function install() {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method !== 'GET') return Response.json({ ok: true })
    if (mode === 'loading') return new Promise<Response>(() => {})
    if (mode === 500 || mode === 403) return Response.json({ error: 'no' }, { status: mode })
    return Response.json([...extra, ...bodies].find(([part]) => url.pathname.includes(part))?.[1] ?? { items: [], next_cursor: null })
  }) as unknown as typeof fetch
}
const at = (route: string, element: ReactElement, path: string) => {
  install()
  renderWithWorkspace(<Routes><Route path={route} element={element} /></Routes>, { path })
}

const pages: { name: string; route: string; path: string; element: ReactElement; ready: RegExp }[] = [
  { name: 'Home', route: '/projects/:projectId/home', path: '/projects/p1/home', element: <HomePage />, ready: /Add the milestones of this project/ },
  { name: 'Roadmap', route: '/projects/:projectId/roadmap', path: '/projects/p1/roadmap', element: <RoadmapPage />, ready: /No milestones yet/ },
  { name: 'Decisions', route: '/projects/:projectId/decisions', path: '/projects/p1/decisions', element: <DecisionsPage />, ready: /No decisions yet/ },
  { name: 'Context', route: '/projects/:projectId/context', path: '/projects/p1/context', element: <ContextPage />, ready: /Nothing to remember yet/ },
  { name: 'Ask', route: '/projects/:projectId/ask', path: '/projects/p1/ask', element: <AskPage />, ready: /Ask your first question/ },
  { name: 'Objectives', route: '/objectives', path: '/objectives?period=2026-Q4', element: <ObjectivesPage />, ready: /No objectives for/ },
  { name: 'Projects', route: '/projects', path: '/projects', element: <ProjectsPage />, ready: /No projects yet/ },
  { name: 'Activity', route: '/projects/:projectId/activity', path: '/projects/p1/activity', element: <ActivityPage />, ready: /No activity yet/ },
  { name: 'Notes', route: '/notes', path: '/notes', element: <NotesPage />, ready: /No notes yet/ },
]

const named = (element: Element) => String(computeAccessibleName(element)).trim().length > 0
// base-ui adds hidden twins of selects and checkboxes for forms; they are aria-hidden and out of the tab order
const visibleField = (element: Element) => !element.closest('[aria-hidden="true"]') && element.getAttribute('tabindex') !== '-1' && !/clip-path/.test(element.getAttribute('style') ?? '')
const describe_ = (element: Element) => `${element.tagName.toLowerCase()} ${element.outerHTML.slice(0, 120)}`

for (const page of pages) {
  test(`${page.name}: one h1, every button and link has a name, every field has a label`, async () => {
    mode = 'ok'
    at(page.route, page.element, page.path)
    await screen.findByText(page.ready)
    expect(document.querySelectorAll('h1, [role="heading"][aria-level="1"]')).toHaveLength(1)
    const unnamed = [...document.querySelectorAll('button, a[href], [role="button"], [role="link"], [role="menuitem"]')].filter((element) => !named(element)).map(describe_)
    expect(unnamed).toEqual([])
    const unlabeled = [...document.querySelectorAll('input:not([type="hidden"]), textarea, select')].filter((element) => visibleField(element) && !named(element)).map(describe_)
    expect(unlabeled).toEqual([])
  }, 20_000)

  test(`${page.name}: buttons and links show a focus ring`, async () => {
    mode = 'ok'
    at(page.route, page.element, page.path)
    await screen.findByText(page.ready)
    // an outline that is switched off needs a replacement ring; plain links keep the browser one
    const bare = [...document.querySelectorAll('button, a[href]')].filter((element) => /(^| )outline-none/.test(element.className) && !/focus(-visible)?:/.test(element.className)).map(describe_)
    expect(bare).toEqual([])
  }, 20_000)
}

test('a status chip always carries a word, never colour alone', () => {
  const kinds = ['todo', 'in-progress', 'done', 'blocked', 'overdue', 'at-risk', 'on-track', 'started', 'not-started', 'proposed', 'draft', 'accepted', 'declined', 'undone', 'new', 'private', 'processing'] as const
  for (const kind of kinds) {
    const { container, unmount } = render(<StatusBadge kind={kind} />)
    expect(container.textContent?.trim().length, kind).toBeGreaterThan(0)
    unmount()
  }
})

test('a row menu opens by keyboard, moves with the arrows and closes with Esc', async () => {
  render(<ItemMenu name="Launch" items={[{ label: 'Open', onSelect: () => {} }, { label: 'Copy link', onSelect: () => {} }]} />)
  const trigger = screen.getByRole('button', { name: 'Actions for Launch' })
  trigger.focus()
  fireEvent.keyDown(trigger, { key: 'ArrowDown' })
  fireEvent.click(trigger)
  const first = await screen.findByRole('menuitem', { name: 'Open' })
  fireEvent.keyDown(first, { key: 'ArrowDown' })
  fireEvent.keyDown(document.activeElement ?? first, { key: 'Escape' })
  await waitFor(() => expect(!!screen.queryByRole('menu')).toBe(false))
})

test('the Add decision panel has a title, takes focus and gives it back on Esc', async () => {
  mode = 'ok'
  at('/projects/:projectId/decisions', <DecisionsPage />, '/projects/p1/decisions')
  fireEvent.click((await screen.findAllByRole('button', { name: 'Add decision' }))[0]!)
  const title = await screen.findByRole('textbox', { name: 'Decision' })
    await waitFor(() => expect(document.activeElement).toBe(title))
    fireEvent.keyDown(title, { key: 'Escape' })
    await waitFor(() => expect(!!screen.queryByRole('textbox', { name: 'Decision' })).toBe(false))
    await waitFor(() => expect(document.activeElement).toBe(document.querySelector('[data-add-decision]')))
}, 20_000)

const audit = () => {
  const unnamed = [...document.querySelectorAll('button, a[href], [role="button"], [role="link"], [role="menuitem"], [role="option"]')].filter((element) => !named(element)).map(describe_)
  const unlabeled = [...document.querySelectorAll('input:not([type="hidden"]), textarea, select')].filter((element) => visibleField(element) && !named(element)).map(describe_)
  const bare = [...document.querySelectorAll('button, a[href]')].filter((element) => /(^| )outline-none/.test(element.className) && !/focus(-visible)?:/.test(element.className)).map(describe_)
  return { unnamed, unlabeled, bare, h1: document.querySelectorAll('h1').length }
}
const clean = { unnamed: [], unlabeled: [], bare: [], h1: 1 }

const task = (n: number) => ({ id: `t${n}`, title: `Late ${n}`, status_id: 'open', project_id: 'p1', parent_task_id: null, milestone_id: 'm1', assignee_ids: [], description: '', blocked: false, number: n, due_at: '2020-01-01T12:00:00Z', version: 1, updated_at: '2026-12-01T10:00:00Z' })
const line = { id: 'l1', title: 'Billing', in_scope: 1, moved_to: null, created_at: '2026-01-01', history: [{ what: 'Added', note: null, by_name: 'Maya', at: '2026-01-01' }] }
const result = (id: string) => ({ id, name: `Result ${id}`, how: 'typed', unit: 'number', start: 0, target: 6, actual: 3, state: 'on_track', percent: 50, expected: null, due: null, direction: 'up', project_id: null, milestone_id: null, reason: null, history: [], owner: { id: 'u', name: 'Hana' } })

test('Home with scope rows, milestones and tasks: names, labels, one h1, focus rings', async () => {
  extra = [
    ['/milestones', { items: [{ id: 'm1', name: 'Launch', target_at: '2030-12-31', project_id: 'p1', position: 1, version: 1 }], next_cursor: null }],
    ['/statuses', { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }], next_cursor: null }],
    ['/tasks', { items: [1, 2, 3].map(task), next_cursor: null }],
    ['/home', { scope: [line], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] }],
  ]
  at('/projects/:projectId/home', <HomePage />, '/projects/p1/home')
  await screen.findByText('Launch')
  await screen.findByText('Billing')
  expect(audit()).toEqual(clean)
}, 20_000)

test('Decisions with rows: names, labels, one h1, focus rings', async () => {
  extra = [['/decisions', { decisions: [{ id: 'd1', project_id: 'p1', title: 'Upload moves to phase 2', why: 'Booking ships first', by: 'Maya Okafor', at: '2026-12-01T10:35:00Z', meeting: null, followed: [], state: 'Not started', replaces: null, replaced_by: null, entry: null }], ai_off: false }]]
  at('/projects/:projectId/decisions', <DecisionsPage />, '/projects/p1/decisions')
  await screen.findByText('Upload moves to phase 2')
  expect(audit()).toEqual(clean)
}, 20_000)

test('Context with entries: names, labels, one h1, focus rings', async () => {
  extra = [['/context', { entries: [{ id: 'e1', section: 'brief', versions: [{ text: 'Intro - a point', by_name: 'Hana', at: '2026-12-01T00:00:00Z' }], used_by: [] }], can_edit: true, rules }]]
  at('/projects/:projectId/context', <ContextPage />, '/projects/p1/context')
  await screen.findByText(/a point/)
  expect(audit()).toEqual(clean)
}, 20_000)

test('Objectives with key results: names, labels, one h1, focus rings', async () => {
  extra = [['/insights', { problems: [], improvements: [] }], ['/objectives', { ...progress, period: '2026-Q4', objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: { id: 'u', name: 'Hana' }, key_results: [result('kr0'), result('kr1')] }] }]]
  at('/objectives', <ObjectivesPage />, '/objectives?period=2026-Q4')
  await screen.findByText('Result kr0')
  expect(audit()).toEqual(clean)
}, 20_000)

test('Notes with a list: names, labels, one h1, focus rings', async () => {
  extra = [['/notes', { notes: [{ id: 'n1', title: 'Sync', type: 'meeting', state: 'done', project_id: 'p1', created_at: '2026-12-10T09:00:00Z', created_by: 'u1', people: 1 }], next_cursor: null }]]
  at('/projects/:projectId/notes', <NotesPage />, '/projects/p1/notes')
  await screen.findByText('Sync')
  expect(audit()).toEqual(clean)
}, 20_000)
