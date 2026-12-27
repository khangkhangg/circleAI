import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { MyLoadCard } from './MyLoadCard'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const reply = (status: number, body: object) => {
  globalThis.fetch = (async () => Response.json(body, { status })) as unknown as typeof fetch
  renderWithWorkspace(<MyLoadCard workspaceId="workspace-1" />)
}

test('while the call is pending nothing holds the place', () => {
  globalThis.fetch = (() => new Promise(() => {})) as unknown as typeof fetch
  const { container } = renderWithWorkspace(<MyLoadCard workspaceId="workspace-1" />)
  expect(container.querySelector('[data-slot="skeleton"]')).toBeNull()
  expect(screen.queryByRole('region', { name: 'Your load' })).toBeNull()
})

test('a failed load shows a retry row, not nothing', async () => {
  reply(400, { error: 'x' })
  await waitFor(() => expect(screen.getByText('Could not load your load. Try again')).toBeTruthy())
  expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
})

test('a response without my row still shows the card with the default capacity', async () => {
  reply(200, { unit: 'points', members: [] })
  await waitFor(() => expect(screen.getByText(/0 of 10/)).toBeTruthy())
})

test('the truncated notice shows only when the service left projects out', async () => {
  reply(200, { unit: 'points', members: [], truncated: true, total_projects: 53, left_out: ['Alpha'] })
  await waitFor(() => expect(screen.getByText(/50 busiest projects. 3 projects are left out/)).toBeTruthy())
})
