import { afterEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { ProjectTimelineRow } from './okr'

afterEach(cleanup)

const row = (to: number) => render(<ProjectTimelineRow rank={1} name="P" badge="on-track" detail="" from={10} to={to} done={0} diamonds={[]} today={50} label="42 of 87" />).container

test('a count by a bar that runs to the edge sits 18 px in from it, on a ground of its own', () => {
  const box = row(100)
  const text = box.querySelector('text')!
  expect(text.getAttribute('text-anchor')).toBe('end')
  expect(text.getAttribute('x')).toBe('-18')
  expect(box.querySelector('svg svg rect')).not.toBeNull()
})

test('a count by a short bar sits right of it', () => {
  expect(row(40).querySelector('text')!.getAttribute('text-anchor')).toBe('start')
})

test('a bar that starts before the window has an arrow', () => {
  const box = render(<ProjectTimelineRow rank={1} name="P" badge="on-track" detail="" from={0} to={50} done={0} diamonds={[]} today={50} offLeft />).container
  expect(box.textContent).toContain('←')
})
