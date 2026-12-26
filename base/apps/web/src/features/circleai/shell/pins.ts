import { useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import { t } from '@/features/circleai/i18n'

export const PIN_LIMIT = 5

const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/**
 * The member's pinned projects, kept in this browser per user and workspace.
 * shortcut: no backend route for pins yet, so they do not follow the member to another browser; replace with a per-member server list.
 */
export function usePinnedProjects(workspaceId: string, userId: string, projects: { id: string; name: string }[]) {
  const key = `circleai.pins.${userId}.${workspaceId}`
  const raw = useSyncExternalStore(subscribe, () => {
    try {
      return localStorage.getItem(key) ?? '[]'
    } catch {
      return '[]' // blocked storage counts as no pins
    }
  })
  let parsed: unknown = []
  try {
    parsed = JSON.parse(raw)
  } catch {
    // a damaged value counts as no pins
  }
  const stored = Array.isArray(parsed) ? [...new Set(parsed.filter((id): id is string => typeof id === 'string'))] : []
  // a removed project drops out of the list, and out of the limit; the stored ids stay as they are
  const pinned = stored.filter((id) => projects.some((project) => project.id === id))
  const toggle = (id: string) => {
    if (!userId) return
    const has = stored.includes(id)
    if (!has && pinned.length >= PIN_LIMIT) {
      const names = pinned.map((pid) => projects.find((project) => project.id === pid)?.name ?? '')
      toast(t('{n} projects pinned. Unpin one first.', { n: PIN_LIMIT }), { description: names.join(', ') })
      return
    }
    try {
      localStorage.setItem(key, JSON.stringify(has ? stored.filter((item) => item !== id) : [...stored, id]))
    } catch {
      return // full or blocked storage: nothing to save
    }
    listeners.forEach((listener) => listener())
  }
  return { pinned, toggle }
}
