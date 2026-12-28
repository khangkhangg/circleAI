import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { InboxPage } from './InboxPage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

test('notes that still need speaker names sit under their project header', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u1', name: 'Maya Okafor', email: 'maya@x.io' })
    if (/\/members\/?$/.test(url.pathname)) return Response.json({ items: [], next_cursor: null })
    if (/\/inbox$/.test(url.pathname)) return Response.json({ waiting: [], applied: [], declined: [], proposal_notices: [], unnamed: [{ note_id: 'n1', title: 'Kickoff', voices: 3, drafts: 1, project_id: 'p1' }] })
    if (/\/projects/.test(url.pathname)) return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null })
    return Response.json({ items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<InboxPage />, { path: '/inbox?tab=decide' })
  expect((await screen.findByText(/Kickoff/)).className).toContain('truncate')
  expect(screen.getByRole('tablist').className).toContain('no-scrollbar')
  expect(await screen.findByRole('heading', { name: 'Atlas' })).toBeTruthy()
}, 30_000)

test('one header per project with each meeting as a sub line', async () => {
  const item = (id: string, note: string, title: string) => ({ id, kind: 'task', state: 'proposed', title, due: null, words: null, was: null, open_tasks: 0, reason: null, decided_by: null, decided_at: null, created_at: null, owner: { name: 'Daniel Reyes', person_id: 'u2' }, project_id: 'p1', sample: false, lead: false, mine: false, reads: false, can_decide: true, note: { id: note, title: note === 'm1' ? 'Kickoff call' : 'Weekly sync', date: '2026-12-01' }, quote: null, private: null })
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u1', name: 'Maya Okafor', email: 'maya@x.io' })
    if (/\/inbox$/.test(url.pathname)) return Response.json({ waiting: [item('a', 'm1', 'First'), item('b', 'm2', 'Second'), item('c', 'm1', 'Third')], applied: [], declined: [], proposal_notices: [], unnamed: [] })
    if (/\/projects/.test(url.pathname)) return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null })
    if (/\/proposals?\//.test(url.pathname)) return Response.json({ lines: [], comments: [], meeting: null, proposal: null, people: [] })
    return Response.json({ items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<InboxPage />, { path: '/inbox?tab=decide' })
  expect(await screen.findAllByText('Atlas')).toHaveLength(1)
  expect(screen.getAllByText(/Kickoff call/).length).toBeGreaterThan(0)
  expect(screen.getAllByText(/Weekly sync/).length).toBeGreaterThan(0)
}, 30_000)

test('proposals, a draft and unnamed notes of one project share one header, interleaved with another project', async () => {
  const item = (id: string, project: string, state: string) => ({ id, kind: 'task', state, title: `T${id}`, due: null, words: null, was: null, open_tasks: 0, reason: null, decided_by: null, decided_at: null, created_at: null, owner: { name: 'Daniel Reyes', person_id: 'u2' }, project_id: project, sample: false, lead: false, mine: false, reads: false, can_decide: true, note: { id: `m${id}`, title: `Meeting ${id}`, date: '2026-12-01' }, quote: null, private: null })
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u1', name: 'Maya Okafor', email: 'maya@x.io' })
    if (/\/inbox$/.test(url.pathname)) return Response.json({ waiting: [item('1', 'p1', 'proposed'), item('2', 'p2', 'proposed'), item('3', 'p1', 'proposed'), item('4', 'p1', 'draft')], applied: [], declined: [], proposal_notices: [], unnamed: [{ note_id: 'n1', title: 'Unnamed one', voices: 2, drafts: 1, project_id: 'p1' }, { note_id: 'n2', title: 'Unnamed two', voices: 2, drafts: 1, project_id: 'p1' }] })
    if (/\/projects/.test(url.pathname)) return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }, { id: 'p2', workspace_id: 'workspace-1', name: 'Beta', key: 'BET' }], next_cursor: null })
    if (/\/proposals?\//.test(url.pathname)) return Response.json({ lines: [], comments: [], meeting: null, proposal: null, people: [] })
    return Response.json({ items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<InboxPage />, { path: '/inbox?tab=decide' })
  expect(await screen.findAllByText('Atlas')).toHaveLength(1)
  expect(screen.getAllByText('Beta')).toHaveLength(1)
  expect(screen.getAllByText(/Unnamed (one|two)/)).toHaveLength(2)
}, 30_000)

test('unnamed notes are one plain line each, five at first and the rest behind Show more', async () => {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (/\/auth\/me$/.test(url.pathname)) return Response.json({ id: 'u1', name: 'Maya Okafor', email: 'maya@x.io' })
    if (/\/inbox$/.test(url.pathname)) return Response.json({ waiting: [], applied: [], declined: [], proposal_notices: [], unnamed: Array.from({ length: 7 }, (_, i) => ({ note_id: `n${i}`, title: `Sync ${i}`, voices: 2, drafts: 1, project_id: 'p1' })) })
    if (/\/projects/.test(url.pathname)) return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null })
    return Response.json({ items: [], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<InboxPage />, { path: '/inbox?tab=decide' })
  expect(await screen.findAllByText(/Sync \d/)).toHaveLength(5)
  const row = screen.getByText(/Sync 0/).closest('button')!
  expect(row.className).not.toContain('border')
  expect(row.className).not.toContain('rounded')
  expect(row.className).toContain('pl-8')
  fireEvent.click(screen.getByRole('button', { name: 'Show 2 more' }))
  expect(screen.getAllByText(/Sync \d/)).toHaveLength(7)
}, 30_000)

