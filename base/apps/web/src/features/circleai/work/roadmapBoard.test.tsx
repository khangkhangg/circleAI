import { afterEach, beforeEach, expect, test } from 'bun:test'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { TimelineView } from './TimelineView'
import type { Group } from './work'

afterEach(cleanup)
beforeEach(() => localStorage.clear())

const task = (id: string, extra: Partial<TaskRecord> = {}) => ({ id, title: `Task ${id}`, due_at: '2027-01-20T12:00:00Z', due_start_at: null, description: '', parent_task_id: null, ...extra }) as unknown as TaskRecord
const feature = (id: string, children: TaskRecord[]) => ({ task: task(id, { title: `Feature ${id}` }), children, done: 0, total: children.length, badge: null, reason: null })
const milestone = (id: string) => ({ id, name: `Milestone ${id}`, target_at: '2027-02-12T12:00:00Z', project_id: 'p1' })
const groups = [
  { milestone: milestone('m1'), features: [feature('f1', [task('a')])], tasks: [], done: 2, total: 2, blocked: 0 },
  { milestone: milestone('m2'), features: [feature('f2', [task('b', { due_start_at: '2026-12-20T12:00:00Z', due_at: '2027-01-20T12:00:00Z' })])], tasks: [], done: 0, total: 2, blocked: 0 },
  { milestone: milestone('m3'), features: [feature('f3', [task('c')])], tasks: [], done: 0, total: 1, blocked: 0 },
] as unknown as Group[]

const draw = (extra = {}) => render(<TimelineView groups={groups} today="2026-12-14" kind="roadmap" zoom="quarter" jump={0} info={() => ({ status: 'in-progress' })} onOpen={() => {}} proposed={{}} picked={[]} selected={undefined} onPick={() => {}} ticked={new Set()} onTick={() => {}} {...extra} />).container

test('the roadmap has no row of milestone diamonds above the months', () => {
  const header = draw().querySelector('svg')!
  expect(header.querySelectorAll('path').length).toBe(0)
  expect(header.textContent).not.toContain('Milestone m')
})

test('a milestone is a thin 6 px line with a filled diamond at its end, as on the board', () => {
  const box = draw()
  expect(box.querySelectorAll('rect[height="6"][fill="url(#timeline-done)"]').length).toBeGreaterThan(0)
  expect(box.querySelectorAll('path.fill-foreground').length).toBeGreaterThan(0)
  expect(box.querySelector('rect.fill-surface\\/25')).toBeNull()
})

test('an open feature has a 6 px line with its progress filled, and its tasks are nested under it', () => {
  const box = draw()
  const rows = [...box.querySelectorAll('[class*="h-8"][class*="border-b"]')]
  const at = (text: string) => rows.findIndex((row) => row.textContent?.includes(text))
  expect(at('Feature f2')).toBeGreaterThan(at('Milestone m2'))
  // each row is a name cell and a chart cell, so the next row is 2 on
  expect(at('Task b')).toBe(at('Feature f2') + 2)
  const featureRow = rows[at('Feature f2')]!
  expect(featureRow.querySelectorAll('rect[height="6"]').length).toBeGreaterThan(0)
})

test('only the first milestone that is not done opens, with its features and their tasks under it', () => {
  draw()
  expect(screen.getByText('Feature f2')).toBeTruthy()
  expect(screen.getAllByText('Task b').length).toBeGreaterThan(0)
  expect(screen.queryByText('Feature f3')).toBeNull()
  expect(screen.queryByText('Feature f1')).toBeNull()
})

test('what a reader opens or closes is kept per project', () => {
  draw()
  fireEvent.click(screen.getByRole('button', { name: /Milestone m3/ }))
  expect(screen.getByText('Feature f3')).toBeTruthy()
  cleanup()
  draw()
  expect(screen.getByText('Feature f3')).toBeTruthy()
  expect(localStorage.getItem('circleai.roadmap.open.p1')).toContain('m3')
})

test('a blocked task keeps its name inside the bar, clipped, with the full name as the tooltip', () => {
  const box = draw({ info: () => ({ status: 'blocked' }) })
    expect(box.querySelector('[title="Task b"]')).not.toBeNull()
})
