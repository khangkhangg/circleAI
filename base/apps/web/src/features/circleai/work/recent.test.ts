import { expect, test } from 'bun:test'
import { recents, remember } from './recent'

test('the last 5 picks stay, newest first, once each', () => {
  for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'c']) remember('w1', 'owner', id)
  expect(recents('w1', 'owner')).toEqual(['c', 'f', 'e', 'd', 'b'])
  expect(recents('w2', 'owner')).toEqual([])
})
