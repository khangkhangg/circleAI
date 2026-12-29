import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { pageName, useDocumentTitle, useProjectTitle } from './useDocumentTitle'

afterEach(cleanup)

function Probe() {
  useDocumentTitle()
  return null
}
const titleAt = (path: string) => {
  render(<MemoryRouter initialEntries={[path]}><Probe /></MemoryRouter>)
  return document.title
}

test('a page title is the page name, then CircleAI', () => {
  expect(titleAt('/inbox')).toBe('Inbox · CircleAI')
  cleanup()
  expect(titleAt('/projects/abc/work')).toBe('Work · CircleAI')
})

test('check-in, alignment and a project home have names', () => {
  expect(titleAt('/check-in')).toBe('Check-in · CircleAI')
  expect(titleAt('/alignment')).toBe('Alignment · CircleAI')
  cleanup()
  expect(titleAt('/projects/abc/home')).toBe('Home · CircleAI')
})

test('a path without a name keeps plain CircleAI, and a project page takes its own name', () => {
  expect(titleAt('/f/some-form')).toBe('CircleAI')
  expect(pageName('/projects/abc/notes')).toBe('Notes')
  expect(pageName('/')).toBeUndefined()
})

function Home({ name }: { name?: string }) {
  useProjectTitle(name)
  return null
}

test('a project Home takes the project name, then CircleAI, and gives it back when it closes', () => {
  const view = render(
    <MemoryRouter initialEntries={['/projects/abc/home']}>
      <Probe />
      <Home name="Meridian" />
    </MemoryRouter>,
  )
  expect(document.title).toBe('Meridian · CircleAI')
  view.rerender(<MemoryRouter initialEntries={['/projects/abc/home']}><Probe /></MemoryRouter>)
  expect(document.title).not.toContain('Meridian')
})

test('the workload page is named Workload', () => {
  expect(titleAt('/workload')).toBe('Workload · CircleAI')
})
