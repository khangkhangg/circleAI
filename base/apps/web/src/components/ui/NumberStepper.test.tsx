import { expect, test } from 'bun:test'
import { useState } from 'react'
import { fireEvent, screen } from '@testing-library/react'
import { render } from '@/test/render'
import { NumberStepper } from './NumberStepper'

function Harness({ start = 5 }: { start?: number }) {
  const [v, setV] = useState(start)
  return <NumberStepper label="Hours" value={v} onChange={setV} step={2} min={0} max={10} unit="h" />
}
const input = () => screen.getByRole('textbox', { name: 'Hours' }) as HTMLInputElement

test('plus and minus step the value', () => {
  render(<Harness />)
  fireEvent.click(screen.getByRole('button', { name: 'Increase Hours' }))
  expect(input().value).toBe('7')
  fireEvent.click(screen.getByRole('button', { name: 'Decrease Hours' }))
  fireEvent.click(screen.getByRole('button', { name: 'Decrease Hours' }))
  expect(input().value).toBe('3')
})

test('arrow keys step and clamp at max and min', () => {
  render(<Harness start={9} />)
  fireEvent.keyDown(input(), { key: 'ArrowUp' })
  expect(input().value).toBe('10')
  expect((screen.getByRole('button', { name: 'Increase Hours' }) as HTMLButtonElement).disabled).toBe(true)
  fireEvent.keyDown(input(), { key: 'ArrowDown' })
  expect(input().value).toBe('8')
})

test('typed value commits on blur and clamps', () => {
  render(<Harness />)
  fireEvent.change(input(), { target: { value: '99' } })
  fireEvent.blur(input())
  expect(input().value).toBe('10')
})

test('an arrow key steps from the typed number, not from the old value', () => {
  render(<Harness start={5} />)
  fireEvent.change(input(), { target: { value: '4' } })
  fireEvent.keyDown(input(), { key: 'ArrowUp' })
  expect(input().value).toBe('6')
})

test('arrow keys leave bad text alone and mark it invalid', () => {
  render(<Harness start={5} />)
  fireEvent.change(input(), { target: { value: 'abc' } })
  fireEvent.keyDown(input(), { key: 'ArrowUp' })
  expect(input().value).toBe('abc')
  expect(input().getAttribute('aria-invalid')).toBe('true')
})
