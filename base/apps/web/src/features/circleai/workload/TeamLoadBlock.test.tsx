import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen, waitFor } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { TeamLoadBlock } from './TeamLoadBlock'

const original = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = original })

const member = (id: string, name: string, load: number) => ({ user: { id, name }, capacity: 10, load, overdue: 0 })

function open(role: string) {
  globalThis.fetch = (async () => Response.json({ unit: 'points', members: [member('a', 'Ana', 12), member('b', 'Ben', 9), member('c', 'Cai', 8), member('d', 'Dee', 3), member('e', 'Eli', 1)] })) as unknown as typeof fetch
  renderWithWorkspace(<TeamLoadBlock workspaceId="workspace-1" role={role} />)
}

test('an admin sees the 3 most loaded and the 3 with most room, linked to Workload', async () => {
  open('admin')
  await waitFor(() => expect(screen.getByText('Ana')).toBeTruthy())
  expect(screen.getByText('Eli')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Open Workload' }).getAttribute('href')).toBe('/workload')
})

test('a member sees no block', async () => {
  open('member')
  await new Promise((done) => setTimeout(done, 50))
  expect(screen.queryByText('Ana')).toBeNull()
})
