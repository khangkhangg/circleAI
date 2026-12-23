import type { ReactNode } from 'react'

/** One size for the title of every project page, so Home, Work, Roadmap, Decisions, Context and Ask match. */
export const PAGE_TITLE = 'text-xl font-semibold'

/** `summary` is one muted sentence with live numbers under the title. */
export function PageTitle({ children, summary }: { children: ReactNode; summary?: string }) {
  const title = <h1 className={PAGE_TITLE}>{children}</h1>
  return summary ? <div className="flex flex-col gap-1">{title}<p className="text-sm text-muted-foreground">{summary}</p></div> : title
}
