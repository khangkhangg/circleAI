import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useMembers } from '@/features/workspaces/api'
import { shortDate } from '@/lib/format'
import { Avatar } from '../components/labels'
import { focusRing } from '../shell/Sidebar'
import { MoreIcon } from '../shell/icons'
import { UnderlineTabs } from './UnderlineTabs'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t, tn } from '@/features/circleai/i18n'
import { Sparkline } from '../components/StatTile'
import { TruncatedNote } from './TruncatedNote'
import { Banner, EmptyState, Skeleton } from '../components/states'
import { plainFailure } from '../components/failure'
import { SearchPicker } from '@/components/common/SearchPicker'
import { Choose, PageHeader } from '../planning/common'
import { useProjects } from '@/features/tasks/api/projects'
import { CapacityDialog } from './CapacityDialog'
import { MemberPanel, type PanelTab } from './MemberPanel'
import { ObjectivesMatrix } from './ObjectivesMatrix'
import { RebalanceDialog } from './RebalanceDialog'
import { useWorkload, useWorkloadSettings, useWorkloadTeams, type MemberLoad } from './api'
import { FILTERS, RANGES, overCount, roomCount, share, standing, unitLabel, type Range, type Unit } from './model'

const RANGE_NAME: Record<Range, string> = { sprint: 'Sprint', week: 'Week', month: 'Month', quarter: 'Quarter', year: 'Year' }
const SORTS = [['load', 'Load, high to low'], ['name', 'Name'], ['overdue', 'Overdue first']] as const
const sorted = (members: MemberLoad[], sort: string) => [...members].sort((a, b) =>
  sort === 'name' ? a.user.name.localeCompare(b.user.name)
    : sort === 'overdue' ? b.overdue - a.overdue
      : share(b.load, b.capacity) - share(a.load, a.capacity))

const PHONE = '(max-width: 639px)'
const phoneNow = () => typeof window.matchMedia === 'function' && window.matchMedia(PHONE).matches
const phoneWatch = (listener: () => void) => {
  if (typeof window.matchMedia !== 'function') return () => {}
  const media = window.matchMedia(PHONE)
  media.addEventListener?.('change', listener)
  return () => media.removeEventListener?.('change', listener)
}

const link = `rounded-sm text-sm underline-offset-2 hover:underline ${focusRing}`

export function LoadBar({ m }: { m: MemberLoad }) {
  const scale = Math.max(m.load, m.capacity, 1)
  const open = Math.max(m.load - m.done, 0)
  const blocked = Math.min(m.blocked, open) // shortcut: blocked is a task count drawn as points, replace when the service returns blocked points
  const pct = (n: number) => `${(n / scale) * 100}%`
  return (
    <div aria-hidden className="relative flex h-2 w-full min-w-24 shrink-0 rounded-full bg-hover @max-2xl:col-span-2 @2xl:w-auto @2xl:flex-1">
      <span className="h-full rounded-l-full bg-ok" style={{ width: pct(m.done) }} />
      <span className="h-full bg-muted-foreground" style={{ width: pct(open - blocked) }} />
      <span className="h-full rounded-r-full bg-danger" style={{ width: pct(blocked) }} />
      {m.load > m.capacity ? <span data-over className="absolute inset-y-0 right-0 rounded-r-full bg-warn" style={{ left: pct(m.capacity) }} /> : null}
        <span className="absolute -top-0.5 h-3 w-px bg-foreground" style={{ left: pct(m.capacity) }} />
    </div>
  )
}

const MEMBER_COL = '@2xl:w-52 @2xl:shrink-0 @5xl:w-56'

function Legend() {
  return (
    <div aria-hidden className="hidden flex-wrap gap-4 border-t border-border px-3 py-2 text-xs text-muted-foreground md:flex">
      {([['To do', 'bg-muted-foreground'], ['Blocked', 'bg-danger'], ['Over capacity', 'bg-warn'], ['Done', 'bg-ok']] as const).map(([label, tone]) => (
        <span key={label} className="inline-flex items-center gap-1"><span className={`size-2 rounded-full ${tone}`} />{t(label)}</span>
      ))}
    </div>
  )
}

