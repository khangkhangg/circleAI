import type { ReactNode } from 'react'

/** The one section heading: 14 px, medium, muted. Home, Roadmap, Scope and Context share it. */
export const SECTION_TITLE = 'text-sm font-medium text-muted-foreground'

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className={SECTION_TITLE}>{children}</h2>
}
