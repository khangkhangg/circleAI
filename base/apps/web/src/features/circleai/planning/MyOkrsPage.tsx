import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { useCurrentUser } from '@/features/auth/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t, tn } from '@/features/circleai/i18n'
import { StatusBadge, ViewSwitch } from '../components/labels'
import { PaceBar } from '../components/okr'
import { EmptyState, ListSkeleton, LoadFailure } from '../components/states'
import { CalendarIcon, ClockIcon } from '../shell/icons'
import { usePlanning, type MyYear, type Objective, type Objectives, type Portfolio, type KeyResult } from './api'
import { BADGE } from './resultConstants'
import { InlineCheckIn } from './InlineCheckIn'
import { LeadStack } from './LeadStack'
import { LevelChip } from './LevelChip'
import { keyResultStatus, todayIso } from './keyResultStatus'
import { MyOkrsAside } from './MyOkrsAside'
import { Feeds, LastCheckIns } from './MyOkrsFeeds'
import { myKeyResults, typedKeyResults } from './myKeyResults'
import { Choose } from './common'
import { ControlRow, PageHead, PrimaryAction } from './PageFrame'
import { ProgressRing } from './ProgressRing'
import { useCheckIn } from './useCheckIn'
import { amount, currentPeriod, day, periodName, periods } from './words'

type Mine = ReturnType<typeof myKeyResults>[number]

const DAY = 86400000

/** How long ago the last check-in was, from its date. */
function ago(result: KeyResult) {
  const at = result.history[0]?.at
  if (!at) return t('No check-in yet')
  const n = Math.round((Date.now() - Date.parse(at)) / DAY)
  return n <= 0 ? t('Checked in today') : tn(n, 'Last check-in {count} day ago', 'Last check-in {count} days ago')
}

/**
 * My-OKRs-1440 and my-okrs-v2: the check-ins due this week first, then my key results by
 * objective (or by due date), what feeds them, my last check-ins, and where I help.
 */
