import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { StatusBadge } from './labels'
import { StatusButton } from './lists'
import { SLOT } from '../home/layout'

afterEach(cleanup)

test('a status control given the slot class is 24 px with no 32 px control size', () => {
  render(<StatusButton status="todo" className={SLOT} />)
  const icon = screen.getByRole('img')
  expect(icon.className).toContain('size-6')
  expect(icon.className).not.toContain('size-control')
  expect(icon.className).not.toMatch(/\bpx-/)
})

test('the same holds when the control is a button', () => {
  render(<StatusButton status="todo" onClick={() => {}} className={SLOT} />)
  const button = screen.getByRole('button')
  expect(button.className).toContain('size-6')
  expect(button.className).not.toContain('size-control')
})

test('quiet chips have no fill, and At risk and Missed keep a light tint', () => {
  render(<><StatusBadge kind="overdue">Late</StatusBadge><StatusBadge kind="overdue" strong>Gone</StatusBadge><StatusBadge kind="at-risk" /></>)
  expect(screen.getByText('Late').className).not.toContain('bg-')
  expect(screen.getByText('Gone').className).toContain('bg-danger-tint')
  expect(screen.getByText('At risk').className).toContain('bg-warn-tint')
})
