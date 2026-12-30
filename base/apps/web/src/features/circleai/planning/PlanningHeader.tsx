import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { t } from '@/features/circleai/i18n'
import { CalendarIcon } from '../shell/icons'
import { focusRing } from '../shell/Sidebar'
import { Choose, PageHeader } from './common'

export type PlanningPage = 'objectives' | 'alignment' | 'my-okrs'

export interface PlanningHeaderProps {
  page: PlanningPage
  title: ReactNode
  subtitle?: ReactNode
  /** The period dropdown. Leave out on a page with no period. */
  period?: { value: string; options: [string, string][]; onChange(next: string): void }
  /** The one primary button, passed on to the tabs row. */
  action?: ReactNode
  insights?: number
}


/** The tabs row, the title row and the Objectives / Alignment / My OKRs switch shared by the three planning pages. */
export function PlanningHeader({ page, title, subtitle, period, action, insights }: PlanningHeaderProps) {
  return (
    <>
      <PageHeader page={page} insights={insights} action={action} />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 pt-4">
        <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
          <h1 className="text-xl font-semibold">{title}</h1>
          {subtitle ? <div className="text-sm text-muted-foreground">{subtitle}</div> : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <nav aria-label={t('Planning pages')} className="inline-flex items-center rounded-md border border-border">
            {([['objectives', t('Objectives')], ['alignment', t('Alignment')], ['my-okrs', t('My OKRs')]] as const).map(([id, label]) => (
              <Link
                key={id}
                to={`/${id}`}
                aria-current={id === page ? 'page' : undefined}
                className={cn('inline-flex h-control items-center px-3 text-sm font-medium first:rounded-l-md last:rounded-r-md touch:min-h-11', focusRing, id === page ? 'bg-surface text-foreground' : 'text-muted-foreground hover:bg-hover')}
              >
                {label}
              </Link>
            ))}
          </nav>
          {period ? <Choose icon={<CalendarIcon className="size-4" aria-hidden />} label={t('Period')} value={period.value} onChange={period.onChange} options={period.options} /> : null}
        </div>
      </div>
    </>
  )
}

/** The block under the title that stays on screen while the rows scroll: count line, lead stack, filters. */
export function StickyBlock({ children }: { children: ReactNode }) {
  return <div className="sticky top-0 z-10 flex flex-col gap-2 border-b border-border bg-background px-6 py-2">{children}</div>
}
