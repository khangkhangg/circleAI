import { afterEach, expect, test } from 'bun:test'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import type { ReactNode } from 'react'
import { queryKeys } from '@/api/queryKeys'
import type { User } from '@/features/workspaces/models'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { NO_MEMBER_ABILITIES } from '@/features/workspaces/models'
import { testWorkspace } from '@/test/workspace'
import { MembersPage } from './MembersPage'

afterEach(cleanup)

const member = (id: string, role: User['role'], can: Partial<User['can']> = {}): User => ({
  id, membershipId: `membership-${id}`, name: id, handle: id, email: `${id}@orbit.test`, role, color: '#000', title: '', roleIds: [],
  version: 1, can: { ...NO_MEMBER_ABILITIES, ...can },
})

function Where() {
  return <p data-testid="where">{useLocation().search}</p>
}

function mount(path: string) {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity, retry: false } } })
  client.setQueryData(queryKeys.currentUser, { id: 'owner', email: 'owner@orbit.test', display_name: 'Owner' })
  client.setQueryData(queryKeys.members('workspace-1'), [member('owner', 'Owner'), member('teammate', 'Member', { changeRole: true, remove: true })])
  client.setQueryData(queryKeys.invitations('workspace-1'), { items: [], next_cursor: null })
  client.setQueryData(['circleai', 'planning', 'workspace-1', 'teams'], { teams: [{ id: 't1', name: 'Design', member_ids: ['teammate'] }], members: [] })
  const workspace = testWorkspace('owner', { version: 7 })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>
      <QueryClientProvider client={client}>
        <WorkspaceContext.Provider value={{ workspace, workspaces: [workspace], selectWorkspace: () => {} }}>{children}<Where /></WorkspaceContext.Provider>
      </QueryClientProvider>
    </MemoryRouter>
  )
  return render(<MembersPage />, { wrapper })
}

test('clicking a name opens the member panel and puts ?member= in the address, Escape closes it and clears it', async () => {
  mount('/settings/members')
  expect(screen.queryByText('Open workload')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'teammate' }))
  expect(screen.getByTestId('where').textContent).toBe('?member=teammate')
  const link = await screen.findByRole('link', { name: 'Open workload' })
  expect(link.getAttribute('href')).toBe('/workload?member=teammate')
  expect(await screen.findByText('Design')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Role' }).textContent).toContain('Member')
  fireEvent.keyDown(document, { key: 'Escape' })
  await waitFor(() => expect(!!screen.queryByText('Open workload')).toBe(false))
  expect(screen.getByTestId('where').textContent).toBe('')
})

test('a link with ?member= opens the panel, and Remove is only offered for a member you may remove', async () => {
  mount('/settings/members?member=teammate')
  const panel = (await screen.findByRole('link', { name: 'Open workload' })).parentElement as HTMLElement
  expect(within(panel).getByRole('button', { name: 'Remove member' })).toBeTruthy()
  cleanup()
  mount('/settings/members?member=owner')
  const own = (await screen.findByRole('link', { name: 'Open workload' })).parentElement as HTMLElement
  expect(within(own).queryByRole('button', { name: 'Remove member' })).toBeNull()
})

test('each row has one Manage menu, not a boxed button', () => {
  mount('/settings/members')
  const manage = screen.getAllByRole('button', { name: 'Manage' })
  expect(manage).toHaveLength(1)
  expect(manage[0]?.className).not.toContain('border-border')
})
