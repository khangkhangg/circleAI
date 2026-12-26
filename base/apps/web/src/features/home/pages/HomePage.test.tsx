import { afterAll, beforeAll, expect, test } from 'bun:test'
import { screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
beforeAll(() => {
  globalThis.fetch = (async (input: Request | string | URL) => {
    const url = input instanceof Request ? input.url : String(input)
    if (url.includes('/tasks')) return Response.json({ items: [], next_cursor: null })
    const body = url.includes('/pages') ? { items: [{ id: 'p1', title: '## Launch plan', parent_id: null, position: 0, updated_at: '2026-12-01T00:00:00Z' }] } : []
    return Response.json(body)
  }) as unknown as typeof fetch
})
afterAll(() => {
  globalThis.fetch = original
})

test('a recent doc shows its title without markdown marks', async () => {
  renderWithWorkspace(<HomePage />)
  expect(await screen.findByText('Launch plan')).toBeTruthy()
})
