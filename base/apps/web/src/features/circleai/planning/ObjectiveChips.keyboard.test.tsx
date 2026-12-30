import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { ObjectivePicker } from './ObjectiveChips'

afterEach(cleanup)

const objectives = Array.from({ length: 30 }, (_, n) => ({ id: `o${n}`, name: `Objective number ${n}` }))

test('the Objectives picker opens with Enter, Escape closes it and focus returns', async () => {
  const user = userEvent.setup()
  render(<ObjectivePicker objectives={objectives} rows={[]} picked={[]} onChange={() => {}} />)
  const trigger = screen.getByRole('button', { name: 'All objectives' })
  await user.tab()
  expect(document.activeElement).toBe(trigger)
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  await user.keyboard('{Enter}')
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  expect(screen.getByRole('combobox')).toBeTruthy()
  await user.keyboard('{Escape}')
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(trigger)
})
