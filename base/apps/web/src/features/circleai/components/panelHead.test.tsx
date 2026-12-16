import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { SidePanel } from './overlays'

afterEach(cleanup)

test('the panel head keeps its label whole and lets a long crumb give way', () => {
  render(<SidePanel label="Task" onClose={() => {}} actions={<button type="button">Copy link</button>}>x</SidePanel>)
  const label = screen.getByText('Task')
  expect(label.className).toContain('shrink-0')
  expect(label.className).toContain('whitespace-nowrap')
  expect(label.parentElement!.className).toContain('min-w-16')
})
