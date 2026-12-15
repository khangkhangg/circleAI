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

test('the today line runs whole when no count is on it', () => {
  const box = render(<ProjectTimelineRow rank={1} name="P" badge="on-track" detail="" from={10} to={20} done={0} diamonds={[]} today={50} label="0 of 0" track={1000} />).container
  expect(box.querySelector('line.stroke-primary')!.getAttribute('y2')).toBe('100%')
})

test('a bar that runs past the window has a 22 px arrow on the right', () => {
  const box = render(<ProjectTimelineRow rank={1} name="P" badge="on-track" detail="" from={10} to={100} done={0} diamonds={[]} today={50} label="1 of 2" offRight />).container
  expect(box.textContent).toContain('→')
  expect(box.querySelector('svg svg rect')!.getAttribute('width')).toBe('22')
})

test('a count that would sit on the Today line starts 8 px right of it', () => {
  const box = render(<ProjectTimelineRow rank={1} name="P" badge="on-track" detail="" from={45} to={45} done={0} diamonds={[]} today={50} label="0 of 0" track={1000} />).container
  const at = Number(box.querySelector('svg svg rect')!.getAttribute('x'))
  expect(45 * 10 + at).toBeGreaterThanOrEqual(50 * 10 + 8)
})
