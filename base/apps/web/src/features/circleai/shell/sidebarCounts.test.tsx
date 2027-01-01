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
  expect(screen.getAllByText('3')[0].className).toContain('rounded-full')
  expect(screen.getAllByText('3')[0].className).toContain('bg-danger-tint')
  expect(screen.getAllByText('12')[0].className).toContain('text-muted-foreground')
  expect(screen.getAllByText('12')[0].className).not.toContain('rounded-full')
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

test('the collapsed rail shows the inbox and My tasks counts as a small dot, the number stays in the open sidebar', () => {
  const { container } = renderBoth()
  expect(container.querySelectorAll('nav [data-count-dot]').length).toBe(2)
  expect(screen.getAllByText('3').length).toBe(1)
  expect(container.querySelector('nav [data-count-dot]')?.textContent).toBe('')
  expect(screen.getAllByText('12').length).toBe(1)
  expect(screen.getByRole('link', { name: /Inbox, 3/ })).toBeTruthy()
    expect(screen.getAllByRole('link', { name: /My tasks, 12 open/ }).length).toBe(2)
})

test('the collapsed rail is 72 px wide', () => {
  const css = readFileSync(`${import.meta.dir}/../../../index.css`, 'utf8')
  expect(css).toContain('--spacing-rail: 72px')
})

test('the rail lists the pages in the same order as the open sidebar', () => {
  const { container } = renderBoth()
  const names = (nav: Element) => [...nav.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((href) => /^\/(inbox|my-tasks|projects|objectives|insights)$/.test(href ?? ''))
  const [sidebar, rail] = [...container.querySelectorAll('nav')]
  expect(names(rail)).toEqual(names(sidebar))
  expect(names(rail)).toEqual(['/inbox', '/my-tasks', '/projects', '/objectives', '/insights'])
})
