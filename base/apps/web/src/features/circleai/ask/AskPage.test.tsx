import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { AskPage } from './AskPage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

function open() {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const path = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x').pathname
    if (path.endsWith('/asks')) return Response.json({ questions: [], ai: 'no_model' })
    if (path.endsWith('/memory')) return Response.json({ rows: [], waiting: [], unreachable: [], state: 'off' })
    return Response.json({ items: [{ id: 'p1', workspace_id: 'workspace-1', name: 'Atlas', key: 'ATL' }], next_cursor: null })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/ask" element={<AskPage />} /></Routes>, { path: '/projects/p1/ask' })
}

test('a missing model is a neutral hint, an empty memory shows no empty section, and the limit is stated', async () => {
  open()
  const hint = await screen.findByText(/No AI model set up/)
  expect(hint.parentElement?.querySelector('.bg-destructive')).toBeNull()
  expect(screen.queryByText('What search covers')).toBeNull()
  expect(screen.getByText(/Up to 1000 characters/)).toBeTruthy()
})
