import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { TaskRow } from './lists'

afterEach(cleanup)

const task = { title: 'Pack boxes', status: 'todo' as const, due: 'Wed 16 Dec', overdue: 'Overdue 66 days', ai: false, unread: false }

test('an overdue row shows the words in red text, not a chip, so a column of them stays quiet', () => {
  render(<TaskRow cursor={false} task={task} onOpen={() => {}} onStatus={() => {}} selected={false} ticked={undefined} onTick={() => {}} rowId="t" actions={[]} />)
  const words = screen.getAllByText('Overdue 66 days')
  expect(words.length).toBeGreaterThan(0)
  for (const word of words) {
    expect(word.className).toContain('text-destructive')
    expect(word.className).not.toMatch(/\bbg-|\bborder\b|rounded/)
  }
})

test('a row with a menu keeps room on touch screens so the menu button does not cover the due date', () => {
  render(<TaskRow cursor={false} task={task} onOpen={() => {}} onStatus={() => {}} selected={false} ticked={undefined} onTick={() => {}} rowId="t" actions={[['Open', () => {}]]} />)
  expect(screen.getByRole('row').className).toContain('touch:pr-10')
})

test('label pills show on a row with the label colour', () => {
  render(<TaskRow cursor={false} task={{ ...task, labels: [{ name: 'Bug', color: '#eb5757' }] }} onOpen={() => {}} onStatus={() => {}} selected={false} ticked={undefined} onTick={() => {}} rowId="t" actions={[]} />)
  expect(screen.getByText('Bug').getAttribute('data-slot')).toBe('pill')
})
