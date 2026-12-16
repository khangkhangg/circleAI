import { useState } from 'react'

export interface SavedView { id: string; name: string; query: string }

const key = (projectId: string) => `circleai.work.views.${projectId}`
const read = (projectId: string): SavedView[] => {
  try { return JSON.parse(window.localStorage.getItem(key(projectId)) ?? '[]') as SavedView[] } catch { return [] }
}

/** The URL keys that make a view; the open task and the add row are not part of it. */
export const viewQuery = (params: URLSearchParams) => {
  const next = new URLSearchParams(params)
  for (const name of ['task', 'new', 'result']) next.delete(name)
  return next.toString()
}

/** C56: named views, kept in this browser per project (there is no server endpoint for them yet). */
export function useSavedViews(projectId: string) {
  const [views, setViews] = useState<SavedView[]>(() => read(projectId))
  const write = (next: SavedView[]) => { window.localStorage.setItem(key(projectId), JSON.stringify(next)); setViews(next) }
  return {
    views,
    save: (name: string, query: string, id?: string) => write(id ? views.map((view) => (view.id === id ? { ...view, name, query } : view)) : [...views, { id: crypto.randomUUID(), name, query }]),
    rename: (id: string, name: string) => write(views.map((view) => (view.id === id ? { ...view, name } : view))),
    restore: (view: SavedView, index: number) => { const rest = read(projectId).filter((item) => item.id !== view.id); write([...rest.slice(0, index), view, ...rest.slice(index)]) },
    remove: (id: string) => write(views.filter((view) => view.id !== id)),
  }
}
