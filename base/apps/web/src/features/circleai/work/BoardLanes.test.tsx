import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { BoardView } from './BoardView'
import { BulkBar } from './BulkBar'
import { dropCaption, GroupByMenu, LaneHeader, laneOf, NO_OWNER } from './Lanes'

afterEach(cleanup)

const statuses = [
  { id: 'todo', name: 'Todo', category: 'unstarted', position: 1 },
  { id: 'done', name: 'Done', category: 'completed', position: 2 },
]
const task = (id: string, owner?: string, estimate?: number) => ({ id, title: `Task ${id}`, status_id: 'todo', updated_at: '2026-01-01', assignee_ids: owner ? [owner] : [], estimate }) as unknown as TaskRecord
const loads = new Map([['p', { load: 13, capacity: 10 }], ['t', { load: 6, capacity: 10 }]])
const members = [{ id: 'p', name: 'Priya Nair' }, { id: 't', name: 'Tomas Silva' }]

test('a drop in another lane names both loads', () => {
  const text = dropCaption({ task: task('a', 'p', 3), toId: 't', members, loads, unit: 'points', numbers: true })
  expect(text).toBe('Assign to Tomas Silva. Tomas 6 to 9 of 10 pts. Priya 13 to 10 pts.')
})

test('a member sees no numbers for other people', () => {
  expect(dropCaption({ task: task('a', 'p', 3), toId: 't', members, loads, unit: 'points', numbers: false })).toBe('Assign to Tomas Silva.')
  expect(dropCaption({ task: task('a', 'p', 3), toId: NO_OWNER, members, loads, unit: 'points', numbers: false })).toBe('Clear the owner.')
})

test('lane header says over by and folds', () => {
  const toggle = mock(() => {})
  render(<LaneHeader name="Priya Nair" tasks={[]} load={{ load: 13, capacity: 10 }} unit="points" numbers folded={false} onToggle={toggle} />)
  expect(screen.getByText('Over by 3')).not.toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /Priya Nair/ }))
  expect(toggle).toHaveBeenCalled()
})

test('lane header notes the tasks that add no load yet only when there are some and numbers are shown', () => {
  const { rerender } = render(<LaneHeader name="Priya Nair" tasks={[]} load={{ load: 3, capacity: 10, uncounted: 2 }} unit="points" numbers folded={false} onToggle={() => {}} />)
  expect(screen.getByText('+2 not counted').getAttribute('title')).toContain('Not counted in the load yet')
  rerender(<LaneHeader name="Priya Nair" tasks={[]} load={{ load: 3, capacity: 10, uncounted: 0 }} unit="points" numbers folded={false} onToggle={() => {}} />)
  expect(screen.queryByText(/not counted/)).toBeNull()
  rerender(<LaneHeader name="Priya Nair" tasks={[]} load={{ load: 3, capacity: 10, uncounted: 2 }} unit="points" numbers={false} folded={false} onToggle={() => {}} />)
  expect(screen.queryByText(/not counted/)).toBeNull()
})

test('lanes hold their own cards and a drop in a lane re-assigns', () => {
  const moves: unknown[][] = []
  const lanes = [NO_OWNER, 't'].map((id) => ({ id, header: () => <h3>{`lane ${id}`}</h3> }))
  const { container } = render(<BoardView statuses={statuses as never} tasks={[task('a'), task('b', 't')]} card={(item) => ({ title: item.title, status: 'todo' }) as never} emptyColumns onMove={(...args) => moves.push(args.slice(1))} onOpen={() => {}} adding={() => null} lanes={lanes} laneOf={laneOf} />)
  expect(container.querySelectorAll('[data-board-column="t|todo"] [data-board-card]')).toHaveLength(1)
  const target = container.querySelector('[data-board-column="t|todo"]') as HTMLElement
  document.elementFromPoint = () => target
  const card = container.querySelector('[data-board-card="a"]') as HTMLElement
  fireEvent.pointerDown(card, { button: 0, clientX: 5, clientY: 5, pointerType: 'mouse' })
  fireEvent.pointerMove(window, { clientX: 200, clientY: 200 })
  fireEvent.pointerUp(window, { clientX: 200, clientY: 200 })
  expect(moves).toEqual([['todo', 't']])
})

test('X, shift click and the checkbox pick cards', () => {
  const picked: string[] = []
  render(<BoardView statuses={statuses as never} tasks={[task('a')]} card={(item) => ({ title: item.title, status: 'todo' }) as never} emptyColumns onOpen={() => {}} adding={() => null} onToggle={(id) => picked.push(id)} />)
  const title = screen.getByRole('button', { name: 'Task a' })
  fireEvent.keyDown(title, { key: 'x' })
  fireEvent.click(title, { shiftKey: true })
  fireEvent.click(screen.getByRole('button', { name: 'Select Task a' }))
  expect(picked).toEqual(['a', 'a', 'a'])
})

