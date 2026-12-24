import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { SidePanel } from './overlays'

afterEach(cleanup)

/** UA01 and UA04: the head keeps the Close button inside the panel width and the panel never scrolls sideways. */
test('the panel clips sideways overflow and its head holds the Close button', () => {
  render(<SidePanel label="Task" onClose={() => {}}>body</SidePanel>)
  const panel = screen.getByRole('region', { name: 'Task' })
  expect(panel.className).toContain('overflow-x-hidden')
  expect(panel.className).toContain('min-w-0')
  expect(panel.querySelector('header')!.contains(screen.getByRole('button', { name: 'Close panel' }))).toBe(true)
})
