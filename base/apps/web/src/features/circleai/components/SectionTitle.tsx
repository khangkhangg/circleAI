import type { ReactNode } from 'react'

/** The one section heading: 16 px, semibold, in the text colour, so sections read as a level above their rows. Home, Roadmap, Scope and Context share it. */
export const SECTION_TITLE = 'text-lg leading-6 font-semibold text-foreground'

/** UG04: the heading of every block in a task or feature panel and page: 14 px, weight 600, sentence case. */
export const PANEL_HEADING = 'text-base font-semibold leading-5 text-foreground'

export function SectionTitle({ children, small }: { children: ReactNode; /** The 14 px panel heading. */ small?: boolean }) {
  return <h2 className={small ? PANEL_HEADING : SECTION_TITLE}>{children}</h2>
}