function RowMenu({ name, onPanel, onCapacity, onRebalance }: { name: string, onPanel: () => void, onCapacity: () => void, onRebalance: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="absolute right-2 top-2 @2xl:static" aria-label={`${t('More')}, ${name}`} data-row-menu />}>
        <MoreIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onPanel}>{t('Open panel')}</DropdownMenuItem>
        <DropdownMenuItem onClick={onCapacity}>{t('Set capacity')}</DropdownMenuItem>
        <DropdownMenuItem onClick={onRebalance}>{t('Rebalance this person')}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function LoadChip({ m, unit }: { m: MemberLoad; unit: Unit }) {
  const state = standing(m.load, m.capacity)
  const text = state === 'over' ? t('Over by {n} {unit}', { n: m.load - m.capacity, unit: unitLabel(unit) })
    : state === 'near' ? t('Near capacity') : t('{n}% free', { n: 100 - share(m.load, m.capacity) })
  return <span className={`whitespace-nowrap rounded-md px-2 text-sm ${state === 'over' ? 'bg-danger-tint text-danger' : state === 'near' ? 'bg-warn/10 text-warn' : 'text-muted-foreground'}`}>{text}</span>
}

/** How long the team load may hang before the page says so; a test shortens it. */
export const stall = { ms: 20_000 }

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
  const team = params.get('team') ?? ''
  const filter = FILTERS.includes(params.get('filter') ?? '') ? params.get('filter') ?? '' : ''
  const narrow = useSyncExternalStore(phoneWatch, phoneNow, () => false)
  const [rebalanceOpen, setRebalanceOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [only, setOnly] = useState('')
  const roles = useMembers(workspace.id).data
  const roleOf = (id: string) => {
    const r = Array.isArray(roles) ? roles.find((u) => u.id === id)?.role : ''
    return r ? t(r.charAt(0).toUpperCase() + r.slice(1)) : ''
  }
  const query = { period: range, from: '', project_id: project, team }
  const found = useWorkload(workspace.id, query, manager)
  const [attempt, setAttempt] = useState(0)
  const [stalled, setStalled] = useState(false)
  useEffect(() => {
    setStalled(false)
    if (!found.isPending) { setStalled(false); return }
    const timer = setTimeout(() => setStalled(true), stall.ms)
    return () => clearTimeout(timer)
  }, [found.isPending, attempt])
  const settings = useWorkloadSettings(workspace.id, manager)
  const teams = useWorkloadTeams(workspace.id, manager)
  // the whole project list, not the 50 the portfolio page reads
  const projects = useProjects(workspace.id, manager)

  if (!manager) return <EmptyState locked title={t('You do not have access to Workload')} sentence={t('Owners and admins see workload. Your own load is in My tasks.')} action={<Button render={<Link to="/tasks?view=mine" />} nativeButton={false}>{t('My tasks')}</Button>} />

  const data = found.data
  const members = data ? sorted(data.members, sort) : []
  const unit = data?.unit ?? 'points'
  const over = overCount(members)
  const open = (id: string, tab: PanelTab = 'workload', next = '') => set({ member: id, tab, filter: next })
  // closing the panel puts focus back on the row that opened it
  const closeMember = () => {
    const id = memberId
    set({ member: '' })
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-member="${id}"]`)?.focus())
  }
  const projectOptions: [string, string][] = [['all', t('All projects')], ...(projects.data?.map((p) => [p.id, p.name] as [string, string]) ?? [])]
  // an id the list does not know (still loading, archived) is never printed raw
  if (project && !projectOptions.some(([id]) => id === project)) projectOptions.push([project, t('This project')])
  const scopeLine = data ? `${t('{from} to {to}', { from: shortDate(data.from), to: shortDate(data.to) })}, ${projectOptions.find(([id]) => id === (project || 'all'))?.[1]}` : ''
  const everyoneSet = settings.data && settings.data.set.length >= (data?.members.length ?? 0)

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <PageHeader page="workload" />
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold">
              {data && !found.isError && !found.isPlaceholderData ? `${tn(over, '{count} member over capacity', '{count} members over capacity')}, ${tn(roomCount(members), '{count} has room', '{count} have room')}` : t('Workload')}
            </h1>
            {found.isPlaceholderData ? <span role="status" className="text-sm text-muted-foreground">{t('Loading this team')}</span> : null}
            <div className="ml-auto flex items-center gap-2">
              <Button variant="secondary" onClick={() => setCapacityOpen(true)}>{t('Set capacity')}</Button>
              <Button onClick={() => setRebalanceOpen(true)}>{t('Rebalance')}</Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 border-b border-border">
          <UnderlineTabs
            label={t('Workload views')}
            tabs={[['team', t('Team load')], ['objectives', t('Objectives')]]}
            value={view}
            onChange={(id) => set({ view: id })}
          />
          <UnderlineTabs
            kind="toggle"
            label={t('Range')}
            className="ml-auto"
            tabs={RANGES.map((r) => [r, t(RANGE_NAME[r])] as const)}
            value={range}
            onChange={(id) => set({ range: id })}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="mr-auto text-sm text-muted-foreground">{scopeLine}</span>
{narrow ? <Button variant="outline" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}>{t('Filters')}</Button> : null}
{filtersOpen || !narrow ? <>{teams.data?.teams?.length ? <Choose icon={<span className="text-muted-foreground">{t('Team')}:</span>} label={t('Team')} value={team || 'all'} onChange={(next) => set({ team: next === 'all' ? '' : next })} options={[['all', t('All teams')], ...(teams.data?.teams ?? []).map((x) => [x.id, x.name] as [string, string])]} /> : null}
          <SearchPicker label={t('Project')} placeholder={t('Search projects')} emptyText={t('No match')} options={projectOptions.map(([value, label]) => ({ value, label }))} selected={[project || 'all']} onSelect={(id) => set({ project: id === 'all' ? '' : id })} trigger={<Button type="button" variant="outline" aria-label={t('Project')} className="min-w-0 max-w-64"><span className="text-muted-foreground">{t('Project')}:</span><span className="truncate">{projectOptions.find(([id]) => id === (project || 'all'))?.[1]}</span></Button>} />
            <Choose icon={<span className="text-muted-foreground">{t('Sort')}:</span>} label={t('Sort')} value={sort} onChange={(next) => set({ sort: next })} options={SORTS.map(([id, label]) => [id, t(label)] as [string, string])} />
          </> : null}
</div>
          <TruncatedNote team={data} className="mx-6 mt-3" />
          {settings.data && !everyoneSet ? (
            <Banner tone="note">
              {t('Capacity is not set for everyone. Those members use the default of {n} {unit} a week.', { n: settings.data.default_week, unit: unitLabel(settings.data.unit) })}
            </Banner>
          ) : null}
          {found.isError || stalled ? <Banner tone="error" action={<Button variant="outline" onClick={() => { setAttempt((n) => n + 1); void found.refetch() }}>{t('Try again')}</Button>}>{found.isError ? plainFailure(found.error) : t('Workload is taking too long to load.')}</Banner>
            : !data ? <Skeleton rows={9} />
              : !members.length ? (filter || team || project) ? <EmptyState title={t('Nothing matches')} sentence={t('No one fits the filters you set.')} action={<Button variant="outline" onClick={() => set({ filter: '', team: '', project: '' })}>{t('Clear filters')}</Button>} /> : <EmptyState title={t('No members to show')} sentence={t('Invite people to see how the work is shared.')} action={<Button render={<Link to="/settings/members" />} nativeButton={false}>{t('Invite people')}</Button>} />
                : view === 'team' ? (
<div className="@container">
                <div aria-hidden className="hidden min-h-10 items-center gap-3 border-b border-border px-3 text-xs text-muted-foreground @2xl:flex">
                  <span className={MEMBER_COL}>{t('Member')}</span>
                  <span className="min-w-0 flex-1">{t('Load')}</span>
                  <span className="w-28" />
                  <span className="w-32" />
                  <span className="w-20 text-right">{t('Overdue')}</span>
                  <span className="w-20 text-right">{t('Blocked')}</span>
                  <span className="hidden @7xl:block @7xl:w-28">{t('Features done')}</span>
                  <span className="hidden truncate @5xl:block @5xl:w-36" title={project ? t('Objectives, all projects') : undefined}>{project ? t('Objectives, all projects') : t('Objectives')}</span>
                  <span className="hidden @7xl:block @7xl:w-15">{t('Trend')}</span>
                  <span className="w-9" />
                </div>
                <ul aria-label={t('Team load')} aria-busy={found.isPlaceholderData} className={`flex flex-col gap-2 @2xl:gap-0 @2xl:divide-y @2xl:divide-border ${found.isPlaceholderData ? 'opacity-60' : ''}`}>
                  {members.map((m) => (
                    <li key={m.user.id} className="relative flex flex-col gap-2 rounded-lg border border-border p-3 @max-2xl:grid @max-2xl:load-row-grid @max-2xl:items-center @max-2xl:gap-x-2 @max-2xl:gap-y-0.5 @max-2xl:py-1 @2xl:min-h-12 @2xl:flex-row @2xl:items-center @2xl:gap-3 @2xl:rounded-none @2xl:border-0 @2xl:px-3 @2xl:py-1">
                      <div className={`flex min-w-0 items-center gap-2 ${MEMBER_COL}`}>
                        <Avatar name={m.user.name} />
                        <span className="flex min-w-0 flex-col">
                          <button type="button" data-member={m.user.id} onClick={() => open(m.user.id)} title={m.user.name} className={`touch:min-h-control truncate text-left font-medium hover:underline ${focusRing}`}>{m.user.name}</button>
                          <span className="truncate text-xs text-muted-foreground touch:-mt-2 @max-2xl:hidden">{roleOf(m.user.id)}</span>
                        </span>
                      </div>
                      <LoadBar m={m} />
                      <div className="flex items-center justify-between gap-2 @max-2xl:col-start-2 @max-2xl:row-start-1 @max-2xl:mr-10 @2xl:contents">
                        <span title={scopeLine} className="whitespace-nowrap tabular-nums text-sm @max-2xl:hidden text-muted-foreground @2xl:w-28">{t('{load} of {cap} {unit}', { load: m.load, cap: m.capacity, unit: unitLabel(unit) })}</span>
                        <span className="@2xl:w-32"><LoadChip m={m} unit={unit} /></span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 @max-2xl:hidden @2xl:contents">
                        <button type="button" aria-label={t('Overdue {n} for {name}', { n: m.overdue, name: m.user.name })} title={t('Open tasks due before today, in the projects this page reads')} className={`${link} min-h-control @2xl:w-20 @2xl:text-right ${m.overdue ? 'text-danger' : 'text-muted-foreground'}`} onClick={() => open(m.user.id, 'workload', 'overdue')}><span className="@2xl:hidden">{t('Overdue')} </span>{m.overdue || '–'}</button>
                        <button type="button" aria-label={t('Blocked {n} for {name}', { n: m.blocked, name: m.user.name })} className={`${link} min-h-control @2xl:w-20 @2xl:text-right text-muted-foreground`} onClick={() => open(m.user.id, 'workload', 'blocked')}><span className="@2xl:hidden">{t('Blocked')} </span>{m.blocked || '–'}</button>
                        <button type="button" className={`${link} min-h-control @2xl:hidden @7xl:block @7xl:w-28`} aria-label={t('Features done {n}', { n: m.features_done })} onClick={() => open(m.user.id, 'delivery', 'features')}>{m.features_done}</button>
                      </div>
                      <button type="button" className={`${link} min-h-control text-left @max-2xl:hidden @2xl:hidden @5xl:block @5xl:w-36`} onClick={() => open(m.user.id, 'objectives')}>{t('{on} of {total} on track', { on: m.objectives.on_track, total: m.objectives.total })}</button>
                      <span className="@max-2xl:hidden @2xl:hidden @7xl:block"><Sparkline history={m.trend.map((x) => x.load)} /></span>
                      <RowMenu name={m.user.name} onPanel={() => open(m.user.id)} onCapacity={() => setCapacityOpen(true)} onRebalance={() => { setOnly(m.user.id); setRebalanceOpen(true) }} />
                    </li>
                  ))}
                </ul>
                <Legend />
              </div>
                ) : (
                  <ObjectivesMatrix workspaceId={workspace.id} query={query} members={members} />
                )}
        </div>
        {memberId ? <MemberPanel userId={memberId} tab={panelTab} onTab={(tab) => set({ tab, filter: '' })} filter={filter} onFilter={(next) => set({ filter: next })} phone={narrow} query={query} members={members} unit={unit} onClose={closeMember} /> : null}
      </div>
      {rebalanceOpen ? <RebalanceDialog query={{ period: range, from: '', team }} members={members} only={only} onEdit={(id) => { setRebalanceOpen(false); setOnly(''); open(id) }} onClose={() => { setRebalanceOpen(false); setOnly('') }} /> : null}
      {capacityOpen && data ? <CapacityDialog members={data.members} unit={unit} settings={settings.data} onClose={() => setCapacityOpen(false)} /> : null}
    </div>
  )
}
