import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { DateWords } from './MilestoneEdit'

afterEach(cleanup)

test('words show the parsed date as a hint before Enter, and the picker stays next to them', () => {
  const onSave = mock()
  render(<DateWords value="2026-12-01" today={new Date('2026-12-16T12:00:00')} onSave={onSave} />)
  const words = screen.getByRole('textbox', { name: 'New date' })
  fireEvent.change(words, { target: { value: 'in 2 weeks' } })
  expect(screen.getByText(/30 Dec/)).toBeTruthy()
  fireEvent.keyDown(words, { key: 'Enter' })
  expect(onSave.mock.calls[0][0]).toBe('2026-12-30')
  expect(screen.getByLabelText('Pick a date')).toBeTruthy()
})

test('words that mean no date say so and do not save', () => {
  const onSave = mock()
  render(<DateWords value={null} today={new Date('2026-12-16T12:00:00')} onSave={onSave} />)
  const words = screen.getByRole('textbox', { name: 'New date' })
  fireEvent.change(words, { target: { value: 'whenever' } })
  expect(screen.getByText('Not a date yet')).toBeTruthy()
  fireEvent.keyDown(words, { key: 'Enter' })
  expect(onSave).not.toHaveBeenCalled()
})

test('a date that moved to next year shows the year and says next year', () => {
  render(<DateWords value={null} today={new Date('2026-12-16T12:00:00')} onSave={mock()} />)
  fireEvent.change(screen.getByRole('textbox', { name: 'New date' }), { target: { value: 'dec 1' } })
  expect(screen.getByRole('status').textContent).toContain('2027 (next year)')
})

test('a typed "Feb 12" saves on Enter, the same on every date field', () => {
  const onSave = mock()
  render(<DateWords value={null} today={new Date('2026-12-16T12:00:00')} onSave={onSave} />)
  const words = screen.getByRole('textbox', { name: 'New date' })
  fireEvent.change(words, { target: { value: 'Feb 12' } })
  fireEvent.keyDown(words, { key: 'Enter' })
  expect(onSave.mock.calls[0][0]).toBe('2027-02-12')
})
