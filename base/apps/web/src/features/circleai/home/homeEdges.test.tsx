import { afterEach, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { MILESTONE_BAR_CELL, MILESTONE_CHIP_CELL, MILESTONE_DATE_CELL, MilestoneRow } from '../components/lists'
import { CHILD_PAD, DATE_CELL, ROW_BLEED, ROW_GRID, SLOT } from './layout'

afterEach(cleanup)
const source = readFileSync(new URL('./HomePage.tsx', import.meta.url), 'utf8')

test('every Home row bleeds its hover fill 8 px past the text edge, and children step in by one fixed 16 px', () => {
  expect(ROW_BLEED).toBe('-mx-2 px-2')
  expect(SLOT).toContain('size-6')
  expect(CHILD_PAD).toBe('pr-12 pl-14')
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

test('milestone and feature rows carry the same track cells, so bars and chips share columns', () => {
  const css = readFileSync(new URL('../../../index.css', import.meta.url), 'utf8')
  expect(css).toContain('--milestone-columns: minmax(0, 1fr) 90px 170px 128px;')
  expect(css).toContain("--milestone-columns: minmax(0, 1fr) 132px 170px 128px;")
  for (const name of ['MILESTONE_DATE_CELL', 'MILESTONE_BAR_CELL', 'MILESTONE_CHIP_CELL']) expect(source).toContain(name)
  expect(MILESTONE_DATE_CELL).toContain('text-right')
  expect(MILESTONE_CHIP_CELL).toContain('whitespace-nowrap')
  expect(source).toContain('min-w-0 truncate')
  render(<MemoryRouter><MilestoneRow name="M" due="d" done={1} total={2} badge="at-risk" countHref="/x" /></MemoryRouter>)
  expect(screen.getByText('1 of 2').closest('span[class*="inline-flex"]')!.className).toContain(MILESTONE_BAR_CELL)
})

test('the slipping overdue words never wrap and the person has one track', () => {
  expect(source).toContain('whitespace-nowrap')
  expect(source).toMatch(/<span className="min-w-0"><Person name=\{who\} \/><\/span>/)
})
