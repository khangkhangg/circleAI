import { afterEach, expect, test } from 'bun:test'
import { cleanup, screen } from '@testing-library/react'
import { renderWithWorkspace } from '@/test/renderWithWorkspace'
import { ScopeSection } from './ScopeSection'

afterEach(cleanup)

test('the count beside a scope line links to that feature', () => {
  const line = { id: 'l1', title: 'Billing', in_scope: 1, moved_to: null, created_at: '2026-01-01', history: [{ what: 'Added', note: null, by_name: 'Maya', at: '2026-01-01' }] }
  const home = { isError: false, refetch: () => {}, data: { scope: [line], can_edit: false } }
  const features = [{ task: { id: 'f1', title: 'Billing' }, done: 5, total: 12, badge: null }]
  renderWithWorkspace(<ScopeSection projectId="p1" home={home as never} action={{ mutate: () => {}, mutateAsync: async () => ({}) } as never} features={features as never} onPick={() => {}} />, { path: '/' })
  expect(screen.getByRole('link', { name: /5 of 12/ }).getAttribute('href')).toBe('/projects/p1/work/f1')
})

test('the progress column is dropped when no scope line has a feature', () => {
  const line = { id: 'l1', title: 'Billing', in_scope: 1, moved_to: null, created_at: '2026-01-01', history: [{ what: 'Added', note: null, by_name: 'Maya', at: '2026-01-01' }] }
  const home = { isError: false, refetch: () => {}, data: { scope: [line], can_edit: false } }
  renderWithWorkspace(<ScopeSection projectId="p1" home={home as never} action={{ mutate: () => {}, mutateAsync: async () => ({}) } as never} features={[]} onPick={() => {}} />, { path: '/' })
  expect(document.querySelector('.grid-cols-\\(--scope-columns-bare\\)')).not.toBeNull()
  expect(document.querySelector('.grid-cols-\\(--scope-columns\\)')).toBeNull()
})

test('Scope and changes links to the project scope page by absolute path', () => {
  const home = { isError: false, refetch: () => {}, data: { scope: [], can_edit: false } }
  renderWithWorkspace(<ScopeSection projectId="p1" home={home as never} action={{ mutate: () => {}, mutateAsync: async () => ({}) } as never} features={[]} onPick={() => {}} />, { path: '/projects/p1/scope' })
  expect(screen.getByRole('link', { name: 'Scope and changes' }).getAttribute('href')).toBe('/projects/p1/scope')
})
