import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, test } from 'bun:test'
import { LoadBar } from './WorkloadPage'

afterEach(cleanup)

test('a member at 22 of 10 gets a coloured to-do segment and a danger over part', () => {
  const { container } = render(
    <LoadBar m={{ user: { id: 'u', name: 'U' }, capacity: 10, load: 22, done: 0, overdue: 0, blocked: 0, features_done: 0 } as never} />,
  )
  const track = container.firstElementChild as HTMLElement
  const todo = track.children[1] as HTMLElement
  expect(track.className).toContain('bg-hover')
  expect(todo.className).not.toContain('bg-hover')
  expect(todo.className).toContain('bg-muted-foreground')
  expect(todo.style.width).toBe('100%')
  expect(container.querySelector('[data-over]')?.className).toContain('bg-danger')
})
