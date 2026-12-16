import { afterEach, expect, test } from 'bun:test'
import { QueryClient } from '@tanstack/react-query'
import { cleanup, screen, waitFor } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { ActivityPage } from './activity/ActivityPage'
import { AskPage } from './ask/AskPage'
import { ContextPage } from './context/ContextPage'
import { DecisionsPage } from './decisions/DecisionsPage'
import { HomePage } from './home/HomePage'
import { NotesPage } from './notes/NotesPage'
import { ObjectivesPage } from './planning/ObjectivesPage'
import { ProjectsPage } from './planning/ProjectsPage'
import { RoadmapPage } from './roadmap/RoadmapPage'
import { ItemPage } from './work/ItemPage'
import { WorkPage } from './work/WorkPage'

/**
 * React #310: a hook below an early return makes the hook count change when a page goes from
 * loading to data, or from data to an error and back. Each page here is rendered loading, then rich,
 * then failing, then rich again, with the same mounted tree.
 */
const original = globalThis.fetch
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = original })

type Mode = 'hold' | 500 | 'ok'
let mode: Mode = 'hold'
let late: RegExp | undefined // answers matching this stay held while the rest answer
const held: (() => void)[] = []
const maya = { id: 'u1', name: 'Maya Okafor' }
const task = { id: 't', title: 'Old', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: 'm1', assignee_ids: ['u1'], description: 'Text', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'high', number: 7, position: 1, due_at: '2026-12-20T09:00:00Z', due_start_at: '2026-12-10T09:00:00Z', created_at: '2026-12-14T09:00:00Z', updated_at: '2026-12-14T09:00:00Z' }
const milestone = { id: 'm1', name: 'Design', target_at: '2030-01-01', project_id: 'p1', position: 1, version: 1 }
const keyResult = { id: 'k1', name: 'Signed clients', unit: 'number', how: 'typed', project_id: null, milestone_id: null, start: 0, due: null, direction: 'up', target: 10, actual: 4, percent: 40, expected: null, state: 'on_track', reason: null, source: null, owner: maya, can_type: true, history: [] }
const objective = { id: 'o1', name: 'Grow client income', visible: 'everyone', owner: maya, project_ids: ['p1'], key_results: [keyResult], on_track: 1 }
const progress = { period: '2026-Q4', days_left: 10, starts_in: 0, gone: 50, ended: false, closed: null, can_edit: true, can_reopen: false, can_rank: true, can_value: true, projects: [{ id: 'p1', name: 'Meridian patient portal' }], members: [maya], objectives: [objective] }
const finding = { final: true, results: [{ objective: 'Grow', objective_id: 'o1', id: 'k1', name: 'Hire 10', unit: 'number', verdict: 'met', actual: 10, target: 10, due: '2026-12-31', why: '8 of 10 took the offer' }] }
const home = { scope: [{ id: 's1', title: 'Online booking', in_scope: 1, moved_to: null, created_at: '2026-12-01T09:00:00Z', history: [] }], dates: [], can_edit: true }
const project = { finding, id: 'p1', name: 'Meridian patient portal', rank: 1, done: 41, total: 76, finished: false, state: 'at_risk', reason: null, due: '2027-02-12', days: 60, lead: maya, serves: [{ id: 'o1', name: 'Grow client income', key_results: [keyResult] }], hidden_objective: false, feeds: [], money: false, value: null, cost: null, why: null, roi: null, typed_by: null, typed_at: null, can_value: false, mine: true, start: '2026-10-19', people: [maya], meeting: null, proposal: null, flags_total: 0, flags_late: 0, flags: [], milestones: [{ name: 'M1', due: '2026-12-18', done: 1, total: 2, state: 'At risk', proposed: null }] }
const decision = { id: 'd1', project_id: 'p1', title: 'Upload moves to phase 2', why: 'Booking ships first', by: 'Maya Okafor', at: '2026-12-01T10:35:00Z', meeting: null, followed: [], state: 'Not started', replaces: null, replaced_by: null, entry: null }
const bodies: [RegExp, unknown][] = [
  [/\/projects\/p1\/home$/, home],
  [/\/inbox$/, { waiting: [], applied: [], declined: [], unnamed: [] }],
  [/\/(relations|attachments)$/, []],
  [/\/proof$/, { proposal: null }],
  [/\/requirements\/?/, { links: [], declined: [], meetings: [] }],
  [/\/features$/, { features: [] }],
  [/\/statuses\/?/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }] }],
  [/\/members\/?/, { items: [{ user_id: 'u1', id: 'm1', display_name: 'Maya Okafor', email: 'maya@example.com', role: 'member', avatar_url: null, version: 1, can_change_role: false, can_remove: false, can_transfer_ownership: false }], next_cursor: null }],
  [/\/milestones\/?/, { items: [milestone], next_cursor: null }],
  [/\/tasks\/t$/, task],
  [/\/tasks\/?$/, { items: [task], next_cursor: null }],
  [/\/decisions\/?$/, { decisions: [decision], ai_off: false }],
  [/\/context/, { entries: [{ id: 'e1', section: 'brief', versions: [{ text: 'Intro a point', by_name: 'Hana', at: '2026-12-01T00:00:00Z' }], used_by: [] }], can_edit: true, rules: { access: 'everyone', guests: 0, ai: 'on', audio_delete_days: 30, remote: false, line: '' } }],
  [/\/asks/, { ai: 'on', questions: [{ id: 'q1', question: 'Who owns billing?', at: '2026-12-01T10:00:00Z', state: 'answered', sources: 2, kind: 'answer', sent_by: null }] }],
  [/\/insights/, { problems: [], improvements: [], due: [] }],
  [/\/objectives/, progress],
  [/\/portfolio/, { ...progress, projects: [project], on_track: 0, results: 1, sum: { projects: 1, value: 0, cost: 0, roi: null } }],
  [/\/projects\/p1\/activity$/, { events: [{ details: [], at: '2026-12-14T09:00:00Z', text: 'Priya moved the date', link: null, actor_id: 'u1', by: 'Priya Nair', ai: false, decision: false }] }],
  [/\/notes/, { notes: [{ id: 'n1', title: 'Weekly sync', type: 'meeting', project_id: 'p1', created_at: '2026-12-01T10:00:00Z', state: 'ready', created_by: 'u1', people: 2, seconds: 600 }], next_cursor: null, items: [] }],
]

