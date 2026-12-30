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

// the Meridian shape: a feature made inside another feature, a feature with no tasks, tasks late and done
const meridian = [
  task('P', { milestone_id: 'm3' }), task('Pa', { parent_task_id: 'P', status_id: 'doing', due_at: '2026-12-04T12:00:00Z', due_start_at: '2026-12-01T12:00:00Z' } as never),
  task('Pb', { parent_task_id: 'P', status_id: 'doing', due_at: '2026-12-06T12:00:00Z', due_start_at: '2026-12-02T12:00:00Z' } as never),
  task('Verify 3', { parent_task_id: 'P', milestone_id: 'm3' }),
  task('Empty', { milestone_id: 'm3' }),
  task('direct', { milestone_id: 'm3', due_at: '2026-12-09T12:00:00Z', status_id: 'doing' }),
  task('done one', { milestone_id: 'm3', due_at: '2026-12-01T12:00:00Z', status_id: 'done' }),
]
const meridianGroups = buildWork(meridian, new Set(['P', 'Verify 3', 'Empty']), [ms('m3', '2026-12-18T12:00:00Z')], statuses, today)
const draw = () => render(<TimelineView groups={meridianGroups} today={today} kind="roadmap" zoom="quarter" jump={0} info={(t) => ({ status: statusOf(t, statuses), late: t.due_at && statusOf(t, statuses) !== 'done' ? 5 : 0 })} onOpen={() => {}} proposed={{}} picked={[]} selected={undefined} onPick={() => {}} ticked={new Set()} onTick={() => {}} />).container
const nameCells = (box: HTMLElement) => [...box.querySelectorAll('[class*="sticky"][class*="left-0"]')]

test('a feature listed twice in a milestone, or also as one of its tasks, has one row', () => {
  const [group] = meridianGroups
  const feature = group!.features.find((item) => item.task.id === 'Empty')!
  const twice = [{ ...group!, features: [...group!.features, feature], tasks: [...group!.tasks, feature.task] }]
  const box = render(<TimelineView groups={twice} today={today} kind="roadmap" zoom="quarter" jump={0} info={(t) => ({ status: statusOf(t, statuses) })} onOpen={() => {}} proposed={{}} picked={[]} selected={undefined} onPick={() => {}} ticked={new Set()} onTick={() => {}} />).container
  expect(nameCells(box).filter((cell) => cell.textContent === 'Empty').length).toBe(1)
})

test('every task under a feature has one indent, and the tasks of the milestone have another', () => {
  const box = draw()
  const indent = (title: string) => nameCells(box).find((cell) => cell.textContent === title)?.className.match(/pl-\d+/)?.[0]
  expect(indent('Pa')).toBe(indent('Pb'))
  expect(indent('direct')).not.toBe(indent('Pa'))
})

test('the name column is wide enough for a long feature name at 1440', () => {
  expect(nameCells(draw())[0]!.className).toContain('@4xl:w-80')
})

test('overdue is coloured text on the bar label, not a pill, and a finished task has none', () => {
  const box = draw()
  const marks = [...box.querySelectorAll('svg *')].filter((node) => /Overdue|^\dd$/.test(node.textContent ?? '') && node.children.length === 0)
  expect(marks.length).toBeGreaterThan(0)
  for (const mark of marks) { expect(mark.className).toContain('text-destructive'); expect(mark.className).not.toMatch(/rounded|bg-/) }
  expect(box.textContent).not.toContain('done one5d')
})

test('a feature with no tasks and no dates draws no bar and no "0 of 0" stub', () => {
  const box = draw()
  expect(nameCells(box).some((cell) => cell.textContent?.includes('Empty'))).toBe(true)
  expect(box.textContent).not.toContain('0 of 0')
})

test('the finished part of a milestone bar is striped, the rest stays plain', () => {
  const groups = buildWork([
    task('x', { milestone_id: 'm3', status_id: 'done', due_at: '2026-12-09T12:00:00Z' }),
    task('y', { milestone_id: 'm3', status_id: 'doing', due_at: '2026-12-10T12:00:00Z' }),
  ], new Set(), [ms('m3', '2026-12-18T12:00:00Z')], statuses, today)
  const box = render(<TimelineView groups={groups} today={today} kind="roadmap" zoom="quarter" jump={0} info={(t) => ({ status: statusOf(t, statuses) })} onOpen={() => {}} proposed={{}} picked={[]} selected={undefined} onPick={() => {}} ticked={new Set()} onTick={() => {}} />).container
  expect(box.querySelector('pattern#timeline-done')).not.toBeNull()
  expect(box.querySelectorAll('rect[fill="url(#timeline-done)"]').length).toBe(1)
})
