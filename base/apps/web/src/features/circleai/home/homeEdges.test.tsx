import { afterEach, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { MilestoneRow } from '../components/lists'
import { CHILD_PAD, DATE_CELL, ROW_BLEED, ROW_GRID, SLOT } from './layout'

afterEach(cleanup)
const source = readFileSync(new URL('./HomePage.tsx', import.meta.url), 'utf8')

test('every Home row bleeds its hover fill 8 px past the text edge, and children step in by one fixed 16 px', () => {
  expect(ROW_BLEED).toBe('-mx-2 px-2')
  expect(SLOT).toContain('size-6')
  expect(CHILD_PAD).toBe('pr-10 pl-14')
  expect(ROW_GRID).toContain('grid-cols-(--milestone-columns)')
  expect(DATE_CELL).toContain('text-right')
  expect(DATE_CELL).toContain('tabular-nums')
})

test('milestone, feature and slipping rows all use the shared grid, bleed and date cell', () => {
  expect((source.match(/ROW_GRID/g) ?? []).length).toBeGreaterThanOrEqual(3)
  expect((source.match(/ROW_BLEED/g) ?? []).length).toBeGreaterThanOrEqual(3)
  expect(source).toContain('DATE_CELL')
  expect(source).toContain('CHILD_PAD')
  expect(source).toContain('className="w-20"')
})

test('the milestone date is a right-aligned tabular number in its own track', () => {
  render(<MemoryRouter><MilestoneRow name="Core PMS" due="Wed 16 Dec" done={1} total={2} /></MemoryRouter>)
  expect(screen.getByText('Wed 16 Dec').className).toContain('text-right')
  expect(screen.getByText('Wed 16 Dec').className).toContain('tabular-nums')
})
