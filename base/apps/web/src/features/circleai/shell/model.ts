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

const PAGES = ['Home', 'Work', 'Roadmap', 'Release', 'Notes', 'Decisions', 'Context', 'Activity', 'Ask']

export function projectLinks(role: Role, projectId: string, off: readonly string[] = [], quality = false): NavLink[] {
  const pages = role === 'guest' ? ['Home', 'Tasks'] : PAGES.filter((page) => (quality || page !== 'Release') && !off.includes(page.toLowerCase()))
  return pages.map((label) => ({ label, to: `/projects/${projectId}/${label.toLowerCase()}` }))
}
