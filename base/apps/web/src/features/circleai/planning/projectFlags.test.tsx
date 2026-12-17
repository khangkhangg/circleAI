import { afterEach, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import type { ProjectFacts } from './api'
import { projectFlags } from './projectFlags'

afterEach(cleanup)

const row = { other_late: 2, link_blocked: 3, late_links: 1, feeds_at_risk: 1, proposals_waiting: 4 } as ProjectFacts

test('the quiet flags show only what is above zero, and proposals link to To decide', () => {
  render(<MemoryRouter><p>{projectFlags(row, ['late', 'links', 'feeds', 'proposals'])}</p></MemoryRouter>)
  expect(screen.getByText('2 more late outside this milestone')).toBeTruthy()
  expect(screen.getByText('Blocked by links: 3')).toBeTruthy()
  expect(screen.getByText('Feeds an at-risk key result')).toBeTruthy()
  expect(screen.getByRole('link', { name: '4 proposals waiting' }).getAttribute('href')).toBe('/inbox?tab=decide')
})

test('a project with nothing to flag has no flags', () => {
  expect(projectFlags({} as ProjectFacts, ['late', 'links', 'feeds', 'proposals'])).toEqual([])
  expect(projectFlags(row, ['feeds'])).toHaveLength(1)
})

test('one proposal reads in the singular', () => {
  render(<MemoryRouter><p>{projectFlags({ ...row, proposals_waiting: 1 } as ProjectFacts, ['proposals'])}</p></MemoryRouter>)
  expect(screen.getByRole('link', { name: '1 proposal waiting' })).toBeTruthy()
})

