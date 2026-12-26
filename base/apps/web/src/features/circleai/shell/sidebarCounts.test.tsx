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

test('the inbox count is a red pill, My tasks is a plain grey number, and both stop at 999+', () => {
  renderBoth()
  expect(screen.getByText('3').className).toContain('rounded-full')
  expect(screen.getByText('3').className).toContain('bg-danger-tint')
  expect(screen.getByText('12').className).toContain('text-muted-foreground')
  expect(screen.getByText('12').className).not.toContain('rounded-full')
})

test('My tasks shows its count at 0 and caps at 999+', () => {
  const view = render(
    <MemoryRouter>
      <Sidebar {...base} inbox={1200} myTasks={0} onSearch={() => {}} onRecord={() => {}} onCollapse={() => {}} onNewProject={() => {}} />
    </MemoryRouter>,
  )
  expect(screen.getByRole('link', { name: /My tasks/ }).textContent).toBe('My tasks0')
  expect(screen.getByText('999+')).toBeTruthy()
  view.unmount()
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
