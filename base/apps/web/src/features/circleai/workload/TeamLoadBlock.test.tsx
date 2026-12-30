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

test('with teams there is a Team select that filters the block and is read from storage per person', async () => {
  const urls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input)
    urls.push(url)
    if (/workload\/teams/.test(url)) return Response.json({ teams: [{ id: 't1', name: 'Platform', member_count: 3 }] })
    return Response.json({ unit: 'points', members: [member('a', 'Ana', 12), member('b', 'Ben', 9), member('c', 'Cai', 8), member('d', 'Dee', 3), member('e', 'Eli', 1)] })
  }) as unknown as typeof fetch
  localStorage.clear()
  localStorage.setItem('circleai.workload.team.', 't1') // no signed-in user in this test, so the person part is empty
  renderWithWorkspace(<TeamLoadBlock workspaceId="workspace-1" role="admin" />)
  expect(await screen.findByRole('combobox', { name: 'Team' })).toBeTruthy()
  await waitFor(() => expect(urls.some((u) => /workload\?period=week&team=t1/.test(u))).toBe(true))
})

test('without teams the Team select is hidden', async () => {
  open('admin')
  await waitFor(() => expect(screen.getByText('Ana')).toBeTruthy())
  expect(screen.queryByRole('combobox', { name: 'Team' })).toBeNull()
})

test('on a project Home the block asks for that project only, like the Workload page', async () => {
  const urls: string[] = []
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    urls.push(String(input))
    return Response.json({ unit: 'points', members: [member('a', 'Ana', 12), member('b', 'Ben', 9), member('c', 'Cai', 8), member('d', 'Dee', 3)] })
  }) as unknown as typeof fetch
  renderWithWorkspace(<TeamLoadBlock workspaceId="workspace-1" role="admin" projectId="p9" />)
  await waitFor(() => expect(urls.some((u) => /workload\?period=week.*project_id=p9/.test(u))).toBe(true))
  expect(screen.getByRole('link', { name: 'Open Workload' }).getAttribute('href')).toBe('/workload?project=p9')
})


test('Most loaded leaves out people with no load, so a 0% row is never a ranking', async () => {
  globalThis.fetch = (async () =>
    Response.json({ unit: 'points', members: [member('a', 'Ana', 12), member('b', 'Ben', 0), member('c', 'Cai', 0)] })) as unknown as typeof fetch
  renderWithWorkspace(<TeamLoadBlock workspaceId="workspace-1" role="admin" />)
  await screen.findByText('Most loaded')
  const loaded = screen.getByText('Most loaded').parentElement?.textContent ?? ''
  expect(loaded).toContain('Ana')
  expect(loaded).not.toContain('Ben')
})

test('while the load is pending an admin gets a block-sized placeholder, a member gets nothing', async () => {
  globalThis.fetch = (() => new Promise(() => {})) as unknown as typeof fetch
  const { container, unmount } = renderWithWorkspace(<TeamLoadBlock workspaceId="workspace-1" role="admin" />)
  expect(container.querySelector('.team-load-box')).toBeTruthy()
  unmount()
  const member = renderWithWorkspace(<TeamLoadBlock workspaceId="workspace-1" role="member" />)
  expect(member.container.querySelector('.team-load-box')).toBeNull()
})
