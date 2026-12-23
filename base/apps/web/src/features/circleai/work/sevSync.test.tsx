import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { ItemPage } from './ItemPage'

/** RF03: opening a Bug task whose Sev label and Severity field disagree syncs the label once, quietly, with this project's labels only. */
const original = globalThis.fetch
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = original })

const NOW = new Date().toISOString()
const label = (id: string, name: string, project_id: string) => ({ id, name, color: '#888', project_id, version: 1, workspace_id: 'w1' })
const field = { id: 'f1', name: 'Severity', kind: 'select', can_manage: false, options: [{ id: 'o1', name: 'Sev1' }, { id: 'o3', name: 'Sev3' }] }
const task = { id: 't', title: 'Bug two', status_id: 'open', version: 1, project_id: 'p1', parent_task_id: null, milestone_id: null, assignee_ids: [], description: '', blocked: false, sub_issue_count: 0, sub_issue_closed_count: 0, field_values: [{ field_id: 'f1', value: 'o3' }], label_ids: ['lbug', 'ls1'], priority: 'none', position: 1, created_at: NOW, updated_at: NOW }

function run(patchStatus: number) {
  const patches: Array<Record<string, unknown>> = []
  const routes: [RegExp, unknown][] = [
    [/\/(relations|attachments)$/, []], [/\/proof$/, { proposal: null }], [/\/requirements\/?/, { links: [], declined: [], meetings: [] }], [/\/features$/, { features: [] }],
    [/\/statuses\/?/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }], next_cursor: null }],
    [/\/members\/?/, { items: [], next_cursor: null }],
    // the other project's Sev3 comes first: the old code picked it and the server refused it
    [/\/labels\/?$/, { items: [label('xs3', 'Sev3', 'p2'), label('lbug', 'Bug', 'p1'), label('ls1', 'Sev1', 'p1'), label('lbl', 'Backlog', 'p1'), label('ls3', 'Sev3', 'p1')], next_cursor: null }],
    [/\/fields\/?$/, { items: [field] }],
  ]
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method === 'PATCH') {
      patches.push(JSON.parse(input instanceof Request ? await input.clone().text() : String(init?.body)))
      return Response.json(patchStatus === 200 ? { ...task, version: 2 } : { error: 'Invalid label_ids' }, { status: patchStatus })
    }
    if (/\/tasks\/[^/]+\/fields$/.test(url.pathname)) return Response.json({ items: task.field_values })
    if (/\/tasks\/?$/.test(url.pathname)) return Response.json({ items: [task], next_cursor: null })
    if (/\/tasks\/[^/]+$/.test(url.pathname)) return Response.json(task)
    return Response.json(routes.find(([pattern]) => pattern.test(url.pathname))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/work/:projectId/:taskId" element={<ItemPage />} /></Routes></ShortcutProvider>, { path: '/work/p1/t' })
  return patches
}

async function watchToasts(body: () => Promise<void>) {
  const { toast } = await import('sonner')
  const calls: unknown[] = []
  const saved = toast.error
  toast.error = ((message: unknown) => { calls.push(message); return 1 }) as typeof toast.error
  try { await body() } finally { toast.error = saved }
  return calls
}

test('a Sev label that disagrees with the Severity field is fixed with one valid PATCH and no toast', async () => {
  const toasts = await watchToasts(async () => {
    const patches = run(200)
    await waitFor(() => expect(patches.length).toBeGreaterThan(0), { timeout: 15000 })
    await new Promise((resolve) => setTimeout(resolve, 300))
    expect(patches).toHaveLength(1)
    // this project's labels only, no duplicates, the field's Sev3 replaces Sev1
    expect(patches[0]!.label_ids).toEqual(['lbug', 'ls3'])
  })
  expect(toasts).toEqual([])
})

test('a refused label sync stays silent', async () => {
  const toasts = await watchToasts(async () => {
    const patches = run(422)
    await waitFor(() => expect(patches.length).toBeGreaterThan(0), { timeout: 15000 })
    await new Promise((resolve) => setTimeout(resolve, 300))
  })
  expect(toasts).toEqual([])
}, 60_000)

test('the chip row under the title shows severity, status and labels as chips', async () => {
  run(200)
  const row = await screen.findByLabelText('Task summary', {}, { timeout: 15000 })
  expect(row.textContent).toContain('Sev3')
  expect(row.textContent).toContain('Todo')
  expect(row.textContent).toContain('Bug')
  expect(row.textContent).not.toContain('Sev1')
    expect(row.textContent).not.toContain('Backlog') // a label the task does not carry
}, 60_000)
