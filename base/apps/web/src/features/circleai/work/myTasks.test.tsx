import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MyTasks, shortTitle } from './MyTasks'
import { ProjectSquare } from '../components/ProjectSquare'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'

const originalFetch = globalThis.fetch
afterEach(() => { cleanup(); globalThis.fetch = originalFetch })
const quiet = () => { globalThis.fetch = (async () => Response.json({ items: [], next_cursor: null })) as unknown as typeof fetch }

const day = (offset: number) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.toLocaleDateString('en-CA')}T12:00:00Z`
}
const task = (id: string, due: number | null) => ({
  id, title: `Task ${id}`, status_id: 'todo', project_id: 'p1', milestone_id: null, due_at: due === null ? null : day(due),
})
const statuses = [{ id: 'todo', name: 'To do', category: 'unstarted', position: 1, color: '#888888', project_id: 'p1', version: 1 }]

test('my tasks groups by OVERDUE, TODAY and UPCOMING with a project square under each title', async () => {
  quiet()
  const records = [task('a', -3), task('b', 0), task('c', 4), task('d', null)]
  const box = renderWithWorkspace(
    <MyTasks records={records as never} statuses={statuses as never} projects={[{ id: 'p1', name: 'Meridian' }] as never}
      milestones={[]} onOpen={() => {}} onStatus={() => {}} onNew={() => {}} />,
  ).container
  const heads = (await screen.findAllByRole('heading', { level: 2 })).map((head) => head.textContent)
  expect(heads).toEqual(['Overdue1', 'Today1', 'Upcoming1', 'No date1'])
  expect(box.querySelectorAll('[data-project-square]').length).toBe(4)
  expect(screen.getAllByText('Meridian').length).toBe(4)
})

test('a late due date is a red chip, a future one is plain text', async () => {
  quiet()
  renderWithWorkspace(
    <MyTasks records={[task('a', -3), task('c', 4)] as never} statuses={statuses as never} projects={[{ id: 'p1', name: 'Meridian' }] as never}
      milestones={[]} onOpen={() => {}} onStatus={() => {}} onNew={() => {}} />,
  )
  await screen.findAllByRole('heading', { level: 2 })
  const late = document.querySelector('[data-due-late]') as HTMLElement
  expect(late.className).toContain('text-danger')
  expect(late.className).toContain('bg-danger-tint')
  expect(document.querySelectorAll('[data-due-late]').length).toBe(1)
})

test('the project marker is a square with a small corner, not a dot', () => {
  const { container } = render(<ProjectSquare id="p1" />)
  const cls = container.firstElementChild!.className
  expect(cls).toContain('rounded-xs')
  expect(cls).not.toMatch(/rounded-(full|sm|md)/)
})

test('a project keeps its square colour', () => {
  const { container, rerender } = render(<ProjectSquare id="p1" />)
  const first = container.firstElementChild!.className
  rerender(<ProjectSquare id="p1" />)
  expect(container.firstElementChild!.className).toBe(first)
  expect(first).toMatch(/bg-chart-\d/)
})

test('my tasks shows a skeleton and no count while the tasks load', async () => {
  quiet()
  const box = renderWithWorkspace(
    <MyTasks records={[]} loading statuses={[] as never} projects={[]} milestones={[]} onOpen={() => {}} onStatus={() => {}} onNew={() => {}} />,
  ).container
  expect(box.textContent).not.toContain('0 open')
  expect(box.textContent).not.toContain('No open tasks')
})

test('my tasks tabs show no counts while the tasks load', async () => {
  quiet()
  const box = renderWithWorkspace(
    <MyTasks records={[]} loading statuses={[] as never} projects={[]} milestones={[]} onOpen={() => {}} onStatus={() => {}} onNew={() => {}} />,
  ).container
  expect(box.querySelectorAll('[role="tab"] .tabular-nums').length).toBe(0)
})

test('a row has one status control and no checkbox', async () => {
  quiet()
  const statuses = [{ id: 'todo', name: 'To do', category: 'unstarted', projectId: 'p1' }]
  renderWithWorkspace(
    <MyTasks records={[task('a', 2)] as never} statuses={statuses as never} projects={[{ id: 'p1', name: 'Meridian' }] as never} milestones={[]} onOpen={() => {}} onStatus={() => {}} onNew={() => {}} />,
  )
  expect(await screen.findByRole('button', { name: /Status: / })).toBeTruthy()
  expect(screen.queryByRole('checkbox')).toBeNull()
})

// A row whose project is not in the page's status list still gets a menu with items.
const statusMenu = async (known: unknown[]) => {
  const rec = (id: string, name: string, category: string) => ({ id, project_id: 'p9', name, description: null, color: '#888888', category, position: 1, version: 1 })
  globalThis.fetch = (async () => Response.json({ items: [rec('s1', 'Todo', 'unstarted'), rec('s2', 'Done', 'completed')], next_cursor: null })) as unknown as typeof fetch
  renderWithWorkspace(<MyTasks records={[{ ...task('a', 2), project_id: 'p9' }] as never} statuses={known as never} projects={[{ id: 'p9', name: 'New' }] as never} milestones={[]} onOpen={() => {}} onStatus={() => {}} onNew={() => {}} />)
  await userEvent.click(await screen.findByRole('button', { name: /Status: / }))
}

test('the status menu loads the statuses of a project the page did not load', async () => {
  await statusMenu([])
  expect(await screen.findByRole('menuitem', { name: 'Done' })).toBeTruthy()
  expect(screen.getAllByRole('menuitem').length).toBe(2)
})

test('the status menu uses the statuses the page already has', async () => {
  await statusMenu([{ id: 'x', name: 'Backlog', category: 'unstarted', projectId: 'p9', position: 1, version: 1 }])
  expect(await screen.findByRole('menuitem', { name: 'Backlog' })).toBeTruthy()
  expect(screen.getAllByRole('menuitem').length).toBe(1)
})

test('AF05: the Done toast names at most 40 characters of the title', () => {
  expect(shortTitle('Plan site')).toBe('Plan site')
  expect(shortTitle('x'.repeat(90))).toBe(`${'x'.repeat(40)}\u2026`)
})