function install() {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method !== 'GET') return Response.json({ ok: true })
    const answer = () => mode === 500 ? Response.json({ error: 'no' }, { status: 500 }) : Response.json(bodies.find(([path]) => path.test(url.pathname))?.[1] ?? { items: [], next_cursor: null })
    if (mode === 'hold' || late?.test(url.pathname)) return new Promise<Response>((resolve) => { held.push(() => resolve(answer())) })
    return answer()
  }) as unknown as typeof fetch
}

const pages: { name: string; path: string; route: string; element: ReactElement; rich: string | RegExp }[] = [
  { name: 'Work list', path: '/projects/p1/work', route: '/projects/:projectId/work', element: <WorkPage />, rich: 'Old' },
  { name: 'Work board', path: '/projects/p1/work?view=board', route: '/projects/:projectId/work', element: <WorkPage />, rich: 'Old' },
  { name: 'Work timeline', path: '/projects/p1/work?view=timeline', route: '/projects/:projectId/work', element: <WorkPage />, rich: 'Old' },
  { name: 'Task page', path: '/work/p1/t', route: '/work/:projectId/:taskId', element: <ItemPage />, rich: 'Open' },
  { name: 'Task panel', path: '/work/p1/t', route: '/work/:projectId/:taskId', element: <ItemPage panel={{ taskId: 't', onClose: () => {}, onMove: () => {} }} />, rich: 'Open full page' },
  { name: 'Projects', path: '/projects', route: '/projects', element: <ProjectsPage />, rich: /Meridian patient portal/ },
  { name: 'Objectives', path: '/objectives?period=2026-Q4', route: '/objectives', element: <ObjectivesPage />, rich: 'Grow client income' },
  { name: 'Home', path: '/projects/p1/home', route: '/projects/:projectId/home', element: <HomePage />, rich: 'Online booking' },
  { name: 'Roadmap', path: '/projects/p1/roadmap', route: '/projects/:projectId/roadmap', element: <RoadmapPage />, rich: 'Design' },
  { name: 'Decisions', path: '/projects/p1/decisions', route: '/projects/:projectId/decisions', element: <DecisionsPage />, rich: 'Upload moves to phase 2' },
  { name: 'Context', path: '/projects/p1/context', route: '/projects/:projectId/context', element: <ContextPage />, rich: /a point/ },
  { name: 'Ask', path: '/projects/p1/ask', route: '/projects/:projectId/ask', element: <AskPage />, rich: 'Who owns billing?' },
  { name: 'Notes', path: '/notes', route: '/notes', element: <NotesPage />, rich: 'Weekly sync' },
  { name: 'Activity', path: '/projects/p1/activity', route: '/projects/:projectId/activity', element: <ActivityPage />, rich: 'Priya moved the date' },
]

