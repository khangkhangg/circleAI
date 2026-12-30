import { useContext, type ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { t } from '@/features/circleai/i18n'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { Button } from '@/components/ui/button'
import { CalendarIcon, PlusIcon } from '../shell/icons'
import { focusRing } from '../shell/Sidebar'
import { useOff } from '../switches'
import { Choose } from './common'

export type PlanningPage = 'objectives' | 'alignment' | 'my-okrs'

export interface PlanningHeaderProps {
  page: PlanningPage
  title: ReactNode
  subtitle?: ReactNode
  /** The period dropdown. Leave out on a page with no period. */
  period?: { value: string; options: [string, string][]; onChange(next: string): void; title?: string }
  /** The one primary button. Alignment and My OKRs get New objective when this is left out. */
  action?: ReactNode
  /** Rarely used filters beside the period, such as Teams. */
  extra?: ReactNode
  /** Number of things waiting on Insights, shown as a count on its link. */
  insights?: number
}

/** The title row and the Objectives / Alignment / My OKRs switch shared by the three planning pages. The other planning pages are reached from the small links beside the switch. */
export function PlanningHeader({ page, title, subtitle, period, extra, action, insights }: PlanningHeaderProps) {
  const workspace = useContext(WorkspaceContext)?.workspace
  const off = useOff(workspace?.id ?? '')
  const manager = workspace?.role === 'owner' || workspace?.role === 'admin'
  const others = [
    ['projects', t('Projects')],
    ['insights', insights ? t('Insights {insights}', { insights }) : t('Insights')],
    ...(off.includes('decisions') ? [] : [['decisions', t('Decisions')]]),
    ...(manager ? [['workload', t('Workload')]] : []),
  ]
  const primary =
    action ??
    (page === 'objectives' ? null : (
      <Button render={<Link to="/objectives?new=1" />} nativeButton={false}>
        <PlusIcon />
        {t('New objective')}
      </Button>
    ))
  return (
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
              className={cn(
                'inline-flex h-control items-center px-3 text-sm font-medium first:rounded-l-md last:rounded-r-md touch:min-h-11',
                focusRing,
                id === page ? 'bg-surface text-foreground' : 'text-muted-foreground hover:bg-hover',
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
        <nav aria-label={t('Related pages')} className="inline-flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
          {others.map(([id, label]) => (
            <Link
              key={id}
              to={`/${id}`}
              className={cn('inline-flex h-control items-center gap-1 rounded-md px-2 hover:bg-hover hover:text-foreground touch:min-h-11', focusRing)}
            >
              {label}
              {id === 'insights' && insights ? <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" /> : null}
            </Link>
          ))}
        </nav>
        {period ? <Choose icon={<CalendarIcon className="size-4" aria-hidden />} label={t('Period')} value={period.value} title={period.title} onChange={period.onChange} options={period.options} /> : null}
        {extra}
        {primary}
      </div>
    </div>
  )
}

/** The block under the title that stays on screen while the rows scroll: count line, lead stack, filters. */
export function StickyBlock({ children }: { children: ReactNode }) {
  return <div className="sticky top-0 z-10 flex flex-col gap-1 border-b border-border bg-background px-6 py-1">{children}</div>
}
