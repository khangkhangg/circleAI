import { expect, test } from 'bun:test'
import { QueryClient } from '@tanstack/react-query'
import type { CacheEntry } from '@/lib/localCache'
import { MAX_PLANNING_BYTES, persistablePlanning, seedPlanning } from './planningCache'

const key = (workspace: string, path: string) => ['circleai', 'planning', workspace, path] as const
const entry = (k: readonly unknown[], data: unknown, savedAt: number): CacheEntry => ({ key: JSON.stringify(k), data, savedAt, size: 4 })

test('only a planning answer of this workspace within the size limit is kept', () => {
  expect(persistablePlanning(key('w1', 'portfolio'), { projects: [] }, 'w1')).toBe(true)
  expect(persistablePlanning(key('w2', 'portfolio'), {}, 'w1')).toBe(false)
  expect(persistablePlanning(['chat', 'w1', 'pins'], {}, 'w1')).toBe(false)
  expect(persistablePlanning(key('w1', 'portfolio'), undefined, 'w1')).toBe(false)
  expect(persistablePlanning(key('w1', 'portfolio'), 'x'.repeat(MAX_PLANNING_BYTES), 'w1')).toBe(false)
})

test('a saved answer fills an empty query once, old or foreign ones are removed', () => {
  const client = new QueryClient()
  const now = 10 * 24 * 60 * 60_000
  client.setQueryData(key('w1', 'objectives'), { fresh: true })
  const entries = [
    entry(key('w1', 'portfolio'), { projects: [1] }, now - 1000),
    entry(key('w1', 'objectives'), { fresh: false }, now - 1000),
    entry(key('w1', 'alignment'), { old: true }, 1),
    entry(key('w2', 'portfolio'), { other: true }, now - 1000),
    entry(['chat', 'w1', 'pins'], [], now - 1000),
  ]
  const remove = seedPlanning(client, entries, 'w1', now)
  expect(client.getQueryData<unknown>(key('w1', 'portfolio'))).toEqual({ projects: [1] })
  expect(client.getQueryState(key('w1', 'portfolio'))?.dataUpdatedAt).toBe(now - 1000)
  expect(client.getQueryData<unknown>(key('w1', 'objectives'))).toEqual({ fresh: true })
  expect(client.getQueryData<unknown>(key('w1', 'alignment'))).toBeUndefined()
  expect(remove).toEqual([JSON.stringify(key('w1', 'alignment'))])
  client.clear()
})
