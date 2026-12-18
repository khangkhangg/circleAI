import { Link } from 'react-router'
import { useCurrentUser } from '@/features/auth/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t, tn } from '@/features/circleai/i18n'
import { StatusBadge } from '../components/labels'
import { PaceBar } from '../components/okr'
import { EmptyState, LoadFailure, PageLoading } from '../components/states'
import { PageHeader } from './common'
import { usePlanning, type Objectives } from './api'
import { BADGE } from './ObjectivesPage'
import { levelName } from './levels'
import { keyResultStatus, todayIso } from './keyResultStatus'
import { currentPeriod, periodName } from './words'

/** My-OKRs-1440: the key results that are mine, the one that needs a check-in first, and where I help. */
export function MyOkrsPage() {
  const { workspace } = useWorkspace()
  const me = useCurrentUser().data
  const period = currentPeriod(new Date())
  const found = usePlanning<Objectives>(workspace.id, `objectives?period=${period}`)
  if (found.isError) return <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
  if (!found.data) return <PageLoading title={t('My OKRs')} />
  const { objectives, teams, gone } = found.data
  const mine = objectives.flatMap((objective) => objective.key_results.filter((result) => result.owner.id === me?.id).map((result) => ({ result, objective })))
  const due = mine.find(({ result }) => result.quiet_days != null)
  const owned = objectives.filter((objective) => objective.owner.id === me?.id)
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <PageHeader page="my-okrs" />
      <div className="flex min-h-0 flex-1 flex-wrap content-start gap-8 overflow-y-auto px-6 py-4">
        <div className="flex min-w-0 flex-1 basis-96 flex-col gap-4">
          <h1 className="text-xl font-semibold">{t('My OKRs, {period}', { period: periodName(period) })}</h1>
          <p className="text-sm text-muted-foreground">{me?.display_name ? `${me.display_name}. ` : ''}{tn(mine.length, '{count} key result is yours', '{count} key results are yours')}</p>
          {due ? (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-warn p-4 text-sm">
              <span className="min-w-0 flex-1 basis-64"><b className="font-semibold">{t('Check in on {name}', { name: due.result.name })}</b><br /><span className="text-muted-foreground">{tn(due.result.quiet_days ?? 0, 'No check-in for {count} day', 'No check-in for {count} days')}</span></span>
              <Link to={`/objectives?result=${due.result.id}&focus=value`} className="inline-flex min-h-control items-center rounded-md bg-primary px-3 font-medium text-primary-foreground">{t('Check in')}</Link>
            </div>
          ) : null}
          {mine.length === 0 ? <EmptyState title={t('No key results are yours yet')} sentence={t('A key result shows here when you are its owner.')} /> : null}
          {mine.map(({ result, objective }) => {
            const badge = BADGE[keyResultStatus(result, todayIso())]
            return (
              <Link key={result.id} to={`/objectives?result=${result.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-2 hover:bg-hover">
                <span className="flex min-w-0 flex-1 basis-64 flex-col">
                  <span className="font-medium wrap-break-word">{result.name}</span>
                  <span className="text-xs text-muted-foreground"><span className="rounded-md bg-sunken px-2">{levelName(objective, teams)}</span> {objective.name}</span>
                </span>
                {result.percent === null ? null : <PaceBar percent={result.percent} pace={gone} />}
                {badge ? <StatusBadge kind={badge[0]}>{badge[1]}</StatusBadge> : null}
              </Link>
            )
          })}
        </div>
        <aside className="flex w-80 max-w-full flex-col gap-2">
          <h2 className="text-base font-semibold">{t('Where I help')}</h2>
          <div className="flex flex-col gap-2 rounded-lg border border-border p-4 text-sm">
            <span>{tn(owned.length, 'Owner of {count} objective', 'Owner of {count} objectives')}</span>
            <span>{tn(mine.length, '{count} key result of mine', '{count} key results of mine')}</span>
          </div>
        </aside>
      </div>
    </div>
  )
}
