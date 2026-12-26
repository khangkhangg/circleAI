import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { CommandStore, CommandStoreContext } from '@/shortcuts/context'
import { Rail } from './Rail'
import { Sidebar } from './Sidebar'

afterEach(cleanup)

const names = ['Portal', 'Billing', 'Search', 'Mobile', 'Data', 'Docs']
const projects = names.map((name) => ({ id: name.toLowerCase(), name, docs: [] }))
const base = { role: 'owner' as const, workspace: 'Harbor', user: 'Maya Okafor', projects, activeProject: '' }

function renderSidebar(pinned: string[], onTogglePin = () => {}, role: 'owner' | 'guest' = 'owner') {
  const store = new CommandStore()
  render(
    <CommandStoreContext.Provider value={store}>
      <MemoryRouter>
        <Sidebar {...base} role={role} pinned={pinned} onTogglePin={onTogglePin} />
      </MemoryRouter>
    </CommandStoreContext.Provider>,
  )
  return store
}

test('a pinned project moves to the Pinned group, it is not shown twice', () => {
  renderSidebar(['billing'])
  expect(screen.getByText('Pinned')).toBeTruthy()
  expect(screen.getAllByRole('link', { name: 'Billing' }).length).toBe(1)
  expect(screen.getByRole('button', { name: 'Unpin Billing' })).toBeTruthy()
})

test('the pin button toggles, and at 5 pins an unpinned one is aria-disabled with the limit tip', () => {
  const toggle = mock(() => {})
  renderSidebar(['portal', 'billing', 'search', 'mobile', 'data'], toggle)
  const button = screen.getAllByRole('button', { name: 'Limit reached: 5 pinned' }).find((item) => item.closest('div')?.textContent?.includes('Docs')) as HTMLElement
  expect(button.getAttribute('aria-disabled')).toBe('true')
  expect(button.getAttribute('title')).toBe('Limit reached: 5 pinned')
  fireEvent.click(button)
  expect(toggle).toHaveBeenCalledWith('docs')
})

test('the I key pins only while focus is inside a project row', () => {
  const toggle = mock(() => {})
  const store = renderSidebar([], toggle)
  expect(store.run('sidebar.pin')).toBe(false)
  fireEvent.focus(screen.getByRole('link', { name: 'Portal' }))
  expect(store.run('sidebar.pin')).toBe(true)
  expect(toggle).toHaveBeenCalledWith('portal')
})

test('the rail shows pinned projects as one tab stop, and the arrows move', () => {
  render(
    <MemoryRouter>
      <Rail {...base} pinned={['portal', 'billing', 'search']} onSearch={() => {}} onRecord={() => {}} onExpand={() => {}} current="inbox" />
    </MemoryRouter>,
  )
  const tiles = screen.getAllByRole('link').filter((link) => link.hasAttribute('data-pin-tile'))
  expect(tiles.map((tile) => tile.getAttribute('aria-label'))).toEqual(['Portal', 'Billing', 'Search'])
  expect(tiles.map((tile) => tile.tabIndex)).toEqual([0, -1, -1])
  tiles[0].focus()
  fireEvent.keyDown(tiles[0], { key: 'ArrowDown' })
  expect(document.activeElement).toBe(tiles[1])
  fireEvent.keyDown(tiles[1], { key: 'End' })
  expect(document.activeElement).toBe(tiles[2])
})

test('the rail has no Settings link or privacy icon, the avatar menu takes their place', () => {
  render(
    <MemoryRouter>
      <Rail {...base} railAccountMenu={<button type="button">Account menu</button>} onSearch={() => {}} onRecord={() => {}} onExpand={() => {}} current="inbox" />
    </MemoryRouter>,
  )
  expect(screen.queryByRole('link', { name: 'Settings' })).toBeNull()
  expect(screen.queryByLabelText('Local models, no data leaves this server')).toBeNull()
  expect(screen.getByRole('button', { name: 'Account menu' })).toBeTruthy()
})

