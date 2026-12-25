import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { Link } from 'react-router'
import { cn } from 'cn'
import { focusRing } from './Sidebar'
import { t } from '@/features/circleai/i18n'
import type { NavLink } from './model'

export function Header({ label, links, current, action }: { label: string; links: NavLink[]; current?: string; action?: ReactNode }) {
  return (
    <header className="flex h-header shrink-0 items-stretch gap-4 border-b border-border px-6">
      <nav aria-label={t(label)} className="flex min-w-0 snap-x items-stretch gap-4 overflow-x-auto max-md:[mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            aria-current={link.label === current ? 'page' : undefined}
            className={cn('inline-flex shrink-0 snap-start items-center justify-center border-b-2 px-1 text-base font-medium touch:min-w-control', link.label === current ? 'border-foreground' : 'border-transparent text-muted-foreground', focusRing)}
          >
            {t(link.label)}
          </Link>
        ))}
      </nav>
      <span className="ml-auto flex shrink-0 items-center">{action}</span>
    </header>
  )
}

/** The 56 px band is there from the first render of a project page; the real bar replaces it in place, so the page never moves down. */
export function ProjectBar<T>({ expected, loading = true, project, children }: { expected?: string; loading?: boolean; project: T | undefined; children: (project: T) => ReactNode }) {
  if (project) return <>{children(project)}</>
  return expected && loading ? <header aria-hidden="true" className="flex h-header shrink-0 items-center gap-4 border-b border-border px-6"><Skeleton className="h-5 w-40" /></header> : null
}
