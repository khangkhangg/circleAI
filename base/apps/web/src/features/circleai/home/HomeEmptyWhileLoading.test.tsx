import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { HomePage } from './HomePage'

const original = globalThis.fetch
afterEach(() => {
  cleanup()
  globalThis.fetch = original
})

const project = {
  id: 'p1', name: 'Atlas', serves: [], can_value: false, needs_check_in: 0, flags: [],
  finding: { final: false, results: [] },
}

// The page read stays pending when `homeLate`, the way a cold load looks on a slow link
function serve(homeLate: boolean, milestonesLate = false) {
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, 'http://x')
    if (milestonesLate && url.pathname.endsWith('/milestones')) return new Promise<Response>(() => undefined)
  if (url.pathname.endsWith('/home')) {
      return homeLate
        ? new Promise<Response>(() => undefined)
        : Response.json({ scope: [], dates: [], can_edit: true, notes: [], waiting: [], proposals: [], projects: [] })
    }
    if (url.pathname.endsWith('/portfolio')) return Response.json({ projects: [project], objectives: [], leads: [] })
    return Response.json({ items: [], notes: [], decisions: [], waiting: [], unnamed: [], proposal_notices: [], check_ins_due: [], applied: [], proposals: [], next_cursor: null })
  }) as unknown as typeof fetch
}

const open = () =>
  renderWithWorkspace(<Routes><Route path="/projects/:projectId/home" element={<HomePage />} /></Routes>, {
    path: '/projects/p1/home',
  })

test('no empty lines are shown while the page reads are still pending', async () => {
  serve(true)
  open()
  await new Promise((resolve) => setTimeout(resolve, 150))
  expect(screen.queryByText(/No key results to look back on/)).toBeNull()
  expect(screen.queryByText('This project serves no objective yet')).toBeNull()
  expect(screen.queryByText('No check-ins due')).toBeNull()
})

test('once settled, the empty lines show', async () => {
  serve(false)
  open()
  expect(await screen.findByText('This project serves no objective yet')).toBeTruthy()
})

test('no empty lines are shown while the milestones are still loading', async () => {
  serve(false, true)
  open()
  await new Promise((resolve) => setTimeout(resolve, 150))
  expect(screen.queryByText(/No key results to look back on/)).toBeNull()
  expect(screen.queryByText('This project serves no objective yet')).toBeNull()
})
