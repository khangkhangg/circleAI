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
}

export interface NavLink {
  to: string
  label: string
}

const PAGES = ['Home', 'Work', 'Roadmap', 'Notes', 'Decisions', 'Context', 'Activity', 'Ask']

export function projectLinks(role: Role, projectId: string, off: readonly string[] = []): NavLink[] {
  const pages = role === 'guest' ? ['Home', 'Tasks'] : PAGES.filter((page) => !off.includes(page.toLowerCase()))
  return pages.map((label) => ({ label, to: `/projects/${projectId}/${label.toLowerCase()}` }))
}
