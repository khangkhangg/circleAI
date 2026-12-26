export interface RecentItem { id: string; title: string; meta?: string; to: string }

const KEY = (workspaceId: string) => `circleai.palette.recent.${workspaceId}`
const MAX = 5

// One row per place: the same path or id, or a row that reads the same
const same = (a: RecentItem, b: RecentItem) => a.to === b.to || a.id === b.id || (a.title === b.title && a.meta === b.meta)

export function readRecent(workspaceId: string): RecentItem[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY(workspaceId)) ?? '[]')
    return Array.isArray(list) ? list.filter((item) => item && item.to && item.title).filter((item, at, all) => all.findIndex((other) => same(other, item)) === at).slice(0, MAX) : []
  } catch {
    return []
  }
}

/** Newest first, one row per place, kept in this browser for this workspace. */
export function rememberRecent(workspaceId: string, item: RecentItem) {
  const next = [item, ...readRecent(workspaceId).filter((old) => !same(old, item))].slice(0, MAX)
  try {
    localStorage.setItem(KEY(workspaceId), JSON.stringify(next))
  } catch {
    // private mode: the list lasts for this page only
  }
}
