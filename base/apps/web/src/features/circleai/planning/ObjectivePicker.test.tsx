import { afterAll, afterEach, beforeAll, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ObjectivePicker } from './ObjectivePicker'

afterEach(cleanup)
const options = [
  { id: 'o1', name: 'Grow revenue', group: 'Yours', hint: '2 key results' },
  { id: 'o2', name: 'Cut churn', group: 'Suggested', hint: '1 key result' },
  { id: 'o3', name: 'Launch Hue', group: 'All objectives', hint: '3 key results' },
]
const setup = (selected: string[] = []) => {
  const onChange = mock((_ids: string[]) => {})
  render(<ObjectivePicker options={options} selected={selected} onChange={onChange} />)
  return onChange
}

test('opening lists the groups with the key result counts', () => {
  setup()
  fireEvent.click(screen.getByRole('combobox'))
  expect(screen.getByText('Yours')).toBeTruthy()
  expect(screen.getByText('Suggested')).toBeTruthy()
  expect(screen.getByText('2 key results')).toBeTruthy()
})

test('typing filters and shows No match for nothing', () => {
  setup()
  fireEvent.click(screen.getByRole('combobox'))
  fireEvent.change(screen.getByPlaceholderText('Search objectives'), { target: { value: 'churn' } })
  expect(screen.queryByText('Grow revenue')).toBeNull()
  fireEvent.change(screen.getByPlaceholderText('Search objectives'), { target: { value: 'zzz' } })
  expect(screen.getByText('No match')).toBeTruthy()
})

test('picking adds the objective and keeps the list open', () => {
  const onChange = setup(['o1'])
  fireEvent.click(screen.getByRole('combobox'))
  fireEvent.click(screen.getByText('Cut churn'))
  expect(onChange).toHaveBeenCalledWith(['o1', 'o2'])
  expect(screen.getByPlaceholderText('Search objectives')).toBeTruthy()
})

test('a chip has a remove button', () => {
  const onChange = setup(['o1', 'o2'])
  fireEvent.click(screen.getByRole('button', { name: 'Remove Grow revenue' }))
  expect(onChange).toHaveBeenCalledWith(['o2'])
})

test('Escape closes the list', async () => {
  setup()
  fireEvent.click(screen.getByRole('combobox'))
  fireEvent.keyDown(screen.getByPlaceholderText('Search objectives'), { key: 'Escape' })
  await waitFor(() => expect(!!screen.queryByPlaceholderText('Search objectives')).toBe(false))
})

test('Backspace on the field removes the last chip', () => {
  const onChange = setup(['o1', 'o2'])
  fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Backspace' })
  expect(onChange).toHaveBeenCalledWith(['o1'])
})

test('arrow Down and Enter pick a row', () => {
  const onChange = setup()
  fireEvent.click(screen.getByRole('combobox'))
  const input = screen.getByPlaceholderText('Search objectives')
  fireEvent.keyDown(input, { key: 'ArrowDown' })
  fireEvent.keyDown(input, { key: 'Enter' })
  expect(onChange).toHaveBeenCalledTimes(1)
})

test('a chosen objective keeps its full name in a title and the picker has a readable width', () => {
  setup(['o1'])
  expect(screen.getByText('Grow revenue').getAttribute('title')).toBe('Grow revenue')
  expect(document.querySelector('.w-full.min-w-0')).not.toBeNull()
})

test('a long objective name wraps in a list that grows to 28rem instead of cutting', () => {
  const long = 'PWA to market: launch the patient wallet in three provinces before the dry season'
  render(<ObjectivePicker options={[{ id: 'o9', name: long, group: 'Yours', hint: '1 key result' }]} selected={[]} onChange={() => {}} />)
  fireEvent.click(screen.getByRole('combobox'))
  const name = screen.getByText(long)
  expect(name.className).not.toContain('truncate')
  expect(name.className).toContain('wrap-break-word')
  expect(name.closest('[data-slot="popover-content"]')?.className ?? document.body.innerHTML).toContain('max-w-md')
})

// Base UI waits for a closing menu's animations, and happy-dom's never finish: each Escape took 40 s. There are none here to wait for.
beforeAll(() => { (globalThis as { BASE_UI_ANIMATIONS_DISABLED?: boolean }).BASE_UI_ANIMATIONS_DISABLED = true })
afterAll(() => { (globalThis as { BASE_UI_ANIMATIONS_DISABLED?: boolean }).BASE_UI_ANIMATIONS_DISABLED = false })
