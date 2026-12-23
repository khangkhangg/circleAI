import { afterEach, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Sidebar } from './Sidebar'
import { Rail } from './Rail'

afterEach(cleanup)

const base = { role: 'owner' as const, workspace: 'Harbor', user: 'Maya Okafor', projects: [], activeProject: '', inbox: 3, myTasks: 12 }
const renderBoth = () => render(
  <MemoryRouter>
    <Sidebar {...base} onSearch={() => {}} onRecord={() => {}} onCollapse={() => {}} onNewProject={() => {}} />
    <Rail {...base} onSearch={() => {}} onRecord={() => {}} onExpand={() => {}} current="inbox" />
  </MemoryRouter>,
)

test('sidebar counts are round pills, red for the inbox and grey for my tasks', () => {
  renderBoth()
  const inbox = screen.getByText('3')
  const mine = screen.getByText('12')
  for (const pill of [inbox, mine]) expect(pill.className).toContain('rounded-full')
  expect(inbox.className).toContain('bg-danger-tint')
  expect(mine.className).toContain('bg-sunken')
})

test('the collapsed rail turns the inbox count into a dot and keeps the number in the name', () => {
  const { container } = renderBoth()
  expect(container.querySelectorAll('nav [data-count-dot]').length).toBe(1)
  expect(screen.getAllByText('3').length).toBe(1)
  expect(screen.getByRole('link', { name: /Inbox, 3/ })).toBeTruthy()
})

test('the collapsed rail is 72 px wide', () => {
  const css = readFileSync(`${import.meta.dir}/../../../index.css`, 'utf8')
  expect(css).toContain('--spacing-rail: 72px')
})