for (const page of pages) {
  test(`${page.name}: loading, data, error and data again keep the hook count`, async () => {
    const errors: unknown[] = []
    const log = console.error
    console.error = (...args: unknown[]) => { errors.push(args[0]); log(...args) }
    try {
      mode = 'hold'
      held.length = 0
      install()
      const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
      renderWithWorkspace(<ShortcutProvider><Routes><Route path={page.route} element={page.element} /></Routes></ShortcutProvider>, { path: page.path, client })
      await new Promise((resolve) => setTimeout(resolve, 50))
      mode = 'ok'
      for (let round = 0; round < 3; round += 1) { held.splice(0).forEach((release) => release()); await new Promise((resolve) => setTimeout(resolve, 30)) }
      const seen = () => screen.queryAllByText(page.rich).length > 0 || screen.queryAllByRole('button', { name: page.rich }).length > 0 || screen.queryAllByLabelText('Title').length > 0
      await waitFor(() => expect(seen()).toBe(true), { timeout: 15000 })
      mode = 500
      await client.invalidateQueries()
      await waitFor(() => expect(client.isFetching()).toBe(0), { timeout: 15000 })
      mode = 'ok'
      await client.invalidateQueries()
      await waitFor(() => expect(seen()).toBe(true), { timeout: 15000 })
      expect(errors.filter((error) => /more hooks|fewer hooks|Rendered (more|fewer)|change in the order of Hooks|Minified React error #31[0-1]/.test(String(error)))).toEqual([])
    } finally { console.error = log }
  }, 90_000)
}

test('Home: the portfolio arriving after the page keeps the hook count', async () => {
  const errors: unknown[] = []
  const log = console.error
  console.error = (...args: unknown[]) => {
    errors.push(args[0])
    log(...args)
  }
  try {
    mode = 'ok'
    late = /portfolio/
    held.length = 0
    install()
    const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
    renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes></ShortcutProvider>, { path: '/projects/p1/home', client })
    await waitFor(() => expect(screen.queryAllByText('Online booking').length).toBeGreaterThan(0), { timeout: 15000 })
    expect(screen.queryByText('Final finding')).toBeNull()
    late = undefined
    held.splice(0).forEach((release) => release())
    await waitFor(() => expect(screen.queryByText('Final finding')).not.toBeNull(), { timeout: 15000 })
    expect(errors.filter((error) => /more hooks|fewer hooks|Rendered (more|fewer)|change in the order of Hooks|Minified React error #31[0-1]/.test(String(error)))).toEqual([])
  } finally {
    late = undefined
    console.error = log
  }
}, 60_000)
