import type { QueryClient, QueryKey } from '@tanstack/react-query'
import { deleteEntries, readEntries, writeEntry, type CacheEntry } from '@/lib/localCache'

/** The last answer of each planning page on this device, so a cold open shows rows at once and the server answer replaces them. */
export const MAX_PLANNING_BYTES = 1_500_000
const MAX_AGE_MS = 7 * 24 * 60 * 60_000
const WRITE_DELAY_MS = 1000

const isPlanningKey = (key: unknown, workspaceId: string) =>
  Array.isArray(key) && key[0] === 'circleai' && key[1] === 'planning' && key[2] === workspaceId

export function persistablePlanning(key: QueryKey, data: unknown, workspaceId: string): boolean {
  return data !== undefined && isPlanningKey(key, workspaceId) && JSON.stringify(data).length < MAX_PLANNING_BYTES
}

/** Fills queries that have no data yet. Returns the keys to delete: too old. */
export function seedPlanning(queryClient: QueryClient, entries: readonly CacheEntry[], workspaceId: string, now: number): string[] {
  const remove: string[] = []
  for (const entry of entries) {
    let key: QueryKey
    try { key = JSON.parse(entry.key) } catch { continue }
    if (!isPlanningKey(key, workspaceId)) continue
    if (now - entry.savedAt > MAX_AGE_MS) remove.push(entry.key)
    else if (queryClient.getQueryData(key) === undefined) queryClient.setQueryData(key, entry.data, { updatedAt: entry.savedAt })
  }
  return remove
}

export async function restorePlanningCache(queryClient: QueryClient, workspaceId: string) {
  await deleteEntries(seedPlanning(queryClient, await readEntries(), workspaceId, Date.now()))
}

/** Saves each planning answer the server gives. Returns the function that stops it. */
export function persistPlanningCache(queryClient: QueryClient, workspaceId: string): () => void {
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
    if (event.type !== 'updated' || event.action.type !== 'success' || event.action.manual) return
    const { query } = event
    if (!isPlanningKey(query.queryKey, workspaceId)) return
    clearTimeout(timers.get(query.queryHash))
    timers.set(query.queryHash, setTimeout(() => {
      timers.delete(query.queryHash)
      if (persistablePlanning(query.queryKey, query.state.data, workspaceId)) void writeEntry(JSON.stringify(query.queryKey), query.state.data)
    }, WRITE_DELAY_MS))
  })
  return () => {
    unsubscribe()
    for (const timer of timers.values()) clearTimeout(timer)
  }
}
