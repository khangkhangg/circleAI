import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { pageName, useDocumentTitle } from './useDocumentTitle'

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

test('a path without a name keeps plain CircleAI, and a project page takes its own name', () => {
  expect(titleAt('/f/some-form')).toBe('CircleAI')
  expect(pageName('/projects/abc/notes')).toBe('Notes')
  expect(pageName('/')).toBeUndefined()
})
