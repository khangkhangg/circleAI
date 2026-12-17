import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const portfolio = {
  objectives: [
    { id: 'o1', name: 'Grow bookings', on_track: true, results: [] },
    { id: 'o2', name: 'Hire well', on_track: true, results: [] },
  ],
  projects: [{ id: 'p1', name: 'Atlas', serves: [], can_value: true }],
}

test('a picked objective shows as a chip at once, and a second pick waits for the save', async () => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => { release = resolve })
  const patches: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (init?.method === 'PATCH' && url.pathname.endsWith('/serves')) {
      patches.push(String(init.body))
      await gate
      return Response.json({ ok: true })
    }
    if (url.pathname.includes('/portfolio')) return Response.json(portfolio)
    return Response.json({ items: [], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [], members: [] })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  fireEvent.click(await screen.findByRole('combobox', { name: 'Add objective' }))
  fireEvent.click(await screen.findByText('Hire well'))
  expect(await screen.findByRole('link', { name: 'Hire well' })).toBeTruthy()
  fireEvent.click(await screen.findByRole('combobox', { name: 'Add objective' }))
  fireEvent.click(await screen.findByText('Grow bookings'))
  expect(patches).toHaveLength(1)
  release()
  await waitFor(() => expect(patches).toHaveLength(1))
}, 30_000)
