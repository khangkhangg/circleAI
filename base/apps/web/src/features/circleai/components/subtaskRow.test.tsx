import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { SubtaskRow } from './work'

afterEach(cleanup)

test('the sub-task checkbox hit area stays inside the row', () => {
  render(<SubtaskRow title="Write" done={false} onToggle={() => {}} />)
  const box = screen.getByRole('checkbox', { name: 'Write' })
  const row = box.closest('div[class*="min-h-row"]') as HTMLElement
  expect(row.className.split(' ')).toContain('touch:min-h-11')
  const classes = box.className.split(' ')
  // 44 px square on touch (the row is 44 px tall there), smaller than the row elsewhere, never wider than the row padding
  expect(classes).toContain('touch:after:-inset-3')
  expect(classes).not.toContain('after:-inset-3')
  expect(classes).toContain('after:-inset-y-1')
})
