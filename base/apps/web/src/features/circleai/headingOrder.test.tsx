import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import type { ReactElement } from 'react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { InboxPage } from './inbox/InboxPage'
import { ObjectivesPage } from './planning/ObjectivesPage'
import { ProjectsPage } from './planning/ProjectsPage'
import { TemplatesPage } from './templates/TemplatesPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

const person = { id: 'u', name: 'Maya' }
const row = { id: 'p', name: 'Portal', rank: 1, done: 3, total: 5, finished: false, state: 'at_risk', reason: '', due: null, days: null, lead: person, serves: [], hidden_objective: false, feeds: [], money: false, value: 0, cost: 0, why: null, roi: null, typed_by: null, typed_at: null, can_value: false, mine: true, start: null, milestones: [] }
const portfolio = { period: '2026-Q4', days_left: 10, starts_in: 0, can_rank: true, projects: [row], objectives: [{ id: 'o', name: 'Launch', project_ids: ['p'], on_track: 0, results: 0 }], on_track: 0, results: 0, members: [], sum: { projects: 1, value: 0, cost: 0, roi: null } }
const result = (n: number) => ({ id: `kr${n}`, name: `Result ${n}`, how: 'number', start: 0, target: 6, actual: n, state: 'on_track', percent: 50, expected: null, due: null, direction: 'up', project_id: null, history: [], owner: person, typed: false, typed_by: null, typed_at: null, unit: null })
const objectives = { period: '2026-Q4', ended: false, end: '2026-12-31', closed: null, can_edit: true, starts_in: 0, days_left: 0, gone: 100, projects: [], members: [], objectives: [{ id: 'o', name: 'Grow', visible: 'everyone', on_track: 0, project_ids: [], owner: person, key_results: [1, 2].map(result) }] }
const own = { id: 't1', kind: 'task', name: 'Our bug', scope: 'me', project_id: null, maker_name: 'Hana', changed_by: 'Hana', changed_at: '2026-12-01T00:00:00Z', headings: [], tasks: [], can_edit: true }

const routes: [RegExp, unknown][] = [
  [/\/inbox$/, { waiting: [], applied: [], declined: [], unnamed: [] }],
  [/\/insights/, { problems: [], improvements: [], due: [] }],
  [/\/portfolio/, portfolio],
  [/\/objectives\?/, objectives],
  [/\/presets/, { presets: [] }],
  [/\/templates$/, { templates: [own], presets: [], items: [] }],
]

function show(page: ReactElement, path: string) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    return Response.json(routes.find(([pattern]) => pattern.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(page, { path })
}

/** C26: no heading level is skipped by more than one on the way down. */
const levels = () => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((node) => Number(node.tagName[1]))
const skips = (list: number[]) => list.filter((level, at) => at > 0 && level - list[at - 1]! > 1)

const pages: [string, ReactElement, string, string][] = [
  ['Inbox', <InboxPage key="inbox-inboxpage" />, '/inbox', '.'],
  ['Objectives', <ObjectivesPage key="objectives-objectivespage" />, '/objectives?period=2026-Q4', 'Grow'],
  ['Projects', <ProjectsPage key="projects-projectspage" />, '/projects', 'Portal'],
  ['Templates', <TemplatesPage key="templates-templatespage" />, '/templates', 'Our bug'],
]

for (const [name, page, path, wait] of pages) {
  test(`${name} skips no heading level`, async () => {
    show(page, path)
    await waitFor(() => expect(screen.getAllByText(new RegExp(wait)).length).toBeGreaterThan(0))
    expect(levels().length).toBeGreaterThan(0)
    expect(skips(levels())).toEqual([])
  })
}
