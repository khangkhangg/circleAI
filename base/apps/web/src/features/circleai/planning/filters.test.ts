import { expect, test } from 'bun:test'
import type { ProjectFacts } from './api'
import { NO_OBJECTIVE, flagCounts, matches, objectiveCounts, peopleOn, visibleChips } from './filters'

const row = (serves: string[], people: string[], hidden = false) => ({
  serves: serves.map((id) => ({ id, name: id })),
  hidden_objective: hidden,
  people: people.map((id) => ({ id, name: id })),
}) as unknown as ProjectFacts
const ids = (rows: ProjectFacts[], filters: { objectives: string[]; people: string[] }) => rows.filter((item) => matches(item, filters))

const a = row(['grow'], ['maya'])
const b = row(['hire'], ['dan', 'maya'])
const c = row([], ['dan'])
const d = row([], [], true)

test('nothing picked shows every project', () => {
  expect(ids([a, b, c, d], { objectives: [], people: [] })).toEqual([a, b, c, d])
})

test('several objectives show the projects that serve any of them', () => {
  expect(ids([a, b, c], { objectives: ['grow', 'hire'], people: [] })).toEqual([a, b])
})

test('"No objective" shows projects with none, but not ones whose objective is hidden', () => {
  expect(ids([a, c, d], { objectives: [NO_OBJECTIVE], people: [] })).toEqual([c])
  expect(ids([a, c, d], { objectives: ['grow', NO_OBJECTIVE], people: [] })).toEqual([a, c])
})

test('several people show the projects any of them is on', () => {
  expect(ids([a, b, c], { objectives: [], people: ['dan'] })).toEqual([b, c])
  expect(ids([a, b, c], { objectives: [], people: ['dan', 'maya'] })).toEqual([a, b, c])
})

test('objectives and people both have to match', () => {
  expect(ids([a, b, c], { objectives: ['hire', NO_OBJECTIVE], people: ['maya'] })).toEqual([b])
})

test('chips that are picked stay on the row, the rest fill what room is left', () => {
  const items = ['One', 'Two', 'Three', 'Four'].map((name) => ({ id: name, name }))
  expect(visibleChips(items, [], 2000)).toEqual(items)
  const few = visibleChips(items, [], 400).map((item) => item.id)
  expect(few.length).toBeGreaterThan(0)
  expect(few.length).toBeLessThan(4)
  expect(visibleChips(items, ['Four'], 400).map((item) => item.id)).toContain('Four')
})

test('each objective counts the projects that serve it', () => {
  expect(objectiveCounts([a, b, c, d], ['grow', 'hire', 'idle', NO_OBJECTIVE])).toEqual({ grow: 1, hire: 1, idle: 0, [NO_OBJECTIVE]: 1 })
})

test('late and blocked flags are counted per kind', () => {
  const flagged = { flags: [{ kind: 'late' }, { kind: 'late' }, { kind: 'blocked' }] } as unknown as ProjectFacts
  expect(flagCounts(flagged)).toEqual({ late: 2, blocked: 1 })
  expect(flagCounts({} as ProjectFacts)).toEqual({ late: 0, blocked: 0 })
  expect(flagCounts({ flags: [], flags_total: 5, flags_late: 4 } as unknown as ProjectFacts)).toEqual({ late: 4, blocked: 1 })
})

test('people on the portfolio are listed once, the busiest first', () => {
  expect(peopleOn([a, b, c]).map((item) => [item.id, item.count])).toEqual([['maya', 2], ['dan', 2]])
})
