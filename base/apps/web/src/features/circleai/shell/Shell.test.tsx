import { describe, expect, test } from 'bun:test'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Sidebar } from './Sidebar'
import { Rail } from './Rail'
import { Header } from './Header'
import { PhoneBar } from './PhoneBar'
import { ShellFrame } from './ShellFrame'
import { projectLinks, type Role } from './model'

function shell(role: Role) {
  render(
    <MemoryRouter>
      <Sidebar role={role} workspace="Harbor & Finch" user="Maya Okafor" projects={[{ id: 'p', name: 'Portal', docs: [] }]} activeProject="p" />
      <Header label="Portal" links={projectLinks(role, 'p')} />
    </MemoryRouter>,
  )
  return screen.queryAllByRole('link').map((link) => link.textContent)
}

describe('shell links per role', () => {
  test('member', () => {
    const links = shell('member')
    for (const name of ['Inbox', 'My tasks', 'Projects', 'Objectives', 'Insights', 'Home', 'Work', 'Roadmap', 'Notes', 'Decisions', 'Context', 'Activity', 'Settings']) expect(links).toContain(name)
    expect(links).not.toContain('Invite people')
    expect(screen.getByRole('button', { name: 'Record' })).toBeTruthy()
  })
  test('owner and admin can invite', () => {
    expect(shell('admin')).toContain('Invite people')
  })
  test('guest gets Home and Tasks, and no Record or Settings', () => {
    const links = shell('guest')
    expect(links).toContain('Home')
    expect(links).toContain('Tasks')
    for (const name of ['Work', 'Notes', 'Activity', 'Settings', 'Inbox', 'My tasks', 'Projects', 'Objectives', 'Insights']) expect(links).not.toContain(name)
    expect(screen.queryByRole('button', { name: 'Record' })).toBeNull()
    expect(screen.queryByText('New project')).toBeNull()
  })
})

test('a guest gets no Record button on a phone', () => {
  render(<MemoryRouter><PhoneBar role="guest" /></MemoryRouter>)
  expect(screen.queryByRole('button', { name: 'Record' })).toBeNull()
})

test('Escape on the rail button closes the sidebar overlay', () => {
  render(<MemoryRouter><ShellFrame panelOpen sidebar={{ role: 'owner', workspace: 'W', user: 'Maya Okafor', projects: [] }} /></MemoryRouter>)
  const projects = screen.getByRole('button', { name: 'Projects' })
  fireEvent.click(projects)
  expect(screen.getByRole('button', { name: 'Close sidebar' })).toBeTruthy()
  fireEvent.keyDown(projects, { key: 'Escape' })
  expect(screen.queryByRole('button', { name: 'Close sidebar' })).toBeNull()
})

describe('skip link', () => {
  test('is the first link and moves focus to main', () => {
    render(
      <MemoryRouter>
        <ShellFrame sidebar={{ role: 'member', workspace: 'W', user: 'U', projects: [] } as never}>
          <main>Body</main>
        </ShellFrame>
      </MemoryRouter>,
    )
    const skip = screen.getAllByRole('link')[0]
    expect(skip.textContent).toBe('Skip to content')
    fireEvent.click(skip)
    expect(document.activeElement?.tagName).toBe('MAIN')
  })
})

test('a guest gets neither Inbox nor My tasks in the sidebar or the rail, a member gets both', () => {
  for (const [role, shown] of [['guest', false], ['member', true]] as const) {
    const { container, unmount } = render(<MemoryRouter><Sidebar role={role} workspace="Harbor & Finch" user="Maya Okafor" projects={[]} activeProject="" /><Rail role={role} workspace="Harbor & Finch" projects={[]} activeProject="" user="Maya Okafor" current="inbox" onSearch={() => {}} onRecord={() => {}} onExpand={() => {}} /></MemoryRouter>)
    for (const nav of container.querySelectorAll('nav')) {
      expect(!!nav.querySelector('a[href$="/inbox"]')).toBe(shown)
      expect(!!nav.querySelector('a[href$="/my-tasks"]')).toBe(shown)
    }
    unmount()
  }
})
