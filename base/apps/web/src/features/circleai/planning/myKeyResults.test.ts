import { expect, test } from 'bun:test'
import type { KeyResult, Objective } from './api'
import { distinctKeyResults, myKeyResults, typedKeyResults } from './myKeyResults'

const kr = (id: string, owner: string, extra: Partial<KeyResult> = {}) =>
  ({ id, name: id, owner: { id: owner, name: owner }, can_type: true, history: [], ...extra }) as unknown as KeyResult
const objective = (id: string, owner: string, key_results: KeyResult[]) =>
  ({ id, name: id, owner: { id: owner, name: owner }, key_results }) as unknown as Objective

test('mine is every key result I own, check-in lists the typed open ones, and a copy is counted once', () => {
  const objectives = [
    objective('o1', 'me', [kr('typed', 'me'), kr('auto', 'me', { how: 'project', can_type: false }), kr('theirs', 'you')]),
    objective('o2', 'you', [kr('child', 'me'), kr('done', 'me', { state: 'achieved', can_type: false })]),
    objective('o3', 'you', [kr('typed', 'me', { history: [{ at: '2026-12-20T00:00:00Z' }] as KeyResult['history'] })]),
  ]
  const mine = myKeyResults(objectives, 'me')
  expect(mine.map(({ result }) => result.id)).toEqual(['typed', 'auto', 'child', 'done'])
  expect(mine[0]?.objective.id).toBe('o3')
  expect(typedKeyResults(mine).map(({ result }) => result.id)).toEqual(['typed', 'child'])
  expect(myKeyResults(objectives, undefined)).toEqual([])
})

test('every count is by id: one key result listed under two objectives, or on two lists, counts once', () => {
  const objectives = [objective('o1', 'me', [kr('a', 'me'), kr('b', 'you')]), objective('o2', 'me', [kr('a', 'me'), kr('c', 'me')])]
  expect(distinctKeyResults(objectives).map(({ id }) => id)).toEqual(['a', 'b', 'c'])
  expect(myKeyResults(objectives, 'me').length).toBe(2)
})
