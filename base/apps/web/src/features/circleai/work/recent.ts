const key = (workspaceId: string, field: string) => `circleai.recent.${workspaceId}.${field}`

/** The last 5 picks of a field in a workspace, newest first. */
export function recents(workspaceId: string, field: string): string[] {
  try {
    const found: unknown = JSON.parse(localStorage.getItem(key(workspaceId, field)) ?? '[]')
    return Array.isArray(found) ? found.filter((id): id is string => typeof id === 'string').slice(0, 5) : []
  } catch {
    return []
  }
}

export function remember(workspaceId: string, field: string, id: string) {
  if (!id) return
  localStorage.setItem(key(workspaceId, field), JSON.stringify([id, ...recents(workspaceId, field).filter((item) => item !== id)].slice(0, 5)))
}
