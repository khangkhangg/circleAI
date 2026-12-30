import { Button } from '@/components/ui/button'
import { Link, useSearchParams } from 'react-router'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { locale, t, tn } from '@/features/circleai/i18n'
import { Avatar, StatusBadge, ViewSwitch } from '../components/labels'
import { CalendarIcon } from '../shell/icons'
import { PaceBar } from '../components/okr'
import { EmptyState, LoadFailure, PageLoading } from '../components/states'
import { Choose, PageHeader } from './common'
import { usePlanning, type Objective, type Objectives } from './api'
import { BADGE } from './resultConstants'
import { levelName } from './levels'
import { LevelChip } from './LevelChip'
import { type Scale, periodName, periodOf, periodsFor, scaleOf } from './words'

const QUIET_DAYS = 14

/** Alignment-1440: who contributes to which objective, as a tree from the company down. */
export function AlignmentPage() {
  const { workspace } = useWorkspace()
  const [params, setParams] = useSearchParams()
  const period = params.get('period') ?? periodOf('quarter', new Date())
  const scale = scaleOf(period)
  const table = params.get('view') === 'table'
  const go = (next: Record<string, string>) => setParams({ period, ...(table ? { view: 'table' } : {}), ...next })
  const found = usePlanning<Objectives>(workspace.id, `objectives?period=${period}`)
  if (found.isError) return <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
  if (!found.data) return <PageLoading title={t('Alignment')} />
  const { objectives, teams, gone, within } = found.data
  const ids = new Set(objectives.map((item) => item.id))
  const below = (id: string | null) => objectives.filter((item) => (item.parent_id ?? null) === id)
  const roots = objectives.filter((item) => item.level === 'company' && !item.parent_id)
  const loose = objectives.filter((item) => item.level !== 'company' && !(item.parent_id && ids.has(item.parent_id)))
  // Alignment-1440: what the children score, with the owner's reason when the parent is held off At risk
  const childLine = (item: Objective) => {
    const scores = below(item.id).flatMap((child) => (child.score === null ? [] : [(child.score / 100).toFixed(2)]))
    if (scores.length === 0 && !item.risk_reason) return null
    const reason = item.risk_reason ? ` ${(item.owner.name ?? '').split(' ')[0]}: "${item.risk_reason}"` : ''
    return <span className="text-xs text-muted-foreground">{scores.length ? t('Children score {scores}.', { scores: new Intl.ListFormat(locale(), { type: 'conjunction' }).format(scores) }) : ''}{reason}</span>
  }
  const quiet = objectives.filter((item) => item.key_results.some((result) => (result.quiet_days ?? 0) >= QUIET_DAYS)).length
  // Alignment-1440: who the objective belongs to, as the board words it: Company, "Product team", or the owner's first name
  const whose = (item: Objective) => item.level === 'person' ? (item.owner.name ?? '').split(' ')[0] : item.level === 'team' ? t('{name} team', { name: levelName(item, teams) }) : levelName(item, teams)
  const row = (item: Objective, depth: number): React.ReactNode => (
    <div key={item.id}>
      <Link to={`/objectives?objective=${item.id}&period=${period}`} className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-2 hover:bg-hover" style={{ paddingLeft: `${depth * 2}rem` }}>
        <span className="flex min-w-0 flex-1 basis-64 flex-col">
          <span className="font-semibold wrap-break-word">{item.name}</span>
          <span className="text-xs text-muted-foreground">{scale === 'year' && item.period ? `${periodName(item.period)}. ` : ''}{table && item.parent_id ? `${objectives.find((other) => other.id === item.parent_id)?.name}. ` : ''}{whose(item)}, {tn(item.key_results.length, '{count} key result', '{count} key results')}{item.project_ids?.length ? `, ${tn(item.project_ids.length, '{count} project', '{count} projects')}` : ''}</span>
            {childLine(item)}
        </span>
        <span className="w-20 shrink-0"><LevelChip level={item.level} /></span>
        {item.score === null ? <span className="w-28 text-xs text-muted-foreground">{t('No value yet')}</span> : <span className="w-28"><PaceBar percent={item.score} pace={gone} /></span>}
        <span className="w-24">{item.state && BADGE[item.state] ? <StatusBadge kind={BADGE[item.state]![0]}>{BADGE[item.state]![1]}</StatusBadge> : null}</span>
        <span className="w-20 text-right text-xs text-muted-foreground">{tn(item.people, '{count} person', '{count} people')}</span>
        <Avatar name={item.owner.name ?? ''} />
      </Link>
      {table ? null : below(item.id).map((child) => row(child, depth + 1))}
    </div>
  )
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <PageHeader page="alignment" />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
        <h1 className="text-xl font-semibold">{t('Alignment, {period}', { period: periodName(period) })}</h1>
        <p className="text-sm text-muted-foreground">{t('Who contributes to which objective. A parent score is the average of its children. One child at risk makes the parent At risk unless the owner writes a reason.')}</p>
        <div className="flex flex-wrap items-center gap-3">
          <ViewSwitch label={t('Period length')} value={scale} onChange={(next) => go({ period: periodOf(next as Scale, new Date()) })} views={[{ id: 'month', label: t('Month') }, { id: 'quarter', label: t('Quarter') }, { id: 'year', label: t('Year') }]} />
          <Choose label={t('Period')} value={period} onChange={(next) => go({ period: next })} options={periodsFor(scale, new Date()).map((item): [string, string] => [item, periodName(item)])} />
          <ViewSwitch label={t('Layout')} value={table ? 'table' : 'tree'} onChange={(next) => setParams({ period, ...(next === 'table' ? { view: 'table' } : {}) })} views={[{ id: 'tree', label: t('Tree') }, { id: 'table', label: t('Table') }]} />
        </div>
        {objectives.length === 0 ? <EmptyState title={t('No objectives for {n1}', { n1: periodName(period) })} sentence={scale === 'quarter' ? t('An objective says what you want to reach. Its key results are the numbers that show it.') : t('Objectives are set by quarter. Pick Quarter.')} action={<Button render={<Link to={`/objectives?period=${period}&new=1`} />} nativeButton={false}>{t('New objective')}</Button>} /> : null}
        {within && objectives.length ? <p className="text-sm text-muted-foreground">{t('Objectives are set by quarter. Showing {period}.', { period: periodName(within) })}</p> : null}
        <div>{(table ? objectives : roots).map((item) => row(item, 0))}</div>
        {!table && loose.length ? <section><h2 className="text-sm text-muted-foreground">{t('Not aligned to a company objective')}</h2>{loose.map((item) => row(item, 0))}</section> : null}
        {quiet ? <p className="flex items-center gap-3 text-sm text-muted-foreground"><CalendarIcon className="size-4 shrink-0" aria-hidden />{tn(quiet, '{count} objective has no check-in for 14 days. It shows as Quiet.', '{count} objectives have no check-in for 14 days. They show as Quiet.')}</p> : null}
      </div>
    </div>
  )
}
