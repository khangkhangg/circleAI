import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { ObjectiveChips } from './ObjectiveChips'

afterEach(cleanup)

test('the chip row keeps its height and shows the picker chip before it is measured', () => {
  const box = render(<ObjectiveChips objectives={[{ id: 'a', name: 'Grow' }]} rows={[]} picked={[]} onChange={() => {}} />).container
  const row = box.firstElementChild!
  expect(row.className).toContain('shrink-0')
  expect(row.className).toContain('min-h-8')
  expect(box.textContent).toContain('All objectives')
})

test('a picked chip carries a check mark', () => {
  const box = render(<ObjectiveChips objectives={[{ id: 'a', name: 'Grow' }]} rows={[]} picked={['a']} onChange={() => {}} />).container
  expect(box.querySelector('[aria-pressed="true"] svg')).not.toBeNull()
})

test('the "+N more" chip has the chevron of a picker', () => {
  const many = Array.from({ length: 40 }, (_, index) => ({ id: `o${index}`, name: `Objective number ${index}` }))
  const box = render(<ObjectiveChips objectives={many} rows={[]} picked={[]} onChange={() => {}} />).container
  const more = [...box.querySelectorAll('button')].find((button) => button.textContent?.includes('more'))!
  expect(more.querySelector('svg')).not.toBeNull()
})
