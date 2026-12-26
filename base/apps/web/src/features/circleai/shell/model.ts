export type Role = 'owner' | 'admin' | 'member' | 'guest'

export interface Doc {
  id: string
  title: string
  docs?: Doc[]
}

export interface Project {
  id: string
  name: string
  docs: Doc[]
  /** The project colour, for its tile in the collapsed rail */
  color?: string
  /** Something new in the project, a dot on its rail tile */
  unread?: boolean
}

export interface NavLink {
  to: string
  label: string
}

const PAGES = ['Home', 'Work', 'Roadmap', 'Release', 'Releases', 'Notes', 'Decisions', 'Context', 'Activity', 'Ask']

export function projectLinks(role: Role, projectId: string, off: readonly string[] = [], quality = false): NavLink[] {
  const pages = role === 'guest' ? ['Home', 'Tasks'] : PAGES.filter((page) => (quality || !page.startsWith('Release')) && !off.includes(page.toLowerCase()))
  return pages.map((label) => ({ label, to: `/projects/${projectId}/${label.toLowerCase()}` }))
}

/** The project the shell bar shows. On the Projects list `?project=` only opens the side panel, so the page keeps its own header. */
export function activeProjectOf(pathname: string, search: string): string | undefined {
  const inPath = pathname.match(/^\/(?:tasks\/)?projects\/([^/]+)/)?.[1]
  if (inPath || pathname === '/projects') return inPath
  return new URLSearchParams(search).get('project') ?? undefined
}
