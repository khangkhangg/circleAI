import { afterEach, beforeEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LinkedTasks, type LinkedTask } from './work'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

const task = (id: string, title: string): LinkedTask => ({ id, title, status: 'todo' })

test('only the types that have links show, each under its own heading', () => {
  render(<LinkedTasks blockedBy={[task('a', 'Gate')]} blocks={[]} extra={{ caused_by: [task('b', 'Login change')], tests: [task('c', 'Login page')], tested_by: [task('d', 'Login case')] }} />)
  expect(screen.getAllByRole('heading', { level: 4 }).map((heading) => heading.textContent)).toEqual(['Blocked by', 'Caused by', 'Tests', 'Tested by'])
  expect(screen.getByText('Login change')).toBeTruthy()
})

test('the heading shows the count and there is one Add link button, not one per type', () => {
  render(<LinkedTasks blockedBy={[task('a', 'Gate')]} blocks={[task('b', 'Ship')]} onAdd={() => {}} />)
  expect(screen.getByText('2')).toBeTruthy()
  expect(screen.getAllByRole('button', { name: /Add link/ }).length).toBe(1)
})

test('with no links only the heading and the Add link button show', () => {
  render(<LinkedTasks blockedBy={[]} blocks={[]} onAdd={() => {}} />)
  expect(screen.queryAllByRole('heading', { level: 4 }).length).toBe(0)
  expect(screen.getByRole('button', { name: /Add link/ })).toBeTruthy()
})

test('five rows show, then Show N more reveals the rest', async () => {
  const many = Array.from({ length: 7 }, (_, index) => task(`t${index}`, `Task ${index}`))
  render(<LinkedTasks blockedBy={many} blocks={[]} />)
  expect(screen.queryByText('Task 5')).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'Show 2 more' }))
  expect(screen.getByText('Task 6')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Show less' }))
  expect(screen.queryByText('Task 6')).toBeNull()
})

test('the section collapses and the choice is remembered', async () => {
  const view = render(<LinkedTasks blockedBy={[task('a', 'Gate')]} blocks={[]} />)
  expect(screen.getByText('Gate')).toBeTruthy()
  await userEvent.click(screen.getByRole('button', { name: 'Collapse' }))
  expect(screen.queryByText('Gate')).toBeNull()
  view.unmount()
  render(<LinkedTasks blockedBy={[task('a', 'Gate')]} blocks={[]} />)
  expect(screen.queryByText('Gate')).toBeNull()
})