export function MyOkrsPage() {
  const { workspace } = useWorkspace()
  const me = useCurrentUser().data
  const [period, setPeriod] = useState(currentPeriod(new Date()))
  const [ids, setIds] = useState<string[]>([])
  const [dueOnly, setDueOnly] = useState(false)
  const [view, setView] = useState('objective')
  const [open, setOpen] = useState<string>()
  const path = `objectives?period=${period}&tasks=1`
  const found = usePlanning<Objectives>(workspace.id, path)
  const year = usePlanning<MyYear>(workspace.id, `my-year?year=${period.slice(0, 4)}`)
  const portfolio = usePlanning<Portfolio>(workspace.id, `portfolio?period=${period}`)

  const objectives = found.data?.objectives ?? []
  const meId = me?.id ?? ''
  const viewing = ids.length ? ids : [meId]
  const readOnly = !(viewing.length === 1 && viewing[0] === meId)
  const leads = [...(portfolio.data?.leads ?? [])]
  if (me && !leads.some((lead) => lead.id === me.id)) {
    leads.push({ id: me.id, name: me.display_name ?? '', projects: 0, objectives: objectives.filter((o) => o.owner.id === me.id).length })
  }
  const who = readOnly ? leads.find((lead) => lead.id === viewing[0])?.name ?? '' : me?.display_name ?? ''

  const mine = viewing.flatMap((id) => myKeyResults(objectives, id))
  const due = typedKeyResults(mine).filter(({ result }) => result.quiet_days !== null)
  const shown = dueOnly ? due : mine
  const today = todayIso()
  const results = mine.map(({ result }) => result)

  const ownedIds = new Set(objectives.filter((objective) => viewing.includes(objective.owner.id)).map((objective) => objective.id))
  const teams = objectives.filter((objective) => objective.level === 'team'
    && (objective.key_results.some((result) => viewing.includes(result.owner.id))
      || objectives.some((child) => child.parent_id === objective.id && ownedIds.has(child.id)))).length
  const tasks = objectives.flatMap((objective) => objective.key_results.flatMap((result) => (result.moves ?? [])
    .flatMap((move) => (move.tasks ?? []).filter((task) => !task.done && task.assignee_ids.some((id) => viewing.includes(id)))
      .map((task) => ({ task, result })))))
    .sort((a, b) => (a.task.due ?? '9').localeCompare(b.task.due ?? '9'))
  const linked = new Map(results.flatMap((result) => (result.moves ?? []).flatMap((move) => move.tasks ?? [])).map((task) => [task.id, task]))
  const projects = results.flatMap((result) => (result.moves ?? []).filter((move) => move.kind === 'project').map((move) => ({ result, move })))

  const quarters = year.data?.quarters ?? []
  const [y, q] = period.split('-Q').map(Number)
  const lastQuarter = q > 1 ? quarters.find((item) => item.period === `${y}-Q${q - 1}`)?.score ?? null : null

  const nextAt = typedKeyResults(mine).flatMap(({ result }) => result.history[0] ? [Date.parse(result.history[0].at) + 7 * DAY] : [])
  const next = nextAt.length ? day(new Date(Math.min(...nextAt)).toISOString()) : null

  // the toast counts what is left after this save, from the render that started it
  const left = Math.max(due.length - 1, 0)
  const checkIn = useCheckIn(path, () => left > 0
    ? tn(left, 'Check-in saved. {count} check-in left this week.', 'Check-in saved. {count} check-ins left this week.')
    : t('Check-in saved. All check-ins are done.'))

  const save = async (result: KeyResult, value: string, note: string, confidence: string) => {
    setOpen(undefined)
    await checkIn(result, value, note, confidence).catch(() => undefined)
  }

  const row = (item: Mine, where: string, withObjective: boolean) => {
    const { result, objective } = item
    const badge = BADGE[keyResultStatus(result, today)]
    if (open === `${where}:${result.id}`) {
      return <InlineCheckIn key={result.id} result={result} objective={objective.name} onSave={(...args) => void save(result, ...args)} onClose={() => setOpen(undefined)} />
    }
    return (
      <div key={result.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border py-2 text-sm touch:min-h-12">
        <Link to={`/objectives?result=${result.id}`} className="flex min-w-0 flex-1 basis-64 flex-col touch:min-h-11 touch:justify-center">
          <span className="wrap-break-word font-medium">{result.name}</span>
          <span className="text-xs text-muted-foreground">
            {withObjective ? `${objective.name}, ` : ''}{result.actual === null ? t('No value yet') : `${amount(result.actual, result.unit)}${result.target === null ? '' : ` / ${amount(result.target, result.unit)}`}`}
          </span>
        </Link>
        {result.percent === null ? null : <PaceBar percent={result.percent} pace={found.data?.gone ?? 0} />}
        {badge ? <StatusBadge kind={badge[0]}>{badge[1]}</StatusBadge> : null}
        <span className="text-xs text-muted-foreground">{ago(result)}</span>
        {result.due ? <span className="text-xs text-muted-foreground">{t('Due {date}', { date: day(result.due) })}</span> : null}
        {result.can_type ? (
          <Button
            type="button" variant="outline" size="sm" disabled={readOnly} className="touch:min-h-11"
            title={readOnly ? t('Only {name} can check in', { name: who }) : undefined}
            onClick={() => setOpen(`${where}:${result.id}`)}
          >{t('Check in')}</Button>
        ) : null}
      </div>
    )
  }

  const groups = [...shown.reduce((map, item) => map.set(item.objective.id, [...(map.get(item.objective.id) ?? []), item]), new Map<string, Mine[]>()).values()]
  const sorted = [...shown].sort((a, b) => (a.result.due ?? '9').localeCompare(b.result.due ?? '9'))
  const group = (items: Mine[]) => {
    const objective: Objective = items[0].objective
    const badge = objective.state ? BADGE[objective.state] : undefined
    return (
      <section key={objective.id} className="flex flex-col">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border py-2">
          <ProgressRing percent={objective.score} />
          <h3 className="text-sm font-semibold">{objective.name}</h3>
          <LevelChip level={objective.level} />
          <span className="text-xs text-muted-foreground">{tn(items.length, '{count} key result', '{count} key results')}</span>
          {objective.level === 'team' && !objective.parent_id ? (
            <span className="text-xs text-warn">
              {t('No parent')} <Link to="/alignment" className="underline underline-offset-2 touch:inline-flex touch:min-h-11 touch:items-center">{t('Set parent')}</Link>
            </span>
          ) : null}
          <span className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
            {t('Score {n}%', { n: objective.score })}{badge ? <StatusBadge kind={badge[0]}>{badge[1]}</StatusBadge> : null}
          </span>
        </div>
        {items.map((item) => row(item, 'group', false))}
      </section>
    )
  }

  const title = readOnly ? t('OKRs of {name}', { name: who })
    : due.length ? tn(due.length, '{count} check-in due this week.', '{count} check-ins due this week.') : t('No check-ins due this week.')
  const subtitle = readOnly ? periodName(period)
    : `${me?.display_name ? `${me.display_name}, ` : ''}${periodName(period)}. ${tn(mine.length, '{count} key result is yours', '{count} key results are yours')}.`
  const loading = (found.isPending || portfolio.isPending) && !found.isError

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
      <PageHead page="my-okrs" title={loading || !readOnly ? t('My OKRs') : title} subtitle={loading ? <span aria-hidden="true" className="inline-block h-4 w-56 animate-pulse rounded-full bg-sunken align-middle" /> : readOnly ? subtitle : <><span>{title}</span>{' · '}{subtitle}</>} primary={<PrimaryAction label={t('New objective')} render={<Link to="/objectives?new=1" />} />} />
<ControlRow count={<span aria-live="polite" className="text-sm text-muted-foreground">
            {loading ? <span className="inline-block h-4 w-56 animate-pulse rounded-full bg-hover align-middle" /> : t('Showing {a} and {b}', {
              a: tn(new Set(shown.map((item) => item.objective.id)).size, '{count} objective', '{count} objectives'),
              b: tn(shown.length, '{count} key result', '{count} key results'),
            })}
          </span>} active={viewing.length + (dueOnly ? 1 : 0)} filters={<>{loading ? <span className="inline-block h-8 w-24 animate-pulse rounded-full bg-hover" /> : (
              <LeadStack leads={leads} selected={viewing} viewerId={meId}
                onToggle={(id) => setIds(viewing.length === 1 && viewing[0] === id ? [] : [id])} onClear={() => setIds([])} max={5} />
            )}<label className="inline-flex items-center gap-2 text-sm touch:min-h-11">
            <Switch checked={dueOnly} onCheckedChange={setDueOnly} />{t('Due this week only')}
          </label><Choose icon={<CalendarIcon className="size-4" aria-hidden />} label={t('Period')} value={period} onChange={setPeriod} options={periods(new Date()).map((p): [string, string] => [p, periodName(p)])} /></>} trailing={<ViewSwitch label={t('View')} views={[{ id: 'objective', label: t('By objective') }, { id: 'due', label: t('By due date') }]} value={view} onChange={setView} />} />
      <div className="flex flex-1 flex-wrap content-start gap-8 px-6 py-4">
        {found.isError ? (
          <div className="min-w-0 flex-1 basis-96"><LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} /></div>
        ) : loading ? (
          <div className="min-w-0 flex-1 basis-96"><ListSkeleton rows={4} /></div>
        ) : (
          <div className="flex min-w-0 flex-1 basis-96 flex-col gap-4">
            {readOnly ? (
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-sunken px-3 py-2 text-sm">
                <span>{t('Viewing {name}. Read only.', { name: who })}</span>
                <Button type="button" variant="ghost" size="sm" className="ml-auto" onClick={() => setIds([])}>{t('Back to my OKRs')}</Button>
              </div>
            ) : due.length ? (
              <section className="flex flex-col gap-2">
                <div className="flex items-center gap-3 rounded-lg border border-warn p-3 text-sm">
                  <ClockIcon className="size-4 shrink-0" aria-hidden />
                  <span><b className="font-semibold">{tn(due.length, '{count} check-in due this week', '{count} check-ins due this week')}</b><br />
                    <span className="text-muted-foreground">{t('Takes under a minute each. Type the number, pick confidence.')}</span></span>
                </div>
                {due.map((item) => row(item, 'due', true))}
              </section>
            ) : mine.length ? (
              <div className="rounded-lg border border-ok p-3 text-sm">
                <b className="font-semibold">{t('All check-ins are done.')}</b>
                {next ? <span className="text-muted-foreground">{` ${t('Next one: {date}.', { date: next })}`}</span> : null}
              </div>
            ) : null}
            {mine.length === 0 ? (
              <EmptyState
                title={readOnly ? t('{name} owns no key results', { name: who }) : t('No key results are yours yet')}
                sentence={t('A key result shows here when you are its owner.')}
                action={<Button render={<Link to="/objectives" />} nativeButton={false}>{t('Objectives')}</Button>}
              />
            ) : shown.length === 0 ? (
              <EmptyState title={t('No check-ins due this week')} sentence={t('Turn off Due this week only to see all of your key results.')} />
            ) : (
              <section className="flex flex-col gap-2">
                <h2 className="text-base font-semibold">{t('My key results')}</h2>
                {view === 'due' ? sorted.map((item) => row(item, 'group', true)) : groups.map(group)}
              </section>
            )}
            <Feeds projects={projects} tasks={tasks} today={today} />
            <LastCheckIns results={results} />
          </div>
        )}
        {loading ? <div aria-hidden="true" className="h-48 w-80 max-w-full animate-pulse rounded-lg bg-sunken" /> : <MyOkrsAside results={results} quarters={quarters} last={lastQuarter} teams={teams} owned={ownedIds.size} tasks={linked.size} done={[...linked.values()].filter((task) => task.done).length} />}
      </div>
    </div>
  )
}
