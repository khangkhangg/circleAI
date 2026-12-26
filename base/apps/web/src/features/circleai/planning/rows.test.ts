import { expect, test } from 'bun:test'
import type { Portfolio, ProjectFacts } from './api'
import { byObjective, projectLine } from './rows'

const row = (id: string, serves: string[], hidden = false) => ({ id, serves: serves.map((name) => ({ id: name, name })), hidden_objective: hidden }) as ProjectFacts

test('projects group under each objective they serve, then the ones without', () => {
  const data = { objectives: [{ id: 'grow', name: 'Grow', project_ids: ['a'] }, { id: 'quiet', name: 'Quiet', project_ids: [] }] } as unknown as Portfolio
  const found = byObjective(data, [row('a', ['grow']), row('b', []), row('c', [], true)])
  expect(found.map((part) => [part.name, part.rows.map((item) => item.id)])).toEqual([['Grow', ['a']], ['No objective', ['b']], ['Not shown to you', ['c']]])
})

test('the headline of a quarter that has not started names it the way the menu does', () => {
  expect(projectLine({ period: '2027-Q1', starts_in: 18, projects: [] })).toStartWith('Q1 2027 starts on')
})

test('a project that serves two objectives shows under both', () => {
  const data = { objectives: [{ id: 'g', name: 'Grow', project_ids: ['a'] }, { id: 'h', name: 'Hire', project_ids: ['a'] }] } as unknown as Portfolio
  const found = byObjective(data, [row('a', ['g', 'h'])])
  expect(found.map((part) => part.rows.length)).toEqual([1, 1])
})

test('the headline counts every project, not only the rows that were loaded', () => {
  expect(projectLine({ period: '2026-Q4', starts_in: 0, projects: [row('a', []), row('b', [])], total_projects: 252 })).toStartWith('252 projects')
})
