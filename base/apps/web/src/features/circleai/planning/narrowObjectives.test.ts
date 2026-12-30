import { expect, test } from 'bun:test'
import type { Objective } from './api'
import { leadsOf, narrowObjectives, shownRange } from './narrowObjectives'

const who = (id: string) => ({ id, name: id.toUpperCase() })
const objective = (id: string, owner: string, results: string[] = [], team_id: string | null = null) =>
  ({ id, name: id, owner: who(owner), team_id, key_results: results.map((r, n) => ({ id: `${id}${n}`, owner: who(r) })) }) as unknown as Objective

const list = [objective('a', 'hana', ['maya']), objective('b', 'maya'), objective('c', 'daniel', ['hana'], 't1')]

test('a lead owns an objective or one of its key results', () => {
  expect(narrowObjectives(list, { leads: ['hana'], picked: [], team: 'all' }).map((o) => o.id)).toEqual(['a', 'c'])
  expect(narrowObjectives(list, { leads: ['hana', 'maya'], picked: [], team: 'all' }).map((o) => o.id)).toEqual(['a', 'b', 'c'])
})

test('objectives and team narrow the list together, none chosen keeps all', () => {
  expect(narrowObjectives(list, { leads: [], picked: [], team: 'all' })).toHaveLength(3)
  expect(narrowObjectives(list, { leads: [], picked: ['a', 'c'], team: 't1' }).map((o) => o.id)).toEqual(['c'])
})

test('leads come from owners once each, with the objectives they lead', () => {
  const leads = leadsOf(list)
  expect(leads.map((l) => [l.id, l.objectives])).toEqual([['hana', 2], ['maya', 2], ['daniel', 1]])
})

test('the first row cannot move up and the last cannot move down', () => {
  expect([shownRange(0, 3), shownRange(1, 3), shownRange(2, 3)]).toEqual([{ up: false, down: true }, { up: true, down: true }, { up: true, down: false }])
})
