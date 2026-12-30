import { afterEach, expect, test } from 'bun:test'
import userEvent from '@testing-library/user-event'
import { cleanup, render, screen } from '@testing-library/react'
import { ObjectiveChips, ObjectivePicker } from './ObjectiveChips'

afterEach(cleanup)

const objectives = [{ id: 'a', name: 'Grow' }, { id: 'b', name: 'Retain' }]

test('with nothing chosen the picker has no count and there is no chip row', () => {
  const box = render(<><ObjectivePicker objectives={objectives} rows={[]} picked={[]} onChange={() => {}} /><ObjectiveChips objectives={objectives} picked={[]} onChange={() => {}} /></>).container
  expect(screen.getByRole('button', { name: 'All objectives' }).textContent).toBe('All objectives')
  expect(box.querySelector('[role="group"]')).toBeNull()
})

test('a chosen objective shows a count on the picker and a chip that removes it', async () => {
  const calls: string[][] = []
  render(<><ObjectivePicker objectives={objectives} rows={[]} picked={['a', 'b']} onChange={() => {}} /><ObjectiveChips objectives={objectives} picked={['a', 'b']} onChange={(ids) => calls.push(ids)} /></>)
  expect(screen.getByRole('button', { name: /Objectives/ }).textContent).toContain('2')
  await userEvent.setup().click(screen.getByRole('button', { name: 'Remove Grow' }))
  await userEvent.setup().click(screen.getByRole('button', { name: 'Clear objectives' }))
  expect(calls).toEqual([['b'], []])
})
