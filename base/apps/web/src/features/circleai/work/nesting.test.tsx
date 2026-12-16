import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { WorkPage } from './WorkPage'
import { descendantCounts, nestRows } from './nest'

const originalFetch = globalThis.fetch
beforeEach(() => { localStorage.clear(); featureIds = [] })
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = originalFetch })

const task = (id: string, more: object = {}) => ({ id, title: id, status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: 'm1', assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'none', number: 1, position: 1, created_at: '2026-12-14T09:00:00Z', updated_at: '2026-12-14T09:00:00Z', ...more }) as unknown as TaskRecord

// plan > survey > doors, and a second child of plan that lives in another milestone
const tasks = [
  task('a', { title: 'Plan site', number: 1 }),
  task('b', { title: 'Survey', number: 2, parent_task_id: 'a', milestone_id: null }),
  task('c', { title: 'Measure doors', number: 3, parent_task_id: 'b', milestone_id: null }),
  task('d', { title: 'Design sketch', number: 4, parent_task_id: 'a', milestone_id: 'm2' }),
]

let featureIds: string[] = []

function open(path = '/projects/p1/work') {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const routes: [RegExp, unknown][] = [
      [/\/milestones/, { items: [{ id: 'm1', name: 'Discovery', target_at: null, project_id: 'p1', position: 1, version: 1 }, { id: 'm2', name: 'Design', target_at: null, project_id: 'p1', position: 2, version: 1 }], next_cursor: null }],
      [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }] }],
      [/\/features$/, { features: featureIds }], [/\/tasks\?/, { items: tasks, next_cursor: null }],
    ]
    return Response.json(routes.find(([pattern]) => pattern.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { path })
}
const rowOf = (id: string) => document.querySelector<HTMLElement>(`[data-task-id="${id}"]`)

test('nestRows nests at any depth, flattens past three levels and hides a folded subtree', () => {
  const chain = ['a', 'b', 'c', 'd', 'e'].map((id, index, ids) => task(id, { parent_task_id: ids[index - 1] ?? null }))
  expect(nestRows(chain, chain, new Set()).map((row) => row.depth)).toEqual([0, 1, 2, 2, 2])
  expect(nestRows(chain, chain, new Set(['b'])).map((row) => row.task.id)).toEqual(['a', 'b'])
  expect(descendantCounts(chain, (item) => item.id === 'e').get('a')).toEqual({ done: 1, total: 4 })
})

test('a child whose parent is not in the list is a root with a parent, except under its own feature', () => {
  const list = [tasks[3]]
  expect(nestRows(list, tasks, new Set())[0].parent?.id).toBe('a')
  expect(nestRows(list, tasks, new Set(), 'a')[0].parent).toBeUndefined()
})

test('the Work list nests three levels, 16 px each, and counts every level below', async () => {
  open()
  await screen.findByText('Plan site')
  expect(rowOf('a')!.querySelector('.pl-4, .pl-8')).toBeNull()
  expect(rowOf('b')!.querySelector('.pl-4')).toBeTruthy()
  expect(rowOf('c')!.querySelector('.pl-8')).toBeTruthy()
  expect(rowOf('a')!.textContent).toContain('0 of 3 sub-tasks')
  expect(rowOf('b')!.textContent).toContain('0 of 1 sub-tasks')
})

test('a sub-task in another milestone is not nested and names its parent', async () => {
  open()
  await screen.findByText('Plan site')
  await userEvent.click(screen.getAllByRole('button', { name: /Design/ }).find((button) => button.hasAttribute('aria-expanded'))!)
  await screen.findByText('Design sketch')
  expect(rowOf('d')!.textContent).toContain('TASK-1 Plan site')
  expect(rowOf('d')!.querySelector('.pl-4')).toBeNull()
  expect(rowOf('d')!.querySelector('button[data-fold]')).toBeNull()
  expect(rowOf('b')!.textContent).not.toContain('TASK-1 Plan site')
})

test('a fold hides the sub-tasks, is kept per project, and Left and Right keys fold and unfold the focused row', async () => {
  const user = userEvent.setup()
  open()
  await screen.findByText('Plan site')
  await user.click(await screen.findByRole('button', { name: 'Collapse Plan site' }))
  expect(rowOf('b')).toBeNull()
  expect(JSON.parse(localStorage.getItem('circleai.work.folded.p1')!)).toEqual(['a'])
  cleanup()
  open()
  await screen.findByText('Plan site')
  expect(rowOf('b')).toBeNull()
  rowOf('a')!.focus()
  await user.keyboard('{ArrowRight}')
  await waitFor(() => expect(rowOf('b')).toBeTruthy())
  await user.keyboard('{ArrowLeft}')
  await waitFor(() => expect(rowOf('b')).toBeNull())
})

test('a feature row folds with Collapse and Expand names and keeps its state after a reload', async () => {
  featureIds = ['a']
  const user = userEvent.setup()
  open()
  await user.click(await screen.findByRole('button', { name: 'Expand Plan site' }))
  await screen.findByText('Survey')
  expect(JSON.parse(localStorage.getItem('circleai.work.toggled.p1')!)).toEqual(['a'])
  cleanup()
  open()
  await screen.findByRole('button', { name: 'Collapse Plan site' })
  expect(await screen.findByText('Survey')).toBeTruthy()
  expect(screen.queryByRole('button', { name: /^(Close|Open) Plan site$/ })).toBeNull()
})
