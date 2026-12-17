import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const milestone = { id: 'm1', name: 'Launch', target_at: '2026-12-31', project_id: 'p1', position: 1, version: 1 }
const done = { id: 't1', title: 'PW sim Build the thing', status_id: 'done', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: 'm1', assignee_ids: ['u1'], description: '', description_json: null, collab_epoch: 'e1', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'low', number: 1, position: 1, created_at: '2026-12-01T09:00:00Z', updated_at: '2026-12-16T09:00:00Z' }

test('Decision and Task done rows share one set of columns, one title x and one person cell', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (/\/notes/.test(url)) return Response.json({ notes: [{ id: 'n1', type: 'meeting', state: 'done', created_at: '2026-12-10T09:00:00Z', title: 'Weekly' }] })
    if (/\/decisions/.test(url)) return Response.json({ decisions: [{ id: 'd1', title: 'Use Postgres', by: 'Maya Okafor', at: '2026-12-12T09:00:00Z' }] })
    if (/\/statuses/.test(url)) return Response.json({ items: [{ id: 'done', name: 'Done', category: 'completed' }, { id: 'open', name: 'Todo', category: 'unstarted' }] })
    if (/\/milestones/.test(url)) return Response.json({ items: [milestone], next_cursor: null })
    if (/\/tasks\/?(\?|$)/.test(url)) return Response.json({ items: [done], next_cursor: null })
    if (/\/members\/?(\?|$)/.test(url)) return Response.json({ items: [{ user_id: 'u1', id: 'm1', display_name: 'Maya Okafor', email: 'maya@example.com', role: 'member', avatar_url: null, version: 1, can_change_role: false, can_remove: false, can_transfer_ownership: false }], next_cursor: null })
    return Response.json({ items: [], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { role: 'owner', path: '/projects/p1/home' })
  const decision = (await screen.findByText('Use Postgres', {}, { timeout: 15000 })).closest('a')!
  const task = screen.getByText('PW sim Build the thing').closest('button')!
  expect(decision.className).toBe(task.className.replace(' text-left', ''))
  for (const title of [screen.getByText('Use Postgres'), screen.getByText('PW sim Build the thing')]) expect(title.className).toContain('line-clamp-2')
  for (const type of [screen.getByText('Decision'), screen.getByText('Task done')]) expect(type.className).toContain('w-20')
  expect(decision.querySelector('[role="img"]')).not.toBeNull()
  expect(task.querySelector('[role="img"]')).not.toBeNull()
}, 60_000)

test('with no milestone Home still shows Scope and the project title, and the empty state sits where Milestones was', async () => {
  globalThis.fetch = (async () => Response.json({ items: [], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { role: 'owner', path: '/projects/p1/home' })
  expect(await screen.findByText('Add the milestones of this project', {}, { timeout: 15000 })).toBeTruthy()
  expect(screen.getByRole('region', { name: 'Scope' })).toBeTruthy()
  expect(screen.getByRole('heading', { level: 1 }).closest('div')!.className).toContain('flex-1')
}, 60_000)
