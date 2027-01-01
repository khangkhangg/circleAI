import { afterEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { BoardView } from './BoardView'

afterEach(cleanup)

const statuses = [
  { id: 'open', name: 'Todo', category: 'unstarted', position: 1 },
  { id: 'doing', name: 'Doing', category: 'started', position: 2 },
  { id: 'done', name: 'Done', category: 'completed', position: 3 },
] as never
const task = (n: number, status_id: string) => ({ id: `t${n}`, title: `Task ${n}`, status_id, updated_at: `2026-01-${String(n % 28 + 1).padStart(2, '0')}` }) as unknown as TaskRecord
const show = (tasks: TaskRecord[]) => render(<BoardView statuses={statuses} tasks={tasks} emptyColumns card={(item) => ({ title: item.title, status: 'todo' }) as never} onOpen={() => {}} adding={() => null} />)

test('Done keeps 4 cards and the rest opens in place', () => {
  show(Array.from({ length: 10 }, (_, index) => task(index, 'done')))
  expect(screen.getAllByText(/^Task \d/)).toHaveLength(4)
  fireEvent.click(screen.getByRole('button', { name: '6 older' }))
  expect(screen.getAllByText(/^Task \d/)).toHaveLength(10)
})

test('other columns show 30 cards and Show N more', () => {
  show(Array.from({ length: 35 }, (_, index) => task(index, 'open')))
  expect(screen.getAllByText(/^Task \d/)).toHaveLength(30)
  fireEvent.click(screen.getByRole('button', { name: 'Show 5 more' }))
  expect(screen.getAllByText(/^Task \d/)).toHaveLength(35)
})

test('an empty column says No tasks', () => {
  show([task(1, 'open')])
  expect(screen.getAllByText('No tasks').length).toBe(2)
})

const board = (moves: string[]) => render(<BoardView statuses={statuses as never} tasks={[task(0, 'open')]} card={(item) => ({ title: item.title, status: 'todo' } as never)} emptyColumns onMove={(_, id) => moves.push(id)} onOpen={() => {}} adding={() => null} />)

test('Space lifts a card, an arrow picks the column, Space drops it', () => {
  const moves: string[] = []
  const { container } = board(moves)
  const title = screen.getByRole('button', { name: 'Task 0' })
  fireEvent.keyDown(title, { key: ' ' })
  fireEvent.keyDown(title, { key: 'ArrowRight' })
  expect(container.querySelector('[data-board-placeholder]')).not.toBeNull()
  expect(container.querySelector('[role=status]')?.textContent).toContain('Doing')
  fireEvent.keyDown(title, { key: ' ' })
  expect(moves).toEqual(['doing'])
})

test('Esc cancels a keyboard move', () => {
  const moves: string[] = []
  const { container } = board(moves)
  const title = screen.getByRole('button', { name: 'Task 0' })
  fireEvent.keyDown(title, { key: ' ' })
  fireEvent.keyDown(title, { key: 'ArrowRight' })
  fireEvent.keyDown(title, { key: 'Escape' })
  fireEvent.keyDown(title, { key: ' ' })
  expect(moves).toEqual([])
  expect(container.querySelector('[data-board-placeholder]')).toBeNull()
})

test('a pressed card lifts when the pointer moves, and Esc puts it back', () => {
  const moves: string[] = []
  board(moves)
  fireEvent.pointerDown(document.querySelector('[data-board-card]')!, { button: 0, clientX: 10, clientY: 10 })
  fireEvent(window, new MouseEvent('pointermove', { clientX: 60, clientY: 40 }))
  expect(document.body.querySelector('.fixed.shadow-float')).not.toBeNull()
  fireEvent.keyDown(window, { key: 'Escape' })
  expect(moves).toEqual([])
})

const ago = (days: number) => new Date(Date.now() - days * 864e5).toISOString()
const stale = (id: number, status_id: string, days: number) => ({ ...task(id, status_id), updated_at: ago(days) }) as unknown as TaskRecord

test('a card that nobody touched for 14 days says so in an amber chip, a done card never does', () => {
  render(<BoardView statuses={statuses as never} tasks={[stale(1, 'open', 15), stale(2, 'open', 10), stale(3, 'done', 30)]} card={(item) => ({ title: item.title, status: 'todo' }) as never} emptyColumns onOpen={() => {}} adding={() => null} />)
  expect(screen.getAllByText('No updates in 15 days').length).toBe(1)
  expect(screen.queryByText(/No updates in (1|30) days/)).toBeNull()
})

test('a card shows its points', () => {
  render(<BoardView statuses={statuses} tasks={[task(0, 'open')]} card={(item) => ({ title: item.title, status: 'todo' as never, points: '5 pts' })} emptyColumns onOpen={() => {}} adding={() => null} />)
  expect(screen.getByText('5 pts')).toBeTruthy()
})

test('a Done column that hides older cards says so in its header and with the count', () => {
  render(<BoardView statuses={statuses} tasks={[]} emptyColumns card={(item) => ({ title: item.title, status: 'todo' }) as never} onOpen={() => {}} adding={() => null} older={45} onOlder={() => {}} />)
  expect(screen.getByText('0 · 45 older')).toBeTruthy()
})

test('a card title is 44 px high under a coarse pointer', () => {
  render(<BoardView statuses={statuses} tasks={[task(0, 'open')]} card={(item) => ({ title: item.title, status: 'todo' }) as never} emptyColumns onOpen={() => {}} adding={() => null} />)
  expect(screen.getByText('Task 0').closest('button')?.className).toContain('touch:py-3')
  // the clamp sits on an inner span so the button padding never shows a clipped third line
  expect(screen.getByText('Task 0').className).toContain('line-clamp-2')
  expect(screen.getByText('Task 0').className).toContain('leading-normal')
})

test('a column header says its tasks and points, and nothing extra without points', () => {
  const pts = (id: number, n: number) => ({ ...task(id, 'open'), estimate: n }) as unknown as TaskRecord
  render(<BoardView statuses={statuses as never} tasks={[pts(1, 5), pts(2, 7), task(3, 'doing')]} card={(item) => ({ title: item.title, status: 'todo' }) as never} emptyColumns onMove={() => {}} onOpen={() => {}} adding={() => null} />)
  expect(screen.getByText('2 tasks, 12 pts')).toBeTruthy()
  expect(screen.getByText('1')).toBeTruthy()
})

test('an owner slot replaces the avatar, and two owners with the same initials get different colours', () => {
  const cards: Record<string, string> = { Task1: 'Priya Nair', Task2: 'Peter Nolan' }
  render(<BoardView statuses={statuses as never} tasks={[task(1, 'open'), task(2, 'open'), task(3, 'open')]} card={(item) => ({ title: item.title, status: 'todo', owner: cards[item.title.replace(' ', '')] }) as never} ownerSlot={(item) => (item.title === 'Task 3' ? <button type="button">Assign Task 3</button> : undefined)} emptyColumns onMove={() => {}} onOpen={() => {}} adding={() => null} />)
  expect(screen.getByRole('button', { name: 'Assign Task 3' })).toBeTruthy()
  const [a, b] = ['Priya Nair', 'Peter Nolan'].map((name) => screen.getByRole('img', { name }) as HTMLElement)
  expect(a.style.backgroundColor).not.toBe('')
  expect(a.style.backgroundColor).not.toBe(b.style.backgroundColor)
})

test('A on a card opens its assign picker', () => {
  const asked: string[] = []
  render(<BoardView statuses={statuses as never} tasks={[task(1, 'open')]} card={(item) => ({ title: item.title, status: 'todo' }) as never} onAssign={(item) => asked.push(item.id)} emptyColumns onMove={() => {}} onOpen={() => {}} adding={() => null} />)
  fireEvent.keyDown(screen.getByRole('button', { name: 'Task 1' }), { key: 'a' })
  expect(asked).toEqual(['t1'])
})

test('A opens the owner picker of the card under the pointer when nothing has focus', () => {
  const asked: string[] = []
  render(<BoardView statuses={statuses as never} tasks={[task(1, 'open')]} card={(item) => ({ title: item.title, status: 'todo' }) as never} emptyColumns={false} onMove={() => {}} onOpen={() => {}} onAdd={() => {}} adding={() => null} older={0} onOlder={() => {}} ticked={new Set()} onTick={() => {}} onAssign={(item) => asked.push(item.id)} />)
  fireEvent.pointerEnter(document.querySelector('[data-board-card="t1"]') as HTMLElement)
  fireEvent.keyDown(document.body, { key: 'a' })
  expect(asked).toEqual(['t1'])
})

test('a click on the card body opens the task, a ticked card is not opened', () => {
  const opened: string[] = []
  render(<BoardView statuses={statuses as never} tasks={[task(1, 'open')]} card={(item) => ({ title: item.title, status: 'todo' }) as never} emptyColumns onMove={() => {}} onOpen={(item) => opened.push(item.id)} onToggle={() => {}} adding={() => null} />)
  fireEvent.click(screen.getByText('Task 1'))
  fireEvent.click(document.querySelector('[data-board-card] > div')!)
  expect(opened).toEqual(['t1', 't1'])
})

test('the board scrolls as one: no column list has its own vertical scroller', async () => {
  const source = await Bun.file(new URL('./BoardView.tsx', import.meta.url)).text()
  const list = source.match(/<div data-board-list className="([^"]*)"/)?.[1] ?? 'missing'
  expect(list).not.toMatch(/overflow/)
  expect(source).toContain('min-w-65')
})

test('a chip counts the columns past the right edge and scrolls to them', () => {
  const rect = Element.prototype.getBoundingClientRect
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const column = this.getAttribute('data-board-column')
    const right = this.getAttribute('data-testid') === 'board-scroll' ? 300 : column ? { open: 150, doing: 290, done: 430 }[column] ?? 0 : 0
    return { left: 0, top: 0, width: right, height: 10, right, bottom: 10, x: 0, y: 0, toJSON: () => ({}) }
  }
  try {
    show([task(0, 'open')])
    expect(screen.getByRole('button', { name: '1 more column to the right' })).not.toBeNull()
  } finally {
    Element.prototype.getBoundingClientRect = rect
  }
})

test('no chip when every column fits', () => {
  show([task(0, 'open')])
  expect(screen.queryByRole('button', { name: /more column/ })).toBeNull()
})
