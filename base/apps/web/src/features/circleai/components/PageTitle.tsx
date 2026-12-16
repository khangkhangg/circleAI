import type { ReactNode } from 'react'

/** One size for the title of every project page, so Home, Work, Roadmap, Decisions, Context and Ask match. */
export const PAGE_TITLE = 'text-xl font-semibold'

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className={PAGE_TITLE}>{children}</h1>
}
