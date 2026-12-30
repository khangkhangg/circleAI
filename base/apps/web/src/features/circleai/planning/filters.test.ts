import { expect, test } from 'bun:test'
import type { ProjectFacts } from './api'
import { NO_OBJECTIVE, flagCounts, objectiveCounts } from './filters'

const row = (serves: string[], people: string[], hidden = false) => ({
  serves: serves.map((id) => ({ id, name: id })),
  hidden_objective: hidden,
  people: people.map((id) => ({ id, name: id })),
}) as unknown as ProjectFacts
const a = row(['grow'], ['maya'])
const b = row(['hire'], ['dan', 'maya'])
const c = row([], ['dan'])
const d = row([], [], true)

test('each objective counts the projects that serve it', () => {
  expect(objectiveCounts([a, b, c, d], ['grow', 'hire', 'idle', NO_OBJECTIVE])).toEqual({ grow: 1, hire: 1, idle: 0, [NO_OBJECTIVE]: 1 })
})

test('late and blocked flags are counted per kind', () => {
  const flagged = { flags: [{ kind: 'late' }, { kind: 'late' }, { kind: 'blocked' }] } as unknown as ProjectFacts
  expect(flagCounts(flagged)).toEqual({ late: 2, blocked: 1 })
  expect(flagCounts({} as ProjectFacts)).toEqual({ late: 0, blocked: 0 })
  expect(flagCounts({ flags: [], flags_total: 5, flags_late: 4 } as unknown as ProjectFacts)).toEqual({ late: 4, blocked: 1 })
})
