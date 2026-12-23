import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { StatTile } from './StatTile'

afterEach(cleanup)

test('a stat tile shows its label, number and one muted line', () => {
  render(<StatTile label="Open tasks" value={12} note="3 due this week" />)
  expect(screen.getByText('Open tasks')).toBeTruthy()
  expect(screen.getByText('12').className).toContain('text-xl')
  expect(screen.getByText('3 due this week').className).toContain('text-muted-foreground')
})

test('the sparkline needs two points and keeps the same x for every point', () => {
  const none = render(<StatTile label="A" value={1} history={[4]} />)
  expect(none.container.querySelector('svg[data-sparkline]')).toBeNull()
  cleanup()
  const { container } = render(<StatTile label="A" value={1} history={[1, 3, 2, 5]} />)
  const points = container.querySelector('svg[data-sparkline] polyline')!.getAttribute('points')!.split(' ')
  expect(points.length).toBe(4)
  expect(points.map((point) => Number(point.split(',')[0]))).toEqual([0, 20, 40, 60])
})

test('a bad note is red, a good one is green, the words stay', () => {
  render(<><StatTile label="A" value={1} note="2 overdue" tone="bad" /><StatTile label="B" value={1} note="up 4" tone="good" /></>)
  expect(screen.getByText('2 overdue').className).toContain('text-danger')
  expect(screen.getByText('up 4').className).toContain('text-ok')
})
