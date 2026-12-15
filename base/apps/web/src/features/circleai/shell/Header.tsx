import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from 'cn'
import { focusRing } from './Sidebar'
import { t } from '@/features/circleai/i18n'
import type { NavLink } from './model'

export function Header({ label, links, current, action }: { label: string; links: NavLink[]; current?: string; action?: ReactNode }) {
  return (
    <header className="flex h-header shrink-0 items-stretch gap-4 border-b border-border px-6">
      <nav aria-label={t(label)} className="flex min-w-0 items-stretch gap-4 overflow-x-auto">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            aria-current={link.label === current ? 'page' : undefined}
            className={cn('inline-flex items-center justify-center border-b-2 px-1 text-base font-medium touch:min-w-control', link.label === current ? 'border-foreground' : 'border-transparent text-muted-foreground', focusRing)}
          >
            {t(link.label)}
          </Link>
        ))}
      </nav>
      <span className="ml-auto flex shrink-0 items-center">{action}</span>
    </header>
  )
}
