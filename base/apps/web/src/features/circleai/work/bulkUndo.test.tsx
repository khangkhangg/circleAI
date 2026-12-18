import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { WorkPage } from './WorkPage'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = originalFetch })

const base = { project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', description_json: null, collab_epoch: 'e1', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [], label_ids: [], priority: 'low', position: 1, created_at: '2026-12-14T09:00:00Z', updated_at: '2026-12-14T09:00:00Z' }
type Sent = { method: string; url: string; body: Record<string, unknown> }

// A server that bumps the version on every write and answers 409 to a stale expected_version
function server(failUndo?: 409 | 500, milestones = false) {
  const rows = new Map(['a', 'b'].map((id, index) => [id, { ...base, id, title: id.toUpperCase(), number: index + 1, status_id: 'bl', version: 1 }]))
  const sent: Sent[] = []
  const json = (body: unknown, status = 200) => Response.json(body, { status })
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method === 'GET') {
      if (/\/statuses/.test(url)) return json({ items: [{ id: 'bl', name: 'Backlog', category: 'backlog' }, { id: 'open', name: 'Todo', category: 'unstarted' }] })
      if (/\/tasks\/?(\?|$)/.test(url)) return json({ items: [...rows.values()], next_cursor: null })
      if (/\/members\/?(\?|$)/.test(url)) return json({ items: [{ user_id: 'u1', id: 'm1', display_name: 'Maya Okafor', email: 'maya@example.com', role: 'member', avatar_url: null, version: 1, can_change_role: false, can_remove: false, can_transfer_ownership: false }], next_cursor: null })
      if (/\/labels/.test(url)) return json({ items: [{ id: 'l1', project_id: 'p1', name: 'Bug', color: 'red', version: 1 }, { id: 'l2', project_id: 'p2', name: 'Other project label', color: 'blue', version: 1 }], next_cursor: null })
      if (/\/milestones/.test(url)) return json({ items: milestones ? [{ id: 'ms1', project_id: 'p1', name: 'Beta', due_date: null, position: 1, version: 1 }] : [], next_cursor: null })
      if (/\/features/.test(url)) return json({ features: [] })
      return json({ items: [], next_cursor: null })
    }
    const body = JSON.parse(String(init?.body ?? (input instanceof Request ? await input.clone().text() : '{}')) || '{}')
    sent.push({ method, url, body })
    if (url.endsWith('/tasks/bulk')) {
      const items = (body.updates as { id: string; expected_version: number }[]).map((update) => {
        const row = rows.get(update.id)!
        Object.assign(row, update, { version: row.version + 1 })
        return { ...row }
      })
      return json({ items, next_cursor: null })
    }
    const row = rows.get(url.split('/tasks/')[1]!.split(/[/?]/)[0]!)!
    if (failUndo === 500) return json({ type: 'about:blank', title: 'Server error', status: 500, code: 'internal' }, 500)
    if (failUndo === 409 || body.expected_version !== row.version) return json({ type: 'about:blank', title: 'Conflict', status: 409, code: 'task_conflict' }, 409)
    Object.assign(row, body, { version: row.version + 1 })
    return json({ ...row })
  }) as unknown as typeof fetch
  return { rows, sent }
}

async function bulkChange(item: RegExp, verb = /Status/) {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Select' }, { timeout: 15000 }))
  // with a milestone the unplanned tasks sit in a folded group
  const folded = (await screen.findAllByRole('button', { name: /No milestone/ }, { timeout: 4000 }).catch(() => []))[0]
  if (folded?.getAttribute('aria-expanded') === 'false') await user.click(folded)
  await user.click(await screen.findByRole('checkbox', { name: /Select A/ }, { timeout: 15000 }))
  await user.click(screen.getByRole('checkbox', { name: /Select B/ }))
  const bar = await screen.findByRole('toolbar', { name: 'Selection' }, { timeout: 15000 })
  await user.click(within(bar).getByRole('button', { name: verb }))
  await user.click(await screen.findByRole('menuitem', { name: item }, { timeout: 15000 }))
  expect(await screen.findByText('Updated 2 tasks', {}, { timeout: 15000 })).toBeTruthy()
  return user
}

