import { afterEach, expect, mock, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { DatePicker } from './DatePicker'

afterEach(cleanup)

test('quick mode offers Today, Tomorrow, Next week and No date; the default keeps Clear', () => {
  const onChange = mock(() => {})
  const view = render(<DatePicker quick startValue={null} value={null} onClear={() => {}} onChange={onChange} />)
  for (const name of ['Today', 'Tomorrow', 'Next week', 'No date']) expect(screen.getByRole('button', { name })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'Tomorrow' }))
  expect(onChange).toHaveBeenCalledTimes(1)
  view.unmount()
  render(<DatePicker startValue={null} value={null} onClear={() => {}} onChange={onChange} />)
  expect(screen.queryByRole('button', { name: 'Today' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Clear' })).toBeTruthy()
})
