import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'bun:test'
import { ObjectiveChips } from './ObjectiveChips'

afterEach(cleanup)

const objectives = Array.from({ length: 30 }, (_, n) => ({ id: `o${n}`, name: `Objective number ${n}` }))

test('the "+N more" chip opens with Enter, Escape closes it and focus returns', async () => {
  const user = userEvent.setup()
  render(<ObjectiveChips objectives={objectives} rows={[]} picked={[]} onChange={() => {}} />)
  const more = await screen.findByRole('button', { name: /more/ })
  await user.tab()
  more.focus()
  expect(document.activeElement).toBe(more)
  expect(more.getAttribute('aria-expanded')).toBe('false')
  await user.keyboard('{Enter}')
  expect(more.getAttribute('aria-expanded')).toBe('true')
  expect(screen.getByRole('combobox')).toBeTruthy()
  await user.keyboard('{Escape}')
  expect(more.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(more)
})
