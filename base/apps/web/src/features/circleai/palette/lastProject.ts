const KEY = 'circleai.lastProject'

export const rememberProject = (id: string) => { try { localStorage.setItem(KEY, id) } catch { /* private mode */ } }

/** The task row in the palette needs a project off a project page: the last one opened, else the first. */
export const pickTarget = <T extends { id: string }>(onPage: T | undefined, projects: T[]) => {
  let last: string | null = null
  try { last = localStorage.getItem(KEY) } catch { /* private mode */ }
  return onPage ?? projects.find((item) => item.id === last) ?? projects[0]
}
