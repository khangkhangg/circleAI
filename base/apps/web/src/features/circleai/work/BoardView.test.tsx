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
