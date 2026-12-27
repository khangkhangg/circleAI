import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { useState } from 'react'
import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LinkedTasks, type LinkedTask } from './work'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

const task = (id: string, title: string): LinkedTask => ({ id, title, status: 'todo' })

test('only the types that have links show, each under its own heading', () => {
  render(<LinkedTasks blockedBy={[task('a', 'Gate')]} blocks={[]} extra={{ caused_by: [task('b', 'Login change')], tests: [task('c', 'Login page')], tested_by: [task('d', 'Login case')] }} />)
  expect(screen.getAllByRole('heading', { level: 4 }).map((heading) => heading.textContent)).toEqual(['Blocked by', 'Tests', 'Tested by', 'Caused by'])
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

/** The 390 px checks: a matchMedia stand-in with a setter that tells the hook. */
const realMatchMedia = window.matchMedia
function setNarrow(narrow: boolean) {
  const listeners = new Set<() => void>()
  const media = { matches: narrow, addEventListener: (_: string, fn: () => void) => listeners.add(fn), removeEventListener: (_: string, fn: () => void) => listeners.delete(fn) }
  window.matchMedia = (() => media) as unknown as typeof window.matchMedia
  return (value: boolean) => { media.matches = value; listeners.forEach((fn) => fn()) }
}

function Menu({ links, ...props }: { links: LinkedTask[]; onAdd?: (side: string) => void; onOpen?: (task: LinkedTask) => void; onRemove?: (task: LinkedTask) => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return <LinkedTasks blockedBy={links} blocks={[]} menuOpen={menuOpen} onMenuOpenChange={setMenuOpen} {...(props as object)} />
}

describe('at 390 px', () => {
  afterEach(() => { window.matchMedia = realMatchMedia })

  test('over 3 links it starts collapsed with a one line summary, then follows the screen width', () => {
    const set = setNarrow(true)
    render(<Menu links={['a', 'b', 'c', 'd'].map((id) => task(id, id === 'a' ? 'Gate' : `T ${id}`))} />)
    expect(screen.getByText('Blocked by Gate and 3 more')).toBeTruthy()
    expect(screen.queryByText('T b')).toBeNull()
    act(() => set(false))
    expect(screen.getByText('T b')).toBeTruthy()
  })

  test('the Add link menu is a bottom sheet with four types that Esc closes', async () => {
    setNarrow(true)
    const added: string[] = []
    render(<Menu links={[]} onAdd={(side) => added.push(side)} />)
    await userEvent.click(screen.getByRole('button', { name: /Add link/ }))
    const sheet = screen.getByRole('dialog', { name: 'Add link' })
    expect(within(sheet).getAllByRole('button').length).toBe(4)
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: /Add link/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Tests' }))
    expect(added).toEqual(['tests'])
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('rows show the type at the right and no group headings', () => {
    setNarrow(true)
    render(<Menu links={[task('a', 'Gate')]} />)
    expect(screen.queryAllByRole('heading', { level: 4 }).length).toBe(0)
    expect(screen.getAllByText('Blocked by').length).toBe(1)
  })
})

test('a row click opens the task, the remove button does not', async () => {
  const opened: string[] = []
  const removed: string[] = []
  render(<Menu links={[task('a', 'Gate')]} onOpen={(item) => opened.push(item.id)} onRemove={(item) => removed.push(item.id)} />)
  await userEvent.click(screen.getByText('Gate'))
  await userEvent.click(screen.getByRole('button', { name: /Remove link to Gate/ }))
  expect(opened).toEqual(['a'])
  expect(removed).toEqual(['a'])
})

test('while the links load the header shows a skeleton line', () => {
  render(<LinkedTasks loading blockedBy={[]} blocks={[]} />)
  expect(document.querySelector('[data-slot="skeleton"]')).toBeTruthy()
  expect(screen.getByText('Linked tasks')).toBeTruthy()
})

test('the Linked tasks heading uses the same 14 px panel heading as the other sections', () => {
  render(<LinkedTasks blockedBy={[task('a', 'Gate')]} blocks={[]} onAdd={() => {}} />)
  expect(screen.getByRole('heading', { name: 'Linked tasks' }).className).toContain('text-base')
})
