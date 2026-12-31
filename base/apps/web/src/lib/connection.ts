import type { QueryClient } from '@tanstack/react-query'

import { useSyncExternalStore } from 'react'

/**
 * Whether the app can reach the server, for the banner in the app shell. Each source says when it goes down and when
 * it is back; the browser being offline counts too. The store lives here, below the features, so the workspace events
 * socket, the chat socket and the shell can all use it without importing each other.
 */
export type ConnectionSource = 'events' | 'chat' | 'queries' | 'browser'

/** `lost`: reconnecting for more than 2 seconds, a small pill says so. `failed`: still down after a minute, "Orbit is unavailable" covers the app. */
export type ConnectionPhase = 'connected' | 'lost' | 'failed'

export interface ConnectionState {
  phase: ConnectionPhase
  /** When the first source went down (`Date.now()`); `null` while everything is up. */
  lostAt: number | null
}

export interface ConnectionStoreOptions {
  /** A drop shorter than this never shows. Default 2000. */
  showAfterMs?: number
  /** A drop longer than this is `failed`. Default 60000. */
  failAfterMs?: number
}

const CONNECTED: ConnectionState = { phase: 'connected', lostAt: null }

/** One store for the app (`connection` below); a test makes its own with short times. */
export function createConnectionStore(options: ConnectionStoreOptions = {}) {
  const showAfterMs = options.showAfterMs ?? 2000
  const failAfterMs = options.failAfterMs ?? 60_000
  const down = new Set<ConnectionSource>()
  const listeners = new Set<() => void>()
  const retryListeners = new Set<() => void>()
  let state = CONNECTED
  let showTimer: ReturnType<typeof setTimeout> | undefined
  let failTimer: ReturnType<typeof setTimeout> | undefined

  const set = (next: ConnectionState) => {
    state = next
    for (const listener of listeners) listener()
  }

  return {
    getState: () => state,
    subscribe(listener: () => void): () => void {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    /** A source is down (`true`) or back (`false`). The connection is lost while any source is down. */
    report(source: ConnectionSource, isDown: boolean) {
      if (down.has(source) === isDown) return
      if (isDown) down.add(source)
      else down.delete(source)
      if (down.size === 0) {
        clearTimeout(showTimer)
        clearTimeout(failTimer)
        set(CONNECTED)
      } else if (state.lostAt === null) {
        // Not shown yet: a blip that ends within `showAfterMs` stays `connected`.
        set({ phase: 'connected', lostAt: Date.now() })
        showTimer = setTimeout(() => {
          if (state.lostAt !== null && state.phase === 'connected') set({ phase: 'lost', lostAt: state.lostAt })
        }, showAfterMs)
        failTimer = setTimeout(() => {
          if (state.lostAt !== null) set({ phase: 'failed', lostAt: state.lostAt })
        }, failAfterMs)
      }
    },
    /** Runs when the user asks to retry: a socket reconnects at once, the shell fetches the core queries again. */
    onRetry(listener: () => void): () => void {
      retryListeners.add(listener)
      return () => retryListeners.delete(listener)
    },
    /** The Retry button: everything tries again now. The phase changes only when a source is back. */
    retry() {
      for (const listener of [...retryListeners]) listener()
    },
  }
}

export const connection = createConnectionStore()

if (typeof window !== 'undefined') {
  const browser = () => connection.report('browser', window.navigator.onLine === false)
  window.addEventListener('online', browser)
  window.addEventListener('offline', browser)
  browser()
}

export const reportConnection = connection.report
export const onConnectionRetry = connection.onRetry
export const retryConnection = connection.retry

/** The connection status of the app, with the time of the drop. */
export function useConnection(): ConnectionState {
  return useSyncExternalStore(connection.subscribe, connection.getState)
}

/** The id of the toast a busy server (429 or 5xx) leaves; a later answered request clears it. */
export const BUSY_TOAST_ID = 'server-busy'

/** Every failed try got a 429 or a 5xx answer: the server is busy, not away. */
export function serverBusy(queries: Pick<QueryLike, 'error' | 'failureReason'>[]): boolean {
  const errors = queries.map((query) => query.error ?? query.failureReason).filter(Boolean)
  return errors.length > 0 && errors.every((error) => isConnectionFailure(error) && typeof (error as { status?: unknown }).status === 'number')
}

/**
 * Any answered read proves the server is back: the listed queries that gave up try again,
 * so the "Busy, retrying" pill does not outlive the data. Returns the stop function.
 */
export function retryGivenUpOnAnswer(client: QueryClient, keys: readonly (readonly unknown[])[]): () => void {
  return client.getQueryCache().subscribe((event) => {
    if (event.type !== 'updated' || event.action.type !== 'success') return
    for (const queryKey of keys) void client.refetchQueries({ queryKey, exact: true, predicate: (query) => query.state.status === 'error' })
  })
}

/**
 * Calls `reconnect` when a socket should skip the rest of its backoff wait: the browser is online again, the tab is
 * visible again, or the user pressed Retry. Returns the function that stops it.
 */
export function watchReconnect(reconnect: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const visible = () => {
    if (document.visibilityState === 'visible') reconnect()
  }
  window.addEventListener('online', reconnect)
  document.addEventListener('visibilitychange', visible)
  const stop = onConnectionRetry(reconnect)
  return () => {
    window.removeEventListener('online', reconnect)
    document.removeEventListener('visibilitychange', visible)
    stop()
  }
}

/** The network failed, the server answered 5xx, or it is busy (429). A 4xx is an answer, not a lost connection. */
export function isConnectionFailure(error: unknown): boolean {
  const status = (error as { status?: unknown } | null)?.status
  return typeof status !== 'number' || status >= 500 || status === 429
}

/** `retry` of a core query (setup status, current user, workspaces): six more tries, and none after a 4xx. */
export function retryConnectionFailure(failureCount: number, error: unknown): boolean {
  return failureCount < 6 && isConnectionFailure(error)
}

/** `retry` of a side query (inbox counts, badges, recordings): a busy server (429) gets 3 tries, a 5xx gets 2, a 4xx none. */
export function retrySideQuery(failureCount: number, error: unknown): boolean {
  const status = (error as { status?: unknown } | null)?.status
  return status === 429 ? failureCount < 3 : typeof status === 'number' && status >= 500 && failureCount < 2
}

/** `retry` of a page query: only a busy server (429) is tried again, 3 times. */
export const retryBusy = (failureCount: number, error: unknown): boolean => (error as { status?: unknown } | null)?.status === 429 && failureCount < 3

/** The seconds a 429 asked us to wait, when the error carries them (`retryAfter` or a `Retry-After` header). */
function retryAfterMs(error: unknown): number {
  const e = error as { retryAfter?: unknown; headers?: { get?: (name: string) => string | null } } | null
  const seconds = Number(e?.retryAfter ?? e?.headers?.get?.('Retry-After'))
  return Number.isFinite(seconds) ? seconds * 1000 : 0
}

/** `retryDelay` of every query: a 429 waits the longer of `Retry-After` and 2 s (at most 30 s), anything else 1, 2, 4, 8, 16, then 30 seconds. */
export function retryDelay(attempt: number, error?: unknown): number {
  if ((error as { status?: unknown } | null)?.status === 429) return Math.min(Math.max(retryAfterMs(error), 2000), 30_000)
  return Math.min(1000 * 2 ** attempt, 30_000)
}
export const connectionRetryDelay = retryDelay

interface QueryLike {
  data: unknown
  isError: boolean
  error: unknown
  failureCount: number
  failureReason: unknown
}

/** The last try of a query could not reach the server, whether it still retries or has given up. */
export function queryLostConnection(query: QueryLike): boolean {
  if (query.isError) return isConnectionFailure(query.error)
  return query.failureCount > 0 && isConnectionFailure(query.failureReason)
}

/**
 * A query has nothing good to show: it failed with no data, or the server refused it (a 4xx: access removed, record
 * deleted), which data from before must not hide. A lost connection with data from before is not this.
 */
export function loadFailed(query: Pick<QueryLike, 'data' | 'isError' | 'error'>): boolean {
  return query.isError && (query.data === undefined || !isConnectionFailure(query.error))
}

/**
 * The load of a gate does not work: `loadFailed`, or nothing to render and failed twice while it still retries. With
 * data from before, a refetch that lost the connection is not this: the app stays on screen and the banner tells the
 * user.
 */
export function firstLoadFailed(query: QueryLike): boolean {
  return loadFailed(query) || (query.data === undefined && query.failureCount > 1)
}
