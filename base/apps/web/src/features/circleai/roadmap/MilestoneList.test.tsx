import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, screen } from '@testing-library/react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { MilestoneList } from './MilestoneList'

afterEach(cleanup)
const task = (id: string) => ({ id, title: `Task ${id}`, due_at: null }) as TaskRecord
const group = { milestone: { id: 'm1', name: 'M1', target_at: '2026-12-18' }, features: [], tasks: Array.from({ length: 8 }, (_, i) => task(String(i))), done: 2, total: 8 }

test('a milestone lists its first 5 tasks and counts the rest', () => {
  renderWithWorkspace(<MilestoneList groups={[group as never]} workspaceId="w1" projectId="p1" canEdit={false} onAdd={() => {}} info={() => ({ status: 'todo' })} />, { path: '/' })
  expect(screen.getByText('2 of 8 done')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Show tasks' }))
  expect(screen.getAllByRole('listitem').filter((item) => !item.querySelector('li') && item.textContent?.includes('Task '))).toHaveLength(5)
  fireEvent.click(screen.getByRole('button', { name: '+3 more' }))
  expect(screen.getByText('Task 7')).toBeTruthy()
})

test('the milestone named by focusId is highlighted and scrolled to', () => {
  const scroll = (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView
  const spy = mock(() => {})
  ;(Element.prototype as { scrollIntoView?: unknown }).scrollIntoView = spy
  const other = { ...group, milestone: { id: 'm2', name: 'M2', target_at: '2027-01-01' } }
  renderWithWorkspace(<MilestoneList focusId="m2" groups={[group, other] as never[]} workspaceId="w1" projectId="p1" canEdit={false} onAdd={() => {}} />, { path: '/' })
  const marked = document.querySelectorAll('[data-focused="true"]')
  expect(marked).toHaveLength(1)
  expect(marked[0].textContent).toContain('M2')
  expect(spy).toHaveBeenCalled()
  ;(Element.prototype as { scrollIntoView?: unknown }).scrollIntoView = scroll
})

test('clicking a milestone name opens its editor with the typed date field', () => {
  renderWithWorkspace(<MilestoneList groups={[group] as never[]} workspaceId="w1" projectId="p1" canEdit onAdd={() => {}} info={() => ({ status: 'todo' })} />, { path: '/' })
  fireEvent.click(screen.getByRole('button', { name: 'Edit M1' }))
  expect(screen.getByLabelText('New date')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Change date' })).toBeTruthy()
})

test('Add milestone is a row at the end of the list', () => {
  renderWithWorkspace(<MilestoneList groups={[group] as never[]} workspaceId="w1" projectId="p1" canEdit onAdd={() => {}} info={() => ({ status: 'todo' })} />, { path: '/' })
  expect(screen.getByRole('button', { name: 'Add milestone' })).toBeTruthy()
})

const mount = (milestone: object = group.milestone, canEdit = true) => renderWithWorkspace(<MilestoneList groups={[{ ...group, milestone } as never]} workspaceId="w1" projectId="p1" canEdit={canEdit} onAdd={() => {}} info={() => ({ status: 'todo' })} />, { path: '/' })

test('the count links to the same tasks on Work', () => {
  mount()
  expect(screen.getByRole('link', { name: '2 of 8 done' }).getAttribute('href')).toBe('/projects/p1/work?milestone=m1')
})

test('every milestone row has the shared menu with its verbs', async () => {
  mount()
  fireEvent.click(screen.getByRole('button', { name: 'Actions for M1' }))
  for (const name of ['Open', 'Rename', 'Open on Work', 'Copy link', 'Delete']) expect(await screen.findByRole('menuitem', { name })).toBeTruthy()
})

test('a reader without edit rights gets no Rename and no Delete', async () => {
  mount(group.milestone, false)
  fireEvent.click(screen.getByRole('button', { name: 'Actions for M1' }))
  expect(await screen.findByRole('menuitem', { name: 'Copy link' })).toBeTruthy()
  expect(screen.queryByRole('menuitem', { name: 'Delete' })).toBeNull()
  expect(screen.queryByRole('menuitem', { name: 'Rename' })).toBeNull()
})

test('a milestone without a date shows No date as a button that opens the date field', () => {
  mount({ id: 'm1', name: 'M1', target_at: null })
  fireEvent.click(screen.getByRole('button', { name: 'No date' }))
  expect(screen.getByLabelText('New date')).toBeTruthy()
  expect(document.activeElement).toBe(screen.getByLabelText('New date'))
})

test('without edit rights No date is plain text', () => {
  mount({ id: 'm1', name: 'M1', target_at: null }, false)
  expect(screen.getByText('No date')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'No date' })).toBeNull()
})

test('the date field shows the parsed day live, and Escape closes the editor', () => {
  mount()
  fireEvent.click(screen.getByRole('button', { name: 'Edit M1' }))
  fireEvent.change(screen.getByLabelText('New date'), { target: { value: 'dec 20' } })
  expect(screen.getByRole('status').textContent).toMatch(/20/)
  fireEvent.keyDown(screen.getByLabelText('New date'), { key: 'Escape' })
  expect(screen.queryByLabelText('New date')).toBeNull()
})

test('Tab in the name moves the cursor to the date', () => {
  mount()
  fireEvent.click(screen.getByRole('button', { name: 'Edit M1' }))
  fireEvent.click(screen.getByRole('button', { name: 'Rename M1' }))
  fireEvent.keyDown(screen.getByLabelText('Rename M1'), { key: 'Tab' })
  expect(document.activeElement).toBe(screen.getByLabelText('New date'))
})
