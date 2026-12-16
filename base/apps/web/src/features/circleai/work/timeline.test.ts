import { expect, test } from 'bun:test'
import type { TaskRecord } from '@orbit/api/generated/types.gen'
import { chains, fitShift, scale, side, sortedByStart, timelineRows } from './timeline'
import { waitingFor, type Group } from './work'

test('the chart fits its window, today sits at the same place, and a narrow window scrolls 800 px', () => {
  const wide = scale('2026-12-14', 10, 0.4, 1000)
  expect([wide.width, wide.x('2026-12-14')]).toEqual([1000, 400])
  expect(scale('2026-12-14', 10, 0.4, 500).width).toBe(800)
  // an arrow moves the window by days
  expect(scale('2026-12-14', 10, 0.4, 1000, 30).x('2026-12-14')).toBe(100)
})

test('a label goes where it fits, and takes the roomier side when neither does', () => {
  expect(side(100, 200, 150, 0, 800)).toEqual({ from: 210, to: 800, end: false })
  expect(side(600, 700, 300, 0, 800)).toEqual({ from: 8, to: 592, end: true })
  expect(side(300, 490, 700, 0, 800)).toEqual({ from: 500, to: 800, end: false })
  // a late link arrives from the right, so the name goes left while there is room for it
  expect(side(400, 450, 100, 0, 800, true)).toEqual({ from: 8, to: 392, end: true })
  expect(side(40, 90, 100, 0, 800, true).end).toBe(false)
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

test('a finished milestone that someone opens shows its done tasks, dated or not', () => {
  const groups = [group('old', 2, [], [task('dated'), task('undated', { due_at: null })])]
  groups[0]!.features = []
  const rows = timelineRows(groups, { toggled: { old: true }, shown: () => false, opens: () => false })
  expect(rows.map((row) => row.id)).toEqual(['old', 'old fold', 'dated'])
})

test('a chosen chain keeps its own tasks, and closes a milestone without them', () => {
  const groups = [group('now', 0, [task('linked'), task('other')], [task('alone')]), group('later', 0, [task('far')], [])]
  const rows = timelineRows(groups, { toggled: {}, shown: (item) => item.id === 'linked', opens: () => true, fold: true, focus: new Set(['linked']) })
  expect(rows.map((row) => row.id)).toEqual(['now', 'now-feature', 'now-feature fold', 'linked', 'later'])
})

test('features list earliest first, and those without dates last', () => {
  const feature = (name: string, due: string | null) => ({ task: task(name), children: due ? [task(`${name}-task`, { due_at: due })] : [], done: 0, total: 1, badge: 'started' }) as unknown as Group['features'][number]
  expect(sortedByStart([feature('b', '2026-12-04'), feature('none', null), feature('a', '2026-12-01')]).map((item) => item.task.id)).toEqual(['a', 'b', 'none'])
})

test('a label cut short on the left keeps 8 px from the edge', () => {
  expect(side(300, 400, 900, 0, 450).from).toBe(8)
})

test('the name of a link target keeps 20 px from the line when it goes right', () => {
  expect(side(40, 90, 100, 0, 800, true)).toEqual({ from: 110, to: 800, end: false })
})

test('the window moves right until the next milestone shows, keeping today in view', () => {
  const px = 13.5
  const today = '2026-12-03'
  const plain = scale(today, px, 0.37, 1000, 0)
  const next = '2027-02-01'
  expect(plain.x(next)).toBeGreaterThan(1000)
  const shift = fitShift(today, [next], px, 0.37, 1000)
  const moved = scale(today, px, 0.37, 1000, shift)
  expect(moved.x(next)).toBeLessThan(1000)
  expect(moved.x(today)).toBeGreaterThanOrEqual(0)
})

test('a milestone already in view, or none at all, leaves the window alone', () => {
  expect(fitShift('2026-12-03', ['2026-12-18'], 6.75, 0.37, 1000)).toBe(0)
  expect(fitShift('2026-12-03', [], 6.75, 0.37, 1000)).toBe(0)
  expect(fitShift('2026-12-03', ['2020-01-01'], 6.75, 0.37, 1000)).toBe(0)
})
