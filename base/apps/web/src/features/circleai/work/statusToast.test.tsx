import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { WorkPage } from './WorkPage'

const originalFetch = globalThis.fetch
beforeEach(() => localStorage.clear())
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = originalFetch })

const task = { id: 'a', title: 'Plan site', status_id: 'open', project_id: 'p1', parent_task_id: null, milestone_id: 'm1', assignee_ids: [], description: '', blocked: false, number: 1, version: 1 }
const routes: [RegExp, unknown][] = [
  [/\/milestones/, { items: [{ id: 'm1', name: 'Design', target_at: null, project_id: 'p1', position: 1, version: 1 }], next_cursor: null }],
  [/\/statuses/, { items: [{ id: 'open', name: 'Todo', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }] }],
  [/\/features$/, { features: [] }],
  [/\/tasks\?/, { items: [task], next_cursor: null }],
]

test('a status change that the server refuses reverts the status and shows one toast with Retry', async () => {
  const { toast } = await import('sonner')
  const calls: [unknown, { action?: { label: string } } | undefined][] = []
  const original = toast.error
  toast.error = ((message: unknown, options?: { action?: { label: string } }) => { calls.push([message, options]); return 1 }) as typeof toast.error
  try {
    const base = globalThis.fetch
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
      if (method === 'PATCH') return new Response('{}', { status: 500, headers: { 'content-type': 'application/json' } })
      return Response.json(routes.find(([pattern]) => pattern.test(url))?.[1] ?? { items: [], next_cursor: null })
    }) as typeof fetch
    void base
    renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { path: '/projects/p1/work' })
    await userEvent.click(await screen.findByRole('button', { name: 'Status: Todo' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Done' }))
    await waitFor(() => expect(calls.length).toBeGreaterThan(0))
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(calls).toHaveLength(1)
    expect(calls[0]![0]).toBe('Could not save. The server answered 500.')
    expect(calls[0]![1]?.action?.label).toBe('Retry')
    expect(screen.getByRole('button', { name: 'Status: Todo' })).toBeTruthy()
  } finally {
    toast.error = original
  }
})
