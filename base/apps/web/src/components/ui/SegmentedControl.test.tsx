import { expect, test } from 'bun:test'
import { useState } from 'react'
import { fireEvent, screen } from '@testing-library/react'
import { render } from '@/test/render'
import { SegmentedControl } from './SegmentedControl'

const options = [
  { value: 'a', label: 'Low', dot: 'bg-ok' },
  { value: 'b', label: 'Mid' },
  { value: 'c', label: 'High' },
]
function Harness() {
  const [v, setV] = useState('a')
  return <SegmentedControl label="Risk" options={options} value={v} onValueChange={setV} />
}

test('radiogroup with roving tabindex', () => {
  render(<Harness />)
  expect(screen.getByRole('radiogroup', { name: 'Risk' })).toBeTruthy()
  const radios = screen.getAllByRole('radio')
  expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['true', 'false', 'false'])
  expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1])
})

test('arrows move selection, wrap and focus; thumb slides', () => {
  render(<Harness />)
  const thumb = document.querySelector('[data-slot="segmented-thumb"]') as HTMLElement
  expect(thumb.style.transform).toBe('translateX(0%)')
  const first = screen.getByRole('radio', { name: 'Low' })
  fireEvent.keyDown(first, { key: 'ArrowRight' })
  expect(thumb.style.transform).toBe('translateX(100%)')
  expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Mid' }))
  fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowLeft' })
  fireEvent.keyDown(document.activeElement as Element, { key: 'ArrowLeft' })
  expect(thumb.style.transform).toBe('translateX(200%)')
  expect(screen.getByRole('radio', { name: 'High' }).getAttribute('aria-checked')).toBe('true')
})

test('click selects, dot renders, reduced motion class on thumb', () => {
  render(<Harness />)
  fireEvent.click(screen.getByRole('radio', { name: 'High' }))
  expect(screen.getByRole('radio', { name: 'High' }).getAttribute('aria-checked')).toBe('true')
  expect(document.querySelector('.bg-ok')).toBeTruthy()
  const thumb = document.querySelector('[data-slot="segmented-thumb"]') as HTMLElement
  expect(thumb.className).toContain('motion-reduce:transition-none')
  expect(thumb.className).toContain('--dur-base')
})

test('with no value selected there is no thumb', () => {
  render(<SegmentedControl label="Risk" options={options} value="" onValueChange={() => {}} />)
  expect(document.querySelector('[data-slot="segmented-thumb"]')).toBeNull()
  expect(screen.getAllByRole('radio').map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'false', 'false'])
})
