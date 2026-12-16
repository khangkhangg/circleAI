import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ContextPage } from './ContextPage'

const original = globalThis.fetch
afterEach(() => { toast.dismiss(); cleanup(); globalThis.fetch = original })

const context = { entries: [{ id: 'e1', section: 'brief', versions: [{ text: 'Intro\n- a point', by_name: 'Hana', at: '2026-12-01T00:00:00Z' }], used_by: [] }], can_edit: true, rules: { access: 'everyone', guests: 0, ai: 'on', audio_delete_days: 30, remote: false, line: '' } }

test('a bullet in an entry reads as a bullet, and Remove is at once with an Undo', async () => {
  const calls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push(`${init?.method ?? 'GET'} ${String(input)}`)
    return Response.json(String(input).includes('/context') ? context : { items: [], next_cursor: null })
  }) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/context" element={<ContextPage />} /></Routes>, { path: '/projects/p1/context' })
  const row = await screen.findByText(/a point/)
  expect(row.textContent).not.toContain('- a point')
  fireEvent.click(row)
  fireEvent.click(await screen.findByRole('button', { name: 'Remove' }))
  await waitFor(() => expect(calls.some((call) => call.startsWith('DELETE') && call.includes('/context/e1'))).toBe(true))
  expect(await screen.findByRole('button', { name: 'Undo' })).toBeTruthy()
})