const mount = () => renderWithWorkspace(
  <ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>,
  { role: 'owner', path: '/projects/p1/work' },
)
const toasts = async () => (await import('sonner')).toast

test('Undo after a bulk status change sends the old status for each task with the new version', async () => {
  const { sent, rows } = server()
  mount()
  const user = await bulkChange(/^Todo$/)
  await user.click(await screen.findByRole('button', { name: 'Undo' }, { timeout: 15000 }))
  await waitFor(() => expect(sent.filter((call) => call.method === 'PATCH')).toHaveLength(2), { timeout: 15000 })
  const patches = sent.filter((call) => call.method === 'PATCH')
  expect(patches.map((call) => call.body.status_id)).toEqual(['bl', 'bl'])
  expect(patches.map((call) => call.body.expected_version)).toEqual([2, 2])
  await waitFor(() => expect([...rows.values()].map((row) => row.status_id)).toEqual(['bl', 'bl']))
  ;(await toasts()).dismiss()
}, 60_000)

test.each([409, 500] as const)('a failed Undo (%d) says so in plain words and never stays silent', async (code) => {
  server(code)
  mount()
  const user = await bulkChange(/^Todo$/)
  await user.click(await screen.findByRole('button', { name: 'Undo' }, { timeout: 15000 }))
  await waitFor(() => expect(document.body.textContent).toMatch(/Not saved|Changed by someone else|could not|try again/i), { timeout: 15000 })
  ;(await toasts()).dismiss()
}, 60_000)

test.each([
  [/Priority/, /^Urgent$/, 'priority', 'low'],
  [/Due/, /^Today$/, 'due_at', undefined],
] as const)('Undo after a bulk %s change sends the old value with the new version', async (verb, item, field, old) => {
  const { sent } = server()
  mount()
  const user = await bulkChange(item, verb)
  await user.click(await screen.findByRole('button', { name: 'Undo' }, { timeout: 15000 }))
  await waitFor(() => expect(sent.filter((call) => call.method === 'PATCH')).toHaveLength(2), { timeout: 15000 })
  const patches = sent.filter((call) => call.method === 'PATCH')
  expect(patches.map((call) => call.body.expected_version)).toEqual([2, 2])
  expect(patches.map((call) => call.body[field] ?? null)).toEqual([old ?? null, old ?? null])
  ;(await toasts()).dismiss()
}, 60_000)

test.each([
  [/Owner/, /Maya Okafor/, 'assignee_ids', []],
  [/Milestone/, /^Beta$/, 'milestone_id', null],
  [/Labels/, /^Bug$/, 'label_ids', []],
] as const)('Undo after a %s change sends the old value with the newest version', async (verb, item, field, old) => {
  const { sent } = server(undefined, field === 'milestone_id')
  mount()
  const user = await bulkChange(item, verb)
  await user.click(await screen.findByRole('button', { name: 'Undo' }, { timeout: 15000 }))
  const writesOf = () => sent.filter((call) => call.method === 'PATCH' && field in call.body)
  await waitFor(() => expect(writesOf().length).toBeGreaterThanOrEqual(2), { timeout: 15000 })
  const undone = writesOf().filter((call) => call.body.expected_version === 2)
  expect(undone.map((call) => call.body[field])).toEqual([old, old])
  ;(await toasts()).dismiss()
}, 60_000)

test('the bulk Labels menu lists only the labels of the project the tasks are in', async () => {
  server()
  mount()
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Select' }, { timeout: 15000 }))
  await user.click(await screen.findByRole('checkbox', { name: /Select A/ }, { timeout: 15000 }))
  const bar = await screen.findByRole('toolbar', { name: 'Selection' }, { timeout: 15000 })
  await user.click(within(bar).getByRole('button', { name: /Labels/ }))
  expect(await screen.findByRole('menuitem', { name: 'Bug' }, { timeout: 15000 })).toBeTruthy()
  expect(screen.queryByRole('menuitem', { name: 'Other project label' })).toBeNull()
})
