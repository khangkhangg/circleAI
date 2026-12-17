import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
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
  expect(await screen.findByText(/Kickoff/)).toBeTruthy()
  expect(await screen.findByRole('heading', { name: 'Atlas' })).toBeTruthy()
}, 30_000)
