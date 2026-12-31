import { expect, test } from 'bun:test'
import { health, launch, milestoneBadge, slipping, withProjectRisk } from './home'
import { buildWork, type Group } from '../work/work'

const statuses = [{ id: 'todo', name: 'To do', category: 'unstarted' }, { id: 'done', name: 'Done', category: 'completed' }, { id: 'stuck', name: 'Blocked', category: 'started' }]
const task = (more: object) => ({ id: 'a', status_id: 'todo', blocked: false, due_at: null, ...more }) as never
const group = (tasks: never[], done = 0) => ({ milestone: { id: 'm', name: 'M3 Booking flow' }, features: [], tasks, done, total: tasks.length, blocked: 0 }) as unknown as Group

test('"At risk" shows its reason, from the current milestone only', () => {
  const late = task({ due_at: '2026-12-04T12:00:00Z' })
  const finished = group([late], 1)
  const current = group([late, task({ status_id: 'stuck' })])
  expect(health([finished, current], statuses, '2026-12-14', true)).toMatchObject({ atRisk: true, reason: '1 task overdue and 1 blocked in M3 Booking flow, and a date change is proposed' })
  expect(health([group([task({})])], statuses, '2026-12-14', false)).toMatchObject({ atRisk: false })
})

test('the risk line, Slipping and Work count every blocked task, late or not', () => {
  const tasks = [task({ status_id: 'stuck', due_at: '2026-12-01T12:00:00Z' }), task({ status_id: 'stuck' })]
  expect(health([group(tasks)], statuses, '2026-12-14', false).reason).toBe('1 task overdue and 2 blocked in M3 Booking flow')
  expect(slipping(tasks, statuses, '2026-12-14').blocked).toBe(2)
  expect(buildWork(tasks, new Set(), [], statuses, '2026-12-14')[0]!.blocked).toBe(2)
})

test('slipping lists late and blocked work once, oldest first', () => {
  const found = slipping([task({ id: 'b', status_id: 'stuck' }), task({ id: 'c', status_id: 'stuck', due_at: '2026-12-01T12:00:00Z' }), task({ id: 'd' })], statuses, '2026-12-14')
  expect(found.rows.map((row) => row.id)).toEqual(['c', 'b'])
  expect([found.late, found.blocked]).toEqual([1, 2])
})

test('an overdue task puts any milestone at risk, a blocked one only in the current milestone', () => {
  const badge = (tasks: never[], current: boolean) => milestoneBadge(group(tasks), statuses, '2026-12-14', current)
  expect(badge([task({ due_at: '2026-12-04T12:00:00Z' })], false)).toBe('at-risk')
  expect(badge([task({ status_id: 'stuck' })], false)).toBe('not-started')
  expect(badge([task({ status_id: 'stuck' })], true)).toBe('at-risk')
})

test('Home is at risk when Projects says so, from late work outside the milestone', () => {
  const quiet = health([], statuses, '2026-12-14', false)
  const risk = withProjectRisk(quiet, { state: 'at_risk', reason: '1 task overdue outside the current milestone' })
  expect(risk).toMatchObject({ atRisk: true, reason: '1 task overdue outside the current milestone' })
  expect(withProjectRisk(quiet, { state: 'on_track', reason: null }).atRisk).toBe(false)
  expect(withProjectRisk({ ...quiet, atRisk: true, reason: 'own' }, { state: 'at_risk', reason: 'other' }).reason).toBe('own')
})

test('the launch is the earliest planned release and keeps its id for editing', () => {
  const found = launch([{ id: 'b', launch_date: '2030-02-01', status: 'planned' }, { id: 'a', launch_date: '2030-01-01T00:00:00', status: 'planned' }, { id: 'c', launch_date: '2029-01-01', status: 'shipped' }], '2030-01-01')
  expect(found).toEqual({ id: 'a', date: '2030-01-01', days: 0 })
})
