import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t, tn } from '@/features/circleai/i18n'
import { Sparkline } from '../components/StatTile'
import { Banner, EmptyState, Skeleton } from '../components/states'
import { plainFailure } from '../components/failure'
import { Choose, PageHeader } from '../planning/common'
import { usePlanning, type Portfolio } from '../planning/api'
import { currentPeriod } from '../planning/words'
import { CapacityDialog } from './CapacityDialog'
import { MemberPanel, type PanelTab } from './MemberPanel'
import { useWorkload, useWorkloadSettings, type MemberLoad } from './api'
import { RANGES, overCount, roomCount, share, standing, unitLabel, type Range, type Unit } from './model'

const RANGE_NAME: Record<Range, string> = { sprint: 'Sprint', week: 'Week', month: 'Month', quarter: 'Quarter', year: 'Year' }
const SORTS = [['load', 'Load, high to low'], ['name', 'Name'], ['overdue', 'Overdue first']] as const
const sorted = (members: MemberLoad[], sort: string) => [...members].sort((a, b) =>
  sort === 'name' ? a.user.name.localeCompare(b.user.name)
    : sort === 'overdue' ? b.overdue - a.overdue
      : share(b.load, b.capacity) - share(a.load, a.capacity))

const link = 'text-sm underline-offset-2 hover:underline focus-visible:underline'

function LoadBar({ m }: { m: MemberLoad }) {
  const scale = Math.max(m.load, m.capacity, 1)
  const open = Math.max(m.load - m.done, 0)
  const blocked = Math.min(m.blocked, open) // shortcut: blocked is a task count drawn as points, replace when the service returns blocked points
  const pct = (n: number) => `${(n / scale) * 100}%`
  return (
    <div aria-hidden className="relative flex h-2 min-w-24 flex-1 rounded-full bg-hover">
      <span className="h-full rounded-l-full bg-ok" style={{ width: pct(m.done) }} />
      <span className="h-full bg-accent" style={{ width: pct(open - blocked) }} />
      <span className="h-full rounded-r-full bg-danger" style={{ width: pct(blocked) }} />
      <span className="absolute -top-0.5 h-3 w-px bg-foreground" style={{ left: pct(m.capacity) }} />
    </div>
  )
}

function LoadChip({ m, unit }: { m: MemberLoad; unit: Unit }) {
  const state = standing(m.load, m.capacity)
  const text = state === 'over' ? t('Over by {n} {unit}', { n: m.load - m.capacity, unit: unitLabel(unit) })
    : state === 'near' ? t('Near capacity') : t('{n}% free', { n: 100 - share(m.load, m.capacity) })
  return <span className={`rounded-md px-2 text-sm ${state === 'over' ? 'bg-danger/10 text-danger' : state === 'near' ? 'bg-warn/10 text-warn' : 'bg-ok/10 text-ok'}`}>{text}</span>
}

