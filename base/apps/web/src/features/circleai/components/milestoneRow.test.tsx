import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { MilestoneRow } from './lists'

afterEach(cleanup)

test('on a phone the chip sits under the title and the count is never clipped', () => {
  render(<MemoryRouter><MilestoneRow name="Core PMS" due="Wed 16 Dec" done={16} total={36} badge="at-risk" countHref="/x" /></MemoryRouter>)
  const count = screen.getByText('16 of 36')
  expect(count.className).toContain('whitespace-nowrap')
  expect(count.className).toContain('shrink-0')
  expect(count.closest('span[class*="flex"]')?.className).not.toContain('flex-wrap')
  const chip = screen.getByText(/risk/i).closest('span[class*="col-span-full"]')
  expect(chip?.className).toContain('max-md:col-span-full')
})
