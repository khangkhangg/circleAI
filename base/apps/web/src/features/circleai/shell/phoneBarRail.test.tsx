import { describe, expect, setDefaultTimeout, test } from 'bun:test'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { PhoneBar } from './PhoneBar'
import { Rail } from './Rail'

// The first render compiles the sheet cold and takes 10-17 s on this PC; `bun run test` already allows 30 s.
setDefaultTimeout(30000)

const links =[{ to: '/chat', label: 'Chat', icon: <i /> }, { to: '/views', label: 'Views', icon: <i /> }]
const names = (container: HTMLElement) => [...container.querySelectorAll('nav > a, nav > button')].map((el) => el.textContent?.trim())

describe('phone bar (UE12)', () => {
  test('five places, and More opens a sheet with the rest', async () => {
    const { container } = render(<MemoryRouter><PhoneBar role="member" current="docs" onRecord={() => {}} links={links} /></MemoryRouter>)
    expect(names(container)).toEqual(['Inbox', 'Projects', 'My tasks', 'Docs', 'More'])
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'More' }))
    const sheet = screen.getByRole('dialog')
    for (const name of ['Record', 'Chat', 'Views']) expect(sheet.textContent).toContain(name)
    fireEvent.keyDown(sheet, { key: 'Escape' })
    await waitFor(() => expect(!!screen.queryByRole('dialog')).toBe(false))
  })
})

describe('phone More sheet (UM10)', () => {
  test('lists search and the account rows as tall rows, and Escape puts the focus back on More', async () => {
    const calls: string[] = []
    const extra = [
      { label: 'Search', onClick: () => calls.push('search') },
      { label: 'Members', onClick: () => {} },
      { label: 'Notifications', onClick: () => {} },
      { label: 'Profile', onClick: () => {} },
      { label: 'Log out', danger: true, onClick: () => calls.push('out') },
    ]
    render(<MemoryRouter><PhoneBar role="member" current="docs" onRecord={() => {}} links={links} extra={extra} /></MemoryRouter>)
    const more = screen.getByRole('button', { name: 'More' })
    fireEvent.click(more)
    const sheet = screen.getByRole('dialog')
    for (const name of ['Record', 'Chat', 'Views', 'Search', 'Members', 'Notifications', 'Profile', 'Log out'])
      expect(within(sheet).getByRole('button', { name }).className).toContain('h-12')
    expect(within(sheet).getByRole('button', { name: 'Log out' }).className).toContain('text-destructive')
    fireEvent.click(within(sheet).getByRole('button', { name: 'Search' }))
    expect(calls).toEqual(['search'])
    await waitFor(() => expect(!!screen.queryByRole('dialog')).toBe(false))
    expect(document.activeElement).toBe(more)
    fireEvent.click(more)
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    await waitFor(() => expect(!!screen.queryByRole('dialog')).toBe(false))
    expect(document.activeElement).toBe(more)
  })
})

describe('collapsed rail (UE19)', () => {
  test('keeps every top level place with a name', () => {
    render(<MemoryRouter><Rail role="member" user="Maya" links={links} projects={[]} workspace="W" activeProject="" onSearch={() => {}} onRecord={() => {}} onExpand={() => {}} current="projects" /></MemoryRouter>)
    for (const name of ['Objectives', 'Insights', 'Chat', 'Views']) expect(screen.getByRole('link', { name }).getAttribute('title')).toBe(name)
  })
})
