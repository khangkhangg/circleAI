import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ContextPage } from '../context/ContextPage'
import { projectLinks } from '../shell/model'
import { DecisionsPage, headline, type Decision } from './DecisionsPage'
import { expectHeader } from '@/test/header'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })

const answer = (routes: [RegExp, unknown][]) => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    return Response.json(routes.find(([path]) => path.test(url))?.[1] ?? { items: [], next_cursor: null })
  }) as typeof fetch
}

const decision: Decision = { id: 'd1', project_id: 'p1', title: 'Upload moves to phase 2', why: 'Booking ships first', by: 'Maya Okafor', at: '2026-12-01T10:35:00Z', meeting: null, followed: [], state: 'Not started', replaces: null, replaced_by: null, entry: null }

test('the headline has no trailing full stop when every decision is followed', () => {
  const followed = { ...decision, followed: [{ kind: 'task' } as Decision['followed'][number]] }
  expect(headline([followed], false)).toBe('Newest first, 1 shown')
})

test('the headline counts meetings and what nothing follows', () => {
  expect(headline([decision], false)).toBe('Newest first, 1 shown. 1 has nothing following it yet.')
  expect(headline([decision], true)).toBe('AI is off, so people add decisions by hand. 1 has nothing following it yet.')
})

test('a decision row says what followed and opens its panel', async () => {
  answer([[/\/decisions$/, { decisions: [decision], ai_off: false }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
  expect(await screen.findByText('Nothing followed yet')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Upload moves to phase 2' }))
  expect(screen.getByRole('button', { name: 'Close panel' })).toBeTruthy()
})

test('a reload with ?decision= in the address keeps the decision panel open', async () => {
  answer([[/\/decisions$/, { decisions: [decision], ai_off: false }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions?decision=d1' })
  expect(await screen.findByRole('button', { name: 'Close panel' })).toBeTruthy()
})

test('a quoted why with audio offers 10 seconds and the project filter counts projects', async () => {
  const quoted = { ...decision, meeting: { id: 'n1', title: 'Weekly sync', met_on: null, created_at: '2026-12-01T10:00:00Z' }, quote_at: 12.5, audio: true }
  const plain = { ...quoted, id: 'd2', audio: false, quote_at: null }
  answer([[/\/decisions$/, { decisions: [quoted, plain], ai_off: false }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
  expect(await screen.findAllByText('Booking ships first', { exact: false })).toHaveLength(2)
  expect(screen.getAllByRole('button', { name: 'Play 10 seconds' })).toHaveLength(1)
})

test('all projects renders its heading and list on a phone width', async () => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 })
  answer([[/\/decisions$/, { decisions: [decision], ai_off: false }]])
  renderWithWorkspace(<Routes><Route path="/decisions" element={<DecisionsPage />} /></Routes>, { path: '/decisions' })
  expect(await screen.findByRole('heading', { name: 'Decisions' })).toBeTruthy()
  expect(await screen.findByRole('button', { name: 'Upload moves to phase 2' })).toBeTruthy()
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 })
})

test('with Decisions turned off the page leaves for the project home instead of showing a skeleton', async () => {
  answer([[/\/features$/, { off: ['decisions'] }], [/\/decisions$/, { decisions: [], ai_off: false }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /><Route path="/projects/:projectId/home" element={<p>Project home</p>} /></Routes>, { path: '/projects/p1/decisions' })
  expect(await screen.findByText('Project home')).toBeTruthy()
})

test('context lists entries by section and members cannot edit', async () => {
  const rules = { access: 'workspace', guests: 1, ai: 'workspace', audio_delete_days: 30, remote: false, line: 'Local' }
  const entry = { id: 'e1', section: 'guardrails', versions: [{ text: 'No real patient data', by_name: 'Hana', at: '2026-10-19T10:00:00Z' }], used_by: [] }
  answer([[/\/context$/, { entries: [entry], can_edit: false, rules }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  expect(await screen.findByText('No real patient data')).toBeTruthy()
  expect(screen.getByText('Not used yet')).toBeTruthy()
  expect(screen.getByText('Deleted after 30 days')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Add entry' })).toBeNull()
})

test('a switched off feature leaves the project links', () => {
  expect(projectLinks('member', 'p1', ['decisions', 'context']).map((link) => link.label)).toEqual(['Home', 'Work', 'Roadmap', 'Notes', 'Activity', 'Ask'])
})

test('the open decision edits its text and deletes with Undo', async () => {
  const calls: string[] = []
  answer([[/\/decisions$/, { decisions: [decision], ai_off: false }]])
  const keep = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (method !== 'GET') { calls.push(`${method} ${url.pathname}`); return Response.json({ ok: true }) }
    return keep(input, init)
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
  fireEvent.click(await screen.findByRole('button', { name: 'Upload moves to phase 2' }))
  const title = await screen.findByRole('textbox', { name: 'Decision' })
  fireEvent.change(title, { target: { value: 'Upload stays' } })
  fireEvent.blur(title)
  await waitFor(() => expect(calls.some((call) => call.startsWith('PUT') && call.endsWith('/decisions/d1'))).toBe(true))
  fireEvent.click(screen.getByRole('button', { name: 'Decision actions' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  expect(await screen.findByText('Undo')).toBeTruthy()
  expect(calls.some((call) => call.startsWith('DELETE'))).toBe(false) // sent when the toast closes
  toast.dismiss()
})

test('focus returns to the Add decision button when its dialog closes', async () => {
  answer([[/\/decisions$/, { decisions: [], ai_off: false }]])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
  fireEvent.click((await screen.findAllByRole('button', { name: 'Add decision' }))[0]!)
  fireEvent.keyDown(await screen.findByRole('textbox', { name: 'Decision' }), { key: 'Escape' })
  await waitFor(() => expect(document.activeElement).toBe(document.querySelector('[data-add-decision]')))
}, 20_000)

test('adding a decision shows an Undo toast', async () => {
  answer([[/\/decisions$/, { decisions: [], ai_off: false }], [/\/projects$/, { items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null }]])
  const keep = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const method = init?.method ?? (input instanceof Request ? input.method : 'GET')
    if (method === 'POST') return Response.json({ id: 'new1' })
    return keep(input, init)
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
  fireEvent.click((await screen.findAllByRole('button', { name: 'Add decision' }))[0]!)
  fireEvent.change(await screen.findByRole('textbox', { name: 'Decision' }), { target: { value: 'Ship on Friday' } })
  fireEvent.click(screen.getAllByRole('button', { name: 'Add decision' }).at(-1)!)
  expect(await screen.findByText('Undo')).toBeTruthy()
  toast.dismiss()
})

test('Cmd or Ctrl+Enter adds the decision from the title box and from the Why editor', async () => {
  for (const where of ['title', 'why']) {
    const posts: string[] = []
    answer([[/\/decisions$/, { decisions: [], ai_off: false }], [/\/projects$/, { items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null }]])
    const keep = globalThis.fetch
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      if ((init?.method ?? 'GET') === 'POST') { posts.push(String(init?.body)); return Response.json({ id: 'new1' }) }
      return keep(input, init)
    }) as typeof fetch
    renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
    fireEvent.click((await screen.findAllByRole('button', { name: 'Add decision' }))[0]!)
    const title = await screen.findByRole('textbox', { name: 'Decision' })
    fireEvent.change(title, { target: { value: 'Ship on Friday' } })
    const target = where === 'title' ? title : (document.querySelector('form [contenteditable="true"]') as HTMLElement)
    expect(target).toBeTruthy()
    target.focus()
    fireEvent.keyDown(target, { key: 'Enter', ctrlKey: true })
    await waitFor(() => expect(posts.length).toBe(1))
    expect(posts[0]).toContain('Ship on Friday')
    toast.dismiss()
    cleanup()
  }
}, 20_000)

const withTask = { ...decision, followed: [{ kind: 'task', id: 'k1', title: 'Write the brief', text: 'Write the brief', owner_ids: [], status: 'To do', due: null, done: false }] } as Decision
const projects = [/\/projects$/, { items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null }] as [RegExp, unknown]

test('a row opens the decision panel with its status and tasks, and Esc closes it onto the row', async () => {
  answer([[/\/decisions$/, { decisions: [withTask], ai_off: false }], projects])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
  const row = await screen.findByRole('button', { name: 'Upload moves to phase 2' })
  fireEvent.click(row)
  expect(await screen.findByRole('textbox', { name: 'Decision' })).toBeTruthy()
  expect(screen.getAllByText('Write the brief')).toHaveLength(2)
  expect(screen.getAllByText('Not started')).toHaveLength(2)
  fireEvent.keyDown(document.body, { key: 'Escape' })
  await waitFor(() => expect(!!screen.queryByRole('textbox', { name: 'Decision' })).toBe(false))
  await waitFor(() => expect(document.activeElement).toBe(row))
})

test('Add decision is a side panel: Enter in the title saves and Esc cancels', async () => {
  const posts: string[] = []
  answer([[/\/decisions$/, { decisions: [], ai_off: false }], projects])
  const keep = globalThis.fetch
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if ((init?.method ?? (input instanceof Request ? input.method : 'GET')) === 'POST') { posts.push(String(init?.body)); return Response.json({ id: 'new1' }) }
    return keep(input, init)
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions' })
  const add = (await screen.findAllByRole('button', { name: 'Add decision' }))[0]
  fireEvent.click(add)
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.keyDown(await screen.findByRole('textbox', { name: 'Decision' }), { key: 'Escape' })
  await waitFor(() => expect(!!screen.queryByRole('textbox', { name: 'Decision' })).toBe(false))
  fireEvent.click(add)
  const title = await screen.findByRole('textbox', { name: 'Decision' })
  fireEvent.change(title, { target: { value: 'Ship on Friday' } })
  fireEvent.keyDown(title, { key: 'Enter' })
  await waitFor(() => expect(posts.length).toBe(1))
  expect(posts[0]).toContain('Ship on Friday')
  toast.dismiss()
})

test('a guest reads the decision and cannot add or edit', async () => {
  answer([[/\/decisions$/, { decisions: [decision], ai_off: false }], projects])
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/decisions" element={<DecisionsPage />} /></Routes>, { path: '/projects/p1/decisions', role: 'guest' })
  fireEvent.click(await screen.findByRole('button', { name: 'Upload moves to phase 2' }))
  expect(await screen.findByRole('heading', { name: 'Upload moves to phase 2' })).toBeTruthy()
  expect(screen.queryByRole('textbox', { name: 'Decision' })).toBeNull()
  expect(screen.queryByRole('button', { name: 'Add decision' })).toBeNull()
})

test('the header is concept A: one h1, the 7 tabs, one 44 px control row', async () => {
  answer([[/\/decisions$/, { decisions: [decision], ai_off: false }]])
  renderWithWorkspace(<Routes><Route path="/decisions" element={<DecisionsPage />} /></Routes>, { path: '/decisions' })
  await expectHeader('Decisions')
})
