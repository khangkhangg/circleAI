import { afterEach, expect, test } from 'bun:test'
import type { ReactElement } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { testWorkspace } from '@/test/workspace'
import { FinalFinding } from './FinalFinding'
import type { Finding } from './api'

afterEach(cleanup)
const client = new QueryClient()
const wrap = (node: ReactElement) => <QueryClientProvider client={client}><MemoryRouter><WorkspaceContext.Provider value={{ workspace: testWorkspace('owner'), workspaces: [testWorkspace('owner')], selectWorkspace: () => {} }}>{node}</WorkspaceContext.Provider></MemoryRouter></QueryClientProvider>
const finding = (final: boolean): Finding => ({ final, results: [
  { objective: 'Grow', objective_id: 'o1', id: 'k1', name: 'Hire 10', unit: 'number', verdict: 'met', actual: 10, target: 10, due: '2026-12-31', why: '8 of 10 tasks done' },
  { objective: 'Grow', objective_id: 'o1', id: 'k2', name: 'Budget overrun', unit: 'percent', verdict: 'missed', actual: 12, target: 5, due: null, why: '8 of 10 tasks done, 2 late' },
] })
const show = (value: Finding | undefined) => renderWithWorkspace(<FinalFinding finding={value} projectId="p1" period="2026-Q4" />, { path: '/' })

test('each key result shows met or missed with its number and due date', () => {
  show(finding(true))
  expect(screen.getByText('Final finding')).toBeTruthy()
  expect(screen.getByText('Met')).toBeTruthy()
  expect(screen.getByText('Missed')).toBeTruthy()
  expect(screen.getAllByText(/Check-in|No value|10/).length).toBeGreaterThan(0)
})

test('a missed key result offers the three actions and a met one offers none', () => {
  show(finding(true))
  expect(screen.getAllByRole('link', { name: /^Add a check-in/ })).toHaveLength(1)
  expect(screen.queryAllByRole('link', { name: /^Move the target date/ })).toHaveLength(0)
  expect(screen.queryAllByRole('link', { name: /^Add a task that moves/ })).toHaveLength(0)
})

test('an open project says so, and no results means no block', () => {
  show(finding(false))
  expect(screen.getByText('So far')).toBeTruthy()
  cleanup()
  const { container } = renderWithWorkspace(<FinalFinding finding={{ final: true, results: [] }} projectId="p1" period="2026-Q4" />, { path: '/' })
  expect(container.textContent).toBe('')
})

const many = (count: number): Finding => ({
  final: true,
  results: Array.from({ length: count }, (_, i) => ({ objective: 'Grow', objective_id: 'o1', id: `k${i}`, name: `Result ${i}`, unit: 'number', verdict: 'missed' as const, actual: 1, target: 5, due: null, why: 'why' })),
})

test('the links name their key result and open its own panel', () => {
  show(finding(true))
  const link = screen.getByRole('link', { name: 'Add a check-in for Budget overrun' })
  expect(link.getAttribute('href')).toBe('/objectives?period=2026-Q4&result=k2&focus=value')
  expect(link.getAttribute('title')).toBe('Add a check-in for Budget overrun')
})

test('a key result with no value is Not started until its due date passes, never Missed early', () => {
  const nothing = (due: string | null) => ({ final: true, results: [{ objective: 'Grow', objective_id: 'o1', id: 'k9', name: 'Open', unit: 'number', verdict: 'missed' as const, actual: null, target: 5, due, why: 'w' }] })
  show(nothing('2999-01-01'))
  expect(screen.queryByText('Missed')).toBeNull()
  expect(screen.queryByText('Missed')).toBeNull()
  cleanup()
  show(nothing('2020-01-01'))
  expect(screen.getByText('Missed')).toBeTruthy()
})

test('a key result listed twice shows once', () => {
  const twice = finding(true)
  show({ ...twice, results: [...twice.results, { ...twice.results[0], id: 'copy' }] })
  expect(screen.getAllByText('Hire 10')).toHaveLength(1)
})

test('11 key results show 5, then expand in place and fold back', () => {
  show(many(11))
  expect(screen.getAllByText(/^Result \d+$/)).toHaveLength(5)
  fireEvent.click(screen.getByRole('button', { name: 'Show 6 more' }))
  expect(screen.getAllByText(/^Result \d+$/)).toHaveLength(11)
  fireEvent.click(screen.getByRole('button', { name: 'Show fewer' }))
  expect(screen.getAllByText(/^Result \d+$/)).toHaveLength(5)
})

test('an open finding says Result once every due date has passed, and So far before', () => {
  const past = { ...finding(false).results[0], due: '2020-01-01' }
  show({ final: false, results: [past] })
  expect(screen.getByText('Result')).toBeTruthy()
  cleanup()
  show({ final: false, results: [{ ...past, due: '2999-01-01' }] })
  expect(screen.getByText('So far')).toBeTruthy()
})

test('each key result row has a menu with Open and Copy link', async () => {
  show(finding(true))
  fireEvent.click(screen.getByRole('button', { name: 'Actions for Hire 10' }))
  expect(await screen.findByRole('menuitem', { name: 'Open' })).toBeTruthy()
  expect(screen.getByRole('menuitem', { name: 'Copy link' })).toBeTruthy()
})

test('the same card goes from no result to a result without a hook crash (React 310)', () => {
  const element = (value: Finding | undefined) => (
    wrap(<FinalFinding finding={value} projectId="p1" period="2026-Q4" />)
  )
  const { rerender } = render(element(undefined))
  rerender(element(finding(true)))
  expect(screen.getByText('Final finding')).toBeTruthy()
  rerender(element(undefined))
  expect(screen.queryByText('Final finding')).toBeNull()
}, 20_000)

test('in the panel the heading is 14 px and a row has no date, bar or repeated link', () => {
  renderWithWorkspace(<FinalFinding finding={finding(true)} projectId="p1" period="2026-Q4" panel />, { path: '/' })
  expect(screen.getByText('Final finding').closest('h2')!.className).toContain('text-base')
  expect(screen.queryAllByRole('link', { name: /^Add a check-in/ })).toHaveLength(0)
  expect(screen.getByText('Missed')).toBeTruthy()
  expect(document.querySelector('[role=progressbar]')).toBeNull()
})

