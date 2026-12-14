import { expect, test } from 'bun:test'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { chains, scale, timelineRows } from './timeline'
import { waitingFor, type Group } from './work'

test('today sits at the same place in the window, and the track reaches older work', () => {
  const near = scale('2026-12-14', 10, 0.4, 1000, [])
  expect([near.width, near.home, near.x('2026-12-14')]).toEqual([1000, 0, 400])
  const old = scale('2026-12-14', 10, 0.4, 1000, ['2026-10-05', '2027-03-01'])
  expect(old.x('2026-12-14') - old.home).toBe(400)
  expect(old.x('2026-10-05')).toBeGreaterThanOrEqual(0)
  expect(old.x('2027-03-01')).toBeLessThan(old.width)
})

test('a chain adds the delay of each blocker to the tasks behind it', () => {
  const due: Record<string, string> = { api: '2026-12-15', fix: '2026-12-04', later: '2026-12-11', staging: '2026-12-09', records: '2026-12-21' }
  const links = [{ blocker: 'api', blocked: 'fix' }, { blocker: 'fix', blocked: 'later' }, { blocker: 'fix', blocked: 'staging' }]
  expect(chains(links, ['api', 'records'], (id) => due[id])).toEqual([
    [{ id: 'api', depth: 0, pushes: 0, blocks: true }, { id: 'fix', on: 'api', depth: 1, pushes: 11, blocks: true }, { id: 'staging', on: 'fix', depth: 2, pushes: 6, blocks: false }, { id: 'later', on: 'fix', depth: 2, pushes: 4, blocks: false }],
    [{ id: 'records', depth: 0, pushes: 0, blocks: false }],
  ])
})

const task = (id: string, extra: Partial<TaskRecord> = {}) => ({ id, title: id, due_at: '2026-12-20T12:00:00Z', description: '', ...extra }) as TaskRecord
const group = (name: string, done: number, children: TaskRecord[], tasks: TaskRecord[]): Group => ({
  milestone: { id: name, name, target_at: '2026-12-25' } as Group['milestone'],
  features: [{ task: task(`${name}-feature`, { due_at: null }), children, done: 1, total: children.length, badge: 'started' }],
  tasks, done, total: children.length + tasks.length, blocked: 0,
})

test('a finished milestone stays closed, and an open feature shows the tasks that matter until someone opens it', () => {
  const groups = [group('old', 3, [task('a'), task('b')], [task('c')]), group('now', 0, [task('linked'), task('other')], [task('alone')])]
  const rows = (toggled: Record<string, boolean>) => timelineRows(groups, { toggled, shown: (item) => item.id === 'linked' || item.id === 'alone', opens: (feature) => feature.children.some((child) => child.id === 'linked') }).map((row) => row.id)
  expect(rows({})).toEqual(['old', 'now', 'now-feature', 'linked', 'alone'])
  expect(rows({ 'now-feature': false })).toEqual(['old', 'now', 'now-feature', 'alone'])
  expect(rows({ 'now-feature': true })).toEqual(['old', 'now', 'now-feature', 'linked', 'other', 'alone'])
  // only the linked tasks: a milestone without one goes, and its feature stays whole
  const only = timelineRows(groups, { toggled: {}, shown: () => true, opens: () => true, only: new Set(['linked']) })
  expect(only.map((row) => row.id)).toEqual(['now', 'now-feature', 'linked'])
})

test('the reason a task waits comes from its description', () => {
  expect(waitingFor('Owner: TS.\n\nBlocked: Waiting for API keys.')).toBe('Waiting for API keys')
  expect(waitingFor('No reason')).toBeUndefined()
})
