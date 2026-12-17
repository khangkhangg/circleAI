import { afterEach, beforeEach, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import type { TaskMilestone, TaskRecord } from '@orbit/api/generated/types.gen'
import { TimelineView } from './TimelineView'
import { buildWork, statusOf } from './work'

afterEach(cleanup)
beforeEach(() => localStorage.clear())

const statuses = [
  { id: 'todo', name: 'To do', category: 'unstarted' },
  { id: 'doing', name: 'In progress', category: 'started' },
  { id: 'done', name: 'Done', category: 'completed' },
]
const task = (id: string, extra: Partial<TaskRecord> = {}) => ({ id, title: id, status_id: 'todo', parent_task_id: null, milestone_id: null, due_at: null, blocked: false, ...extra }) as unknown as TaskRecord
const ms = (id: string, at: string) => ({ id, name: id, target_at: at, project_id: 'p1' }) as unknown as TaskMilestone
const today = '2026-12-14'
// the shape of the live data: features are tasks, their work is sub-tasks by parent_task_id, a milestone's own tasks have no parent
const tasks = [
  task('F1', { milestone_id: 'm3' }), task('F1a', { parent_task_id: 'F1', status_id: 'doing', due_at: '2026-12-04T12:00:00Z', due_start_at: '2026-12-01T12:00:00Z' } as never),
  task('F2', { milestone_id: 'm3' }), task('F2a', { parent_task_id: 'F2', due_at: '2026-12-20T12:00:00Z' }),
  task('F3', { milestone_id: 'm3' }), task('F3a', { parent_task_id: 'F3', status_id: 'doing', due_at: '2026-12-15T12:00:00Z', due_start_at: '2026-12-02T12:00:00Z' } as never),
  task('loose', { milestone_id: 'm3', due_at: '2026-12-09T12:00:00Z' }),
]
const groups = buildWork(tasks, new Set(['F1', 'F2', 'F3']), [ms('m3', '2026-12-18T12:00:00Z')], statuses, today)

test('on the live data shape a feature with work under way holds its tasks, one with only to-do work stays closed, as on the board', () => {
  const box = render(<TimelineView groups={groups} today={today} kind="roadmap" zoom="quarter" jump={0} info={(t) => ({ status: statusOf(t, statuses) })} onOpen={() => {}} proposed={{}} picked={[]} selected={undefined} onPick={() => {}} ticked={new Set()} onTick={() => {}} />).container
  const names = [...box.querySelectorAll('[class*="sticky"][class*="left-0"]')].map((cell) => cell.textContent ?? '')
  const at = (text: string) => names.findIndex((name) => name.includes(text))
  expect(at('F1a')).toBe(at('F1') + 1)
  expect(at('F3a')).toBe(at('F3') + 1)
  expect(at('F2a')).toBe(-1)
  expect(at('loose')).toBeGreaterThan(at('F3a'))
})

test('a feature with no dated task still has its 6 px bar, on the span of its milestone', () => {
  const bare = buildWork([task('G', { milestone_id: 'm3' }), task('Ga', { parent_task_id: 'G' }), task('Gb', { parent_task_id: 'G', due_at: '2026-12-20T12:00:00Z' })].map((item) => (item.id === 'Gb' ? { ...item, due_at: null } : item)), new Set(['G']), [ms('m3', '2026-12-18T12:00:00Z')], statuses, today)
  const box = render(<TimelineView groups={bare} today={today} kind="roadmap" zoom="quarter" jump={0} info={(t) => ({ status: statusOf(t, statuses) })} onOpen={() => {}} proposed={{}} picked={[]} selected={undefined} onPick={() => {}} ticked={new Set()} onTick={() => {}} />).container
  // the milestone here has no dated task, so its mark is a diamond: the one 6 px bar is the feature's
  expect(box.querySelectorAll('rect[height="6"]').length).toBe(1)
})
