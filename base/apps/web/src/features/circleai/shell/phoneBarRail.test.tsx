import { describe, expect, test } from 'bun:test'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { PhoneBar } from './PhoneBar'
import { Rail } from './Rail'

const links = [{ to: '/chat', label: 'Chat', icon: <i /> }, { to: '/views', label: 'Views', icon: <i /> }]
const names = (container: HTMLElement) => [...container.querySelectorAll('nav > a, nav > button')].map((el) => el.textContent?.trim())

describe('phone bar (UE12)', () => {
  test('five places, and More opens a sheet with the rest', () => {
    const { container } = render(<MemoryRouter><PhoneBar role="member" current="docs" onRecord={() => {}} links={links} /></MemoryRouter>)
    expect(names(container)).toEqual(['Inbox', 'Projects', 'My tasks', 'Docs', 'More'])
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'More' }))
    const sheet = screen.getByRole('dialog')
    for (const name of ['Record', 'Chat', 'Views']) expect(sheet.textContent).toContain(name)
    fireEvent.keyDown(sheet, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('collapsed rail (UE19)', () => {
  test('keeps every top level place with a name', () => {
    render(<MemoryRouter><Rail role="member" user="Maya" links={links} projects={[]} workspace="W" activeProject="" onSearch={() => {}} onRecord={() => {}} onExpand={() => {}} current="projects" /></MemoryRouter>)
    for (const name of ['Objectives', 'Insights', 'Chat', 'Views', 'Settings']) expect(screen.getByRole('link', { name }).getAttribute('title')).toBe(name)
  })
})
