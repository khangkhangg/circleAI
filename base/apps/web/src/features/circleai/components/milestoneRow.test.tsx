import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { MilestoneRow } from './lists'

afterEach(cleanup)

test('the count links to the Work list of the milestone, and stays plain text without a link', () => {
  render(<MemoryRouter><MilestoneRow name="Beta" due="Jan 5" done={16} total={36} countHref="/projects/p1/work?milestone=m1" /></MemoryRouter>)
  expect(screen.getByRole('link', { name: '16 of 36' }).getAttribute('href')).toBe('/projects/p1/work?milestone=m1')
  cleanup()
  render(<MemoryRouter><MilestoneRow name="Beta" due="Jan 5" done={16} total={36} /></MemoryRouter>)
  expect(screen.queryByRole('link')).toBeNull()
  expect(screen.getByText('16 of 36')).toBeTruthy()
})
