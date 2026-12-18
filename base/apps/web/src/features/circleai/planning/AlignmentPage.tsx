import { Link, useSearchParams } from 'react-router'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t, tn } from '@/features/circleai/i18n'
import { Avatar, StatusBadge } from '../components/labels'
import { PaceBar } from '../components/okr'
import { EmptyState, LoadFailure, PageLoading } from '../components/states'
import { Choose, PageHeader } from './common'
import { usePlanning, type Objective, type Objectives } from './api'
import { BADGE } from './ObjectivesPage'
import { LEVEL_NAME, levelName } from './levels'
import { currentPeriod, periodName, periods } from './words'

/** Alignment-1440: who contributes to which objective, as a tree from the company down. */
export function AlignmentPage() {
  const { workspace } = useWorkspace()
  const [params, setParams] = useSearchParams()
  const period = params.get('period') ?? currentPeriod(new Date())
  const found = usePlanning<Objectives>(workspace.id, `objectives?period=${period}`)
  if (found.isError) return <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
  if (!found.data) return <PageLoading title={t('Alignment')} />
  const { objectives, teams, gone } = found.data
  const ids = new Set(objectives.map((item) => item.id))
  const below = (id: string | null) => objectives.filter((item) => (item.parent_id ?? null) === id)
  const roots = objectives.filter((item) => item.level === 'company' && !item.parent_id)
  const loose = objectives.filter((item) => item.level !== 'company' && !(item.parent_id && ids.has(item.parent_id)))
  const row = (item: Objective, depth: number): React.ReactNode => (
    <div key={item.id}>
      <Link to={`/objectives?objective=${item.id}&period=${period}`} className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-2 hover:bg-hover" style={{ paddingLeft: `${depth * 2}rem` }}>
        <span className="flex min-w-0 flex-1 basis-64 flex-col">
          <span className="font-semibold wrap-break-word">{item.name}</span>
          <span className="text-xs text-muted-foreground">{levelName(item, teams)}, {tn(item.key_results.length, '{count} key result', '{count} key results')}</span>
        </span>
        <span className="w-20 shrink-0 rounded-md bg-sunken px-2 text-center text-xs">{LEVEL_NAME[item.level]}</span>
        {item.score === null ? <span className="w-28 text-xs text-muted-foreground">{t('No value yet')}</span> : <span className="w-28"><PaceBar percent={item.score} pace={gone} /></span>}
        <span className="w-24">{item.state && BADGE[item.state] ? <StatusBadge kind={BADGE[item.state]![0]}>{BADGE[item.state]![1]}</StatusBadge> : null}</span>
        <span className="w-20 text-right text-xs text-muted-foreground">{tn(item.people, '{count} person', '{count} people')}</span>
        <Avatar name={item.owner.name ?? ''} />
      </Link>
      {below(item.id).map((child) => row(child, depth + 1))}
    </div>
  )
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <PageHeader page="alignment" />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
        <h1 className="text-xl font-semibold">{t('Alignment, {period}', { period: periodName(period) })}</h1>
        <p className="text-sm text-muted-foreground">{t('Who contributes to which objective. A parent score is the average of its children. One child at risk makes the parent At risk.')}</p>
        <Choose className="self-start" label={t('Period')} value={period} onChange={(next) => setParams({ period: next })} options={periods(new Date()).map((item): [string, string] => [item, periodName(item)])} />
        {objectives.length === 0 ? <EmptyState title={t('No objectives for {n1}', { n1: periodName(period) })} sentence={t('An objective says what you want to reach. Its key results are the numbers that show it.')} /> : null}
        <div>{roots.map((item) => row(item, 0))}</div>
        {loose.length ? <section><h2 className="text-sm text-muted-foreground">{t('Not aligned to a company objective')}</h2>{loose.map((item) => row(item, 0))}</section> : null}
      </div>
    </div>
  )
}
