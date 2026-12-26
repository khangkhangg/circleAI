import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useCurrentUser } from '@/features/auth/api'
import { t } from '@/features/circleai/i18n'
import { Skeleton } from '@/components/ui/skeleton'
import { ProgressBar } from '../components/labels'
import { HelpRequestDialog } from './HelpRequestDialog'
import { unitWord, useWeekLoad } from './hooks'
import { TruncatedNote } from './TruncatedNote'
import { UsersIcon } from '../shell/icons'

/** Your load: this week against your capacity, with the way to ask for help. */
/** `overdue` is the page's own count (every project); the service counts only the projects it reads. */
export function MyLoadCard({ workspaceId, overdue }: { workspaceId: string; overdue?: number }) {
  const me = useCurrentUser().data?.id
  const load = useWeekLoad(workspaceId)
  const [asking, setAsking] = useState(false)
  const mine = load.data?.members?.find((member) => member.user.id === me)
  if (load.isPending) return <Skeleton className="mx-6 mt-4 h-12" />
  if (load.isError || !load.data)
    return (
      <section aria-label={t('Your load')} className="mx-6 mt-4 flex flex-wrap items-center gap-3 rounded-md border border-border px-3 py-2 text-sm text-muted-foreground">
        {t('Could not load your load. Try again')}
        <Button variant="outline" className="ml-auto min-h-11" onClick={() => void load.refetch()}>
          {t('Try again')}
        </Button>
      </section>
    )
  const unit = unitWord(load.data.unit)
  const row = mine ?? { load: 0, overdue: 0, capacity: load.data.unit === 'hours' ? 40 : 10 } // the service's default week
  return (
    <section aria-label={t('Your load')} className="mx-6 mt-4 flex flex-wrap items-center gap-3 rounded-md border border-border px-3 py-2">
      <span className="font-medium">{t('Your load')}</span>
      <ProgressBar done={row.load} total={row.capacity} count={false} className="w-40" />
      <span className="text-sm tabular-nums text-muted-foreground">
        {t('{done} of {total}', { done: row.load, total: row.capacity })} {unit} · {t('This week')}
      </span>
      {(overdue ?? row.overdue) ? <span className="text-sm text-danger" title={t('Open tasks due before today, across all projects')}>{t('{n} overdue', { n: overdue ?? row.overdue })}</span> : null}
      <Button variant="outline" className="ml-auto min-h-11" onClick={() => setAsking(true)}>
        <UsersIcon />
        {t('Ask for help')}
      </Button>
      <TruncatedNote team={load.data} className="basis-full" />
      {asking ? <HelpRequestDialog onClose={() => setAsking(false)} /> : null}
    </section>
  )
}
