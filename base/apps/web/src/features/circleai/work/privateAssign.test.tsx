import { afterEach, beforeEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ShortcutProvider } from '@/shortcuts/ShortcutProvider'
import { WorkPage } from './WorkPage'

const originalFetch = globalThis.fetch
beforeEach(() => localStorage.clear())
afterEach(() => { cleanup(); document.body.replaceChildren(); globalThis.fetch = originalFetch })

const member = (user_id: string, display_name: string, role = 'member') => ({ user_id, display_name, email: `${user_id}@example.com`, role, avatar_url: null, version: 1, can_change_role: false, can_remove: false, can_transfer_ownership: false })
const page = (items: unknown[]) => ({ items, next_cursor: null })

// Maya holds the card; Tom is not on the project; Ada is an admin; Zed is on the project.
function start(opts: { isPrivate: boolean; members: 'ok' | 'fail'; patch?: number }) {
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const json = (body: unknown, status = 200) => Response.json(body, { status })
    if (init?.method === 'PATCH' || (input as Request).method === 'PATCH') return opts.patch ? new Response(JSON.stringify({ type: 'about:blank', title: 'Invalid', status: opts.patch, detail: 'assignee_ids is invalid', code: 'validation_failed' }), { status: opts.patch, headers: { 'content-type': 'application/problem+json' } }) : json({ id: 'a', assignee_ids: ['u4'], version: 2 })
    if (/\/auth\/me/.test(url)) return json({ user_id: 'u1', display_name: 'Maya Okafor' })
    if (/\/projects\/p1\/members/.test(url)) return opts.members === 'ok' ? json([{ user_id: 'u1' }, { user_id: 'u4' }]) : json({}, 500)
    if (/\/projects(\?|$)/.test(url)) return json(page([{ id: 'p1', name: 'Plans', private: opts.isPrivate, version: 1 }]))
    if (/\/statuses/.test(url)) return json(page([{ id: 'open', name: 'Todo', category: 'unstarted', version: 1 }]))
    if (/\/members/.test(url)) return json(page([member('u1', 'Maya Okafor'), member('u2', 'Tom Silva'), member('u3', 'Ada Lee', 'admin'), member('u4', 'Zed Park')]))
    if (/\/tasks\?/.test(url)) return json(page([{ id: 'a', title: 'Mine task', status_id: 'open', assignee_ids: ['u1'], project_id: 'p1', parent_task_id: null, milestone_id: null, description: '', blocked: false, number: 1, version: 1 }]))
    return json(page([]))
  }) as typeof fetch
  renderWithWorkspace(<ShortcutProvider><Routes><Route path="/projects/:projectId/work" element={<WorkPage />} /></Routes></ShortcutProvider>, { role: 'owner', path: '/projects/p1/work?view=board' })
}

async function names() {
  await userEvent.click(await screen.findByRole('button', { name: /^Owner: Maya/ }))
  await screen.findByRole('option', { name: /Maya/ })
  return ['Tom', 'Ada', 'Zed'].filter((name) => screen.queryByRole('option', { name: new RegExp(name) }))
}

test('a private project lists its members, owners and admins, and keeps the card holder', async () => {
  start({ isPrivate: true, members: 'ok' })
  expect(await names()).toEqual(['Ada', 'Zed'])
})

test('a public project lists everyone', async () => {
  start({ isPrivate: false, members: 'ok' })
  expect(await names()).toEqual(['Tom', 'Ada', 'Zed'])
})

test('a private project whose members fail to load falls back to the whole workspace', async () => {
  start({ isPrivate: true, members: 'fail' })
  expect(await names()).toEqual(['Tom', 'Ada', 'Zed'])
})

test('a 422 on assignee_ids names the person and says to add them first', async () => {
  start({ isPrivate: false, members: 'ok', patch: 422 })
  await userEvent.click(await screen.findByRole('button', { name: /^Owner: Maya/ }))
  await userEvent.click(await screen.findByRole('option', { name: /Tom Silva/ }))
  await waitFor(() => expect(screen.getByText("Tom Silva can't see this project. Add them to the project first.")).toBeTruthy())
})