test('the bulk bar counts cards and points and assigns the batch', () => {
  const onAssign = mock(() => {})
  render(<BulkBar tasks={[task('a', undefined, 3), task('b', undefined, 4)]} statuses={statuses as never} members={members} loads={loads} unit="points" numbers me="p" onAssign={onAssign} onStatus={() => {}} onClear={() => {}} />)
  expect(screen.getByText('2 selected, 7 pts')).not.toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Assign to' }))
  fireEvent.click(screen.getByText('Tomas Silva'))
  expect(onAssign).toHaveBeenCalledWith('t')
})

test('an empty lane says Drop a task here, and a free member says Free', () => {
  render(<BoardView statuses={statuses as never} tasks={[]} card={(item) => ({ title: item.title, status: 'todo' }) as never} emptyColumns={true} onMove={() => {}} onOpen={() => {}} adding={() => null} lanes={[{ id: 'p', header: () => <LaneHeader name="Priya Nair" tasks={[]} load={{ load: 0, capacity: 10 }} unit="points" numbers folded={false} onToggle={() => {}} /> }]} laneOf={() => 'p'} />)
  expect(screen.getByText('Drop a task here')).not.toBeNull()
  expect(screen.getByText('Free')).not.toBeNull()
})

test('the Group by menu checks the current choice and shows its key', async () => {
  render(<GroupByMenu byOwner onPick={() => {}} />)
  await userEvent.setup().click(screen.getByRole('button', { name: /Group by/ }))
  expect(screen.getByRole('menuitemradio', { name: /Owner/ }).getAttribute('aria-checked')).toBe('true')
  expect(screen.getByRole('menuitemradio', { name: /Status/ }).getAttribute('aria-checked')).toBe('false')
})

test('choosing a Group by option closes the menu and picks the value', async () => {
  const picked: boolean[] = []
  render(<GroupByMenu byOwner={false} onPick={(owner) => picked.push(owner)} />)
  await userEvent.setup().click(screen.getByRole('button', { name: /Group by/ }))
  await userEvent.setup().click(screen.getByRole('menuitemradio', { name: /Owner/ }))
  expect(picked).toEqual([true])
  await waitFor(() => expect(!!screen.queryByRole('menuitemradio', { name: /Owner/ })).toBe(false))
})

test('the drop caption tells two people with the same first name apart', () => {
  const twins = [{ id: 'a', name: 'Role Admin' }, { id: 't', name: 'Role Tester' }, { id: 'm', name: 'Maya Okafor' }]
  const text = dropCaption({ task: task('x', 'a', 3), toId: 't', members: twins, loads: new Map([['a', { load: 7, capacity: 10 }], ['t', { load: 6, capacity: 10 }]]), unit: 'points', numbers: true })
  expect(text).toContain('Role A. 7 to 4')
  expect(text).toContain('Role T. 6 to 9')
})

test('the lane load bar sits next to the numbers and Free shows at 0 with tasks', () => {
  render(<LaneHeader name="Role Member Two" tasks={[task('a')]} load={{ load: 0, capacity: 10 }} unit="points" numbers folded={false} onToggle={() => {}} />)
  expect(screen.getByText('Free')).not.toBeNull()
  expect(screen.getByTestId('lane-bar').className).not.toContain('ml-auto')
})

test('cards in an owner lane do not repeat the owner', () => {
  const view = (lanes?: { id: string; header: () => null }[]) => render(<BoardView statuses={statuses as never} tasks={[task('a', 'p')]} card={(item) => ({ title: item.title, status: 'todo', owner: 'Role Admin' }) as never} emptyColumns onMove={() => {}} onOpen={() => {}} adding={() => null} lanes={lanes} laneOf={() => 'p'} />)
  const { container } = view()
  expect(container.querySelector('[data-board-card] .ml-auto')).not.toBeNull()
  cleanup()
  expect(view([{ id: 'p', header: () => null }]).container.querySelector('[data-board-card] .ml-auto')).toBeNull()
})

test('a lane keeps the owner picker for the A key but hides it from sight', () => {
  render(<BoardView statuses={statuses as never} tasks={[task('a', 'p')]} card={(item) => ({ title: item.title, status: 'todo' }) as never} emptyColumns onMove={() => {}} onOpen={() => {}} adding={() => null} lanes={[{ id: 'p', header: () => null }]} laneOf={() => 'p'} ownerSlot={() => <i>picker</i>} />)
  expect(screen.getByText('picker').parentElement!.className).toContain('sr-only')
})

test('a phone lane hides empty statuses and says the rest in one line', () => {
  const { container } = render(<BoardView statuses={statuses as never} tasks={[task('a', 'p')]} card={(item) => ({ title: item.title, status: 'todo' }) as never} emptyColumns onMove={() => {}} onOpen={() => {}} adding={() => null} lanes={[{ id: 'p', header: () => null }]} laneOf={() => 'p'} />)
  expect(screen.getByText('1 Todo')).not.toBeNull()
  expect(container.querySelector('[data-board-column="p|done"]')!.className).toContain('max-sm:hidden')
  expect(container.querySelector('[data-board-column="p|todo"]')!.className).not.toContain('max-sm:hidden')
})