test('I on a rail tile unpins it and moves focus to the next tile', () => {
  const toggle = mock(() => {})
  const store = new CommandStore()
  render(
    <CommandStoreContext.Provider value={store}>
      <MemoryRouter>
        <Rail {...base} pinned={['portal', 'billing']} onTogglePin={toggle} onSearch={() => {}} onRecord={() => {}} onExpand={() => {}} current="inbox" />
      </MemoryRouter>
    </CommandStoreContext.Provider>,
  )
  const tiles = screen.getAllByRole('link').filter((link) => link.hasAttribute('data-pin-tile'))
  fireEvent.focus(tiles[0])
  tiles[0].focus()
  store.run('sidebar.pin')
  expect(toggle).toHaveBeenCalledWith('portal')
  expect(document.activeElement).toBe(tiles[1])
})

test('I on the only rail tile moves focus to the Projects link', () => {
  const store = new CommandStore()
  render(
    <CommandStoreContext.Provider value={store}>
      <MemoryRouter>
        <Rail {...base} pinned={['portal']} onTogglePin={() => {}} onSearch={() => {}} onRecord={() => {}} onExpand={() => {}} current="inbox" />
      </MemoryRouter>
    </CommandStoreContext.Provider>,
  )
  const tile = screen.getAllByRole('link').find((link) => link.hasAttribute('data-pin-tile')) as HTMLElement
  fireEvent.focus(tile)
  tile.focus()
  store.run('sidebar.pin')
  expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Projects' }))
})

test('a rail tile of a project with unread says so', () => {
  const unread = projects.map((project) => ({ ...project, unread: project.id === 'portal' }))
  render(
    <MemoryRouter>
      <Rail {...base} projects={unread} pinned={['portal', 'billing']} onSearch={() => {}} onRecord={() => {}} onExpand={() => {}} current="inbox" />
    </MemoryRouter>,
  )
  const tiles = screen.getAllByRole('link').filter((link) => link.hasAttribute('data-pin-tile'))
  expect(tiles.map((tile) => tile.getAttribute('aria-label'))).toEqual(['Portal (unread)', 'Billing'])
})

test('a guest cannot pin with the I key', () => {
  const toggle = mock(() => {})
  const store = renderSidebar([], toggle, 'guest')
  fireEvent.focus(screen.getByRole('link', { name: 'Portal' }))
  expect(store.run('sidebar.pin')).toBe(false)
})

test('a blocked pin at the limit keeps focus where it is', async () => {
  const toggle = mock(() => {})
  renderSidebar(['portal', 'billing', 'search', 'mobile', 'data'], toggle)
  const link = screen.getByRole('link', { name: 'Docs' })
  const spy = mock(() => {})
  link.focus = spy
  fireEvent.focus(link)
  fireEvent.click(screen.getAllByRole('button', { name: 'Limit reached: 5 pinned' }).find((b) => b.closest('div')?.textContent?.includes('Docs')) as HTMLElement)
  await new Promise((resolve) => requestAnimationFrame(() => resolve(null)))
  expect(spy).not.toHaveBeenCalled()
})

test('the rail has its own Expand button and the Projects tile opens /projects', () => {
  const expand = mock(() => {})
  render(
    <MemberRouterForRail onExpand={expand} />,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }))
  expect(expand).toHaveBeenCalledTimes(1)
  expect(screen.getByRole('link', { name: 'Projects' }).getAttribute('href')).toBe('/projects')
})

test('the rail lists Pinned tiles after the Views links, like the sidebar', () => {
  render(<MemberRouterForRail onExpand={() => {}} />)
  const views = screen.getByRole('link', { name: 'Views' })
  const tile = screen.getAllByRole('link').find((link) => link.hasAttribute('data-pin-tile')) as HTMLElement
  expect(views.compareDocumentPosition(tile) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

function MemberRouterForRail({ onExpand }: { onExpand: () => void }) {
  return (
    <MemoryRouter>
      <Rail {...base} pinned={['portal']} links={[{ to: '/views', label: 'Views', icon: <i /> }]} onSearch={() => {}} onRecord={() => {}} onExpand={onExpand} current="inbox" />
    </MemoryRouter>
  )
}

test('a project row link keeps the shared rounded blue focus ring', () => {
  renderSidebar([])
  const link = screen.getByRole('link', { name: 'Portal' })
  expect(link.className).toContain('rounded-md')
  expect(link.className).toContain('focus-visible:shadow-focus')
})