export function WorkloadPage() {
  const { workspace } = useWorkspace()
  const manager = workspace.role === 'owner' || workspace.role === 'admin'
  const [params, setParams] = useSearchParams()
  const [capacityOpen, setCapacityOpen] = useState(false)
  const range = RANGES.find((r) => r === params.get('range')) ?? 'week'
  const project = params.get('project') ?? ''
  const sort = params.get('sort') ?? 'load'
  const view = params.get('view') === 'objectives' ? 'objectives' : 'team'
  const memberId = params.get('member') ?? ''
  const panelTab = (params.get('tab') as PanelTab) || 'workload'
  const set = (next: Record<string, string>) => setParams({ ...Object.fromEntries(params), ...next }, { replace: true })
  const query = { period: range, from: '', project_id: project }
  const found = useWorkload(workspace.id, query, manager)
  const settings = useWorkloadSettings(workspace.id, manager)
  const portfolio = usePlanning<Portfolio>(workspace.id, `portfolio?period=${currentPeriod(new Date())}`, manager)

  if (!manager) return <EmptyState locked title={t('You do not have access to Workload')} sentence={t('Owners and admins see workload. Your own load is in My tasks.')} />

  const data = found.data
  const members = data ? sorted(data.members, sort) : []
  const unit = data?.unit ?? 'points'
  const over = overCount(members)
  const open = (id: string, tab: PanelTab = 'workload') => set({ member: id, tab })
  const everyoneSet = settings.data && settings.data.set.length >= (data?.members.length ?? 0)

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <PageHeader page="workload" action={<Button variant="secondary" onClick={() => setCapacityOpen(true)}>{t('Set capacity')}</Button>} />
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold">
              {data ? `${tn(over, '{count} member over capacity', '{count} members over capacity')}, ${tn(roomCount(members), '{count} has room', '{count} have room')}` : t('Workload')}
            </h1>
            <div role="group" aria-label={t('Range')} className="ml-auto flex gap-1">
              {RANGES.map((r) => <Button key={r} size="sm" variant={r === range ? 'secondary' : 'ghost'} aria-pressed={r === range} onClick={() => set({ range: r })}>{t(RANGE_NAME[r])}</Button>)}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div role="tablist" aria-label={t('Workload views')} className="flex gap-4 border-b border-border">
              {([['team', 'Team load'], ['objectives', 'Objectives']] as const).map(([id, label]) => (
                <button key={id} role="tab" type="button" aria-selected={view === id} onClick={() => set({ view: id })} className={`min-h-control border-b-2 px-1 font-medium ${view === id ? 'border-foreground' : 'border-transparent text-muted-foreground'}`}>{t(label)}</button>
              ))}
            </div>
            <Choose className="ml-auto" label={t('Project')} value={project || 'all'} onChange={(next) => set({ project: next === 'all' ? '' : next })}
              options={[['all', t('All projects')], ...(portfolio.data?.projects.map((p) => [p.id, p.name] as [string, string]) ?? [])]} />
            <Choose label={t('Sort')} value={sort} onChange={(next) => set({ sort: next })} options={SORTS.map(([id, label]) => [id, t(label)] as [string, string])} />
          </div>
          {settings.data && !everyoneSet ? (
            <Banner tone="note" action={<Button variant="outline" onClick={() => setCapacityOpen(true)}>{t('Set capacity')}</Button>}>
              {t('Capacity is not set for everyone. Those members use the default of {n} {unit} a week.', { n: settings.data.default_week, unit: unitLabel(settings.data.unit) })}
            </Banner>
          ) : null}
          {found.isError ? <Banner tone="error" action={<Button variant="outline" onClick={() => void found.refetch()}>{t('Try again')}</Button>}>{plainFailure(found.error)}</Banner>
            : !data ? <Skeleton rows={9} />
              : !members.length ? <EmptyState title={t('No members to show')} sentence={t('Invite people to see how the work is shared.')} />
                : view === 'team' ? (
                  <ul aria-label={t('Team load')} className="flex flex-col divide-y divide-border">
                    {members.map((m) => (
                      <li key={m.user.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                        <button type="button" onClick={() => open(m.user.id)} className="min-h-control w-40 truncate text-left font-medium hover:underline">{m.user.name}</button>
                        <LoadBar m={m} />
                        <span className="w-32 text-sm tabular-nums text-muted-foreground">{t('{load} of {cap} {unit}', { load: m.load, cap: m.capacity, unit: unitLabel(unit) })}</span>
                        <LoadChip m={m} unit={unit} />
                        {m.overdue ? <button type="button" className={`${link} text-danger`} onClick={() => open(m.user.id)}>{t('Overdue {n}', { n: m.overdue })}</button> : null}
                        {m.blocked ? <button type="button" className={link} onClick={() => open(m.user.id)}>{t('Blocked {n}', { n: m.blocked })}</button> : null}
                        <button type="button" className={link} onClick={() => open(m.user.id, 'delivery')}>{t('Features done {n}', { n: m.features_done })}</button>
                        <button type="button" className={link} onClick={() => open(m.user.id, 'objectives')}>{t('{on} of {total} on track', { on: m.objectives.on_track, total: m.objectives.total })}</button>
                        <Sparkline history={m.trend.map((x) => x.load)} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul aria-label={t('Objectives by member')} className="flex flex-col divide-y divide-border">
                    {members.map((m) => (
                      <li key={m.user.id} className="flex flex-wrap items-center gap-4 py-3">
                        <span className="w-40 truncate font-medium">{m.user.name}</span>
                        <span className="flex gap-1" aria-hidden>
                          {Array.from({ length: m.objectives.total }, (_, i) => <span key={i} className={`size-2 rounded-full ${i < m.objectives.on_track ? 'bg-ok' : 'bg-danger'}`} />)}
                        </span>
                        <span className="text-sm">{t('{on} of {total} on track', { on: m.objectives.on_track, total: m.objectives.total })}</span>
                        <span className="text-sm text-muted-foreground">{m.objectives.avg_progress === null ? '\u2013' : `${m.objectives.avg_progress}%`}</span>
                        <Button variant="outline" size="sm" disabled title={t('Coming soon')} className="ml-auto">{t('Nudge')}</Button>
                      </li>
                    ))}
                  </ul>
                )}
        </div>
        {memberId ? <MemberPanel userId={memberId} tab={panelTab} onTab={(tab) => set({ tab })} query={query} members={members} unit={unit} onClose={() => set({ member: '' })} /> : null}
      </div>
      {capacityOpen && data ? <CapacityDialog members={data.members} unit={unit} settings={settings.data} onClose={() => setCapacityOpen(false)} /> : null}
    </div>
  )
}
