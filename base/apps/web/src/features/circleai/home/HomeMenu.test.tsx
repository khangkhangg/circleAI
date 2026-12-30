import { afterAll, afterEach, beforeAll, expect, test } from 'bun:test'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'
import { ValueSection } from '../planning/ValueSection'

// Base UI waits for a closing menu's animations, and happy-dom's never finish: each Escape took 40 s. There are none here to wait for.
beforeAll(() => { (globalThis as { BASE_UI_ANIMATIONS_DISABLED?: boolean }).BASE_UI_ANIMATIONS_DISABLED = true })
afterAll(() => { (globalThis as { BASE_UI_ANIMATIONS_DISABLED?: boolean }).BASE_UI_ANIMATIONS_DISABLED = false })

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

test('the More menu opens, lists the roadmap and scope links, and Escape closes it', async () => {
  globalThis.fetch = (async () => Response.json({ items: [], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [], members: [], features: [], statuses: [], milestones: [], decisions: [], ai_off: false })) as unknown as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  fireEvent.click(await screen.findByRole('button', { name: 'More' }))
  expect(screen.getByRole('menuitem', { name: 'Open roadmap' }).getAttribute('href')).toBe('/projects/p1/roadmap')
  expect(screen.getByRole('menuitem', { name: 'Scope' }).getAttribute('href')).toBe('/projects/p1/scope')
  fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' })
  await waitFor(() => expect(!!screen.queryByRole('menu')).toBe(false))
})

test('the value section names what the project serves, once', async () => {
  const portfolio = { objectives: [{ id: 'o1', name: 'Grow bookings', on_track: true, results: [] }], projects: [{ id: 'p1', serves: [{ id: 'o1', name: 'Grow bookings', key_results: [] }] }] }
  globalThis.fetch = (async () => Response.json(portfolio)) as unknown as typeof fetch
  renderWithWorkspace(<ValueSection projectId="p1" onDetails={() => {}} />)
  await waitFor(() => expect(document.body.textContent).toContain('Grow'))
  expect((await screen.findAllByText(/Grow bookings/)).length).toBe(1)
})

test('Archive in the More menu archives the project and Undo brings it back', async () => {
  const calls: string[] = []
  const project = { id: 'p1', name: 'Meridian', state: 'on_track', serves: [], feeds: [], milestones: [], flags: [], can_value: true }
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.method && init.method !== 'GET') calls.push(`${init.method} ${new URL(String(input), 'http://x').pathname} ${init.body}`)
    return Response.json({ items: [], next_cursor: null, scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [project], objectives: [], members: [], features: [], statuses: [], milestones: [] })
  }) as typeof fetch
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, { path: '/projects/p1/home' })
  fireEvent.click(await screen.findByRole('button', { name: 'More' }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Archive' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Archive' }))
  await waitFor(() => expect(calls).toContain('PATCH /ai/workspaces/workspace-1/projects/p1/archive {"archived":true}'))
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }))
  await waitFor(() => expect(calls).toContain('PATCH /ai/workspaces/workspace-1/projects/p1/archive {"archived":false}'))
})
