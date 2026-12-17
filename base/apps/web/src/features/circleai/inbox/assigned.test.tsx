import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { InboxPage } from './InboxPage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const notice = (extra: object) => ({ id: 'n1', actor_user_id: 'u2', created_at: '2026-12-10T09:00:00Z', read_at: null, task_id: 't1', ...extra })

const task = { id: 't1', title: 'Fix the invoice', status_id: 'open', version: 1, project_id: 'p1', assignee_ids: ['u1'], created_at: '2026-12-10T09:00:00Z', updated_at: '2026-12-10T09:00:00Z', number: 1 }

function open(items: object[], notices: object[] = [], path = '/inbox?tab=assigned') {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (method === 'POST') calls.push(new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x').pathname)
    if (/\/notifications\/?$/.test(url.pathname)) return Response.json({ items, next_cursor: null })
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u1', name: 'Maya Okafor', email: 'maya@x.io' })
    if (/\/members\/?$/.test(url.pathname)) return Response.json({ items: [{ id: 'm2', user_id: 'u2', display_name: 'Daniel Reyes', email: 'd@x.io', role: 'member', avatar_url: null, version: 1, can_change_role: false, can_remove: false, can_transfer_ownership: false }], next_cursor: null })
    if (/\/tasks\/t1$/.test(url.pathname)) return Response.json({ ...task, description: '', blocked: false, sub_issue_count: 0, field_values: [], labels: [], parent_task_id: null, milestone_id: null })
    if (/\/tasks\/?$/.test(url.pathname)) return Response.json({ items: [task], next_cursor: null })
    if (/\/inbox$/.test(url.pathname)) return Response.json({ waiting: [], applied: [], declined: [], unnamed: [], proposal_notices: notices })
    return Response.json({ items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<InboxPage />, { path })
  return calls
}

test('the Assigned tab lists tasks assigned to you with who assigned them, the task title and an unread dot', async () => {
  open([notice({ kind: 'task_assigned' }), notice({ id: 'n2', kind: 'comment_mentioned' })])
  const tab = await screen.findByRole('tab', { name: /Assigned/ })
  expect(tab.textContent).toContain('1')
  fireEvent.click(tab)
  expect(await screen.findByText('You were assigned a task')).toBeTruthy()
  expect(await screen.findByText('Daniel Reyes assigned you "Fix the invoice".')).toBeTruthy()
  expect(screen.getAllByLabelText('Unread')).toHaveLength(1)
  expect(screen.queryByText('You were mentioned in a comment')).toBeNull()
}, 30_000)

test('a mention of a task comment names the task', async () => {
  open([notice({ kind: 'comment_mentioned', actor_user_id: 'u2', task_title: 'Fix the invoice' })])
  fireEvent.click(await screen.findByRole('tab', { name: /Mentions/ }))
  expect(await screen.findByText('Someone mentioned you in a comment on "Fix the invoice".')).toBeTruthy()
}, 30_000)

test('the Assigned tab says so when nothing is assigned', async () => {
  open([])
  fireEvent.click(await screen.findByRole('tab', { name: /Assigned/ }))
  expect(await screen.findByText('Nothing is assigned to you.')).toBeTruthy()
}, 30_000)

test('a comment on your task shows in Mentions with the actor and the task title', async () => {
  open([notice({ kind: 'task_commented' })], [], '/inbox?tab=mentions')
  expect(await screen.findByText('Daniel Reyes commented on a task')).toBeTruthy()
  expect(await screen.findByText('"Fix the invoice"')).toBeTruthy()
}, 30_000)

test('proposal notices show quietly at the top of To decide and are marked read once', async () => {
  const calls = open([], [{ kind: 'proposals_waiting', note_id: 'n7', title: 'Weekly sync', count: 3, at: '2026-12-10T09:00:00Z' }], '/inbox')
  expect(await screen.findByText('3 proposals from Weekly sync need your review')).toBeTruthy()
  await waitFor(() => expect(calls.filter((call) => call.endsWith('/inbox/notices/read'))).toHaveLength(1))
  expect((await screen.findByRole('tab', { name: /To decide/ })).textContent).toContain('1')
}, 30_000)

test('a comment row quotes the excerpt under the title, and a server task_title wins over the lookup', async () => {
  open([notice({ kind: 'task_commented', task_title: 'Pay the invoice', comment_excerpt: 'Please check the totals' })], [], '/inbox?tab=mentions')
  expect(await screen.findByText('"Pay the invoice"')).toBeTruthy()
  expect((await screen.findByText(/Please check the totals/)).textContent).toContain('\u201c')
}, 30_000)
