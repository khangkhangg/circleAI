import { expect, test } from 'bun:test'
import type { Portfolio, ProjectFacts } from './api'
import { byObjective, projectLine } from './rows'

const row = (id: string, serves: string[], hidden = false) => ({ id, serves: serves.map((name) => ({ id: name, name })), hidden_objective: hidden }) as ProjectFacts

const counts = { total: 0, on_track: 0, at_risk: 0, done: 0 }
test('projects group under each objective they serve, then the ones without', () => {
  const data = { objectives: [{ id: 'grow', name: 'Grow', project_ids: ['a'] }, { id: 'quiet', name: 'Quiet', project_ids: [] }] } as unknown as Portfolio
  const found = byObjective(data, [row('a', ['grow']), row('b', []), row('c', [], true)])
  expect(found.map((part) => [part.name, part.rows.map((item) => item.id)])).toEqual([['Grow', ['a']], ['No objective', ['b']], ['Not shown to you', ['c']]])
})

test('the headline of a quarter that has not started names it the way the menu does', () => {
  expect(projectLine({ period: '2027-Q1', starts_in: 18, projects: [], counts })).toStartWith('Q1 2027 starts on')
})

test('a project that serves two objectives shows under both', () => {
  const data = { objectives: [{ id: 'g', name: 'Grow', project_ids: ['a'] }, { id: 'h', name: 'Hire', project_ids: ['a'] }] } as unknown as Portfolio
  const found = byObjective(data, [row('a', ['g', 'h'])])
  expect(found.map((part) => part.rows.length)).toEqual([1, 1])
})

test('the headline counts every project, not only the rows that were loaded', () => {
    expect(projectLine({ period: '2026-Q4', starts_in: 0, projects: [], counts: { total: 252, on_track: 200, at_risk: 40, done: 12 } })).toBe('252 projects. 200 on track.')
})

test('an old API without counts falls back to the loaded rows', () => {
  const projects = [{ state: 'on_track' }, { state: 'at_risk' }] as ProjectFacts[]
  expect(projectLine({ period: '2026-Q4', starts_in: 0, projects })).toBe('2 projects. 1 on track.')
})
