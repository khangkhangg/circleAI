import { projectFlags } from './projectFlags'
import { cn } from '@/lib/utils'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { ai } from '../work/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useCurrentUser } from '@/features/auth/api'
import { ObjectiveChips, ObjectivePicker } from './ObjectiveChips'
import { NO_OBJECTIVE } from './filters'
import { LeadStack } from './LeadStack'
import { rememberProject } from '../palette/lastProject'
import { usePanelMode } from './panelMode'
import { ProjectModal } from './ProjectModal'
import { BADGE, ProjectPanel, ProjectPanelMissing, ProjectPanelPending } from './ProjectPanel'
import { GroupHeader } from '../components/lists'
import { ProjectRow } from '../components/okr'
import { useOptimisticRemove } from '../home/optimisticRemove'
import { EmptyState, ListSkeleton, LoadFailure, PageLoading } from '../components/states'
import { ChevronDownIcon, PlusIcon, SpinnerIcon } from '../shell/icons'
import { useRailWhile } from '../shell/panelRail'
import { PANEL } from '../work/work'
import { usePlanning, useSave, type InsightList, type Portfolio, type ProjectFacts, type Team } from './api'
import { Choose, PageHeader } from './common'
import { Timeline } from './PortfolioTimeline'
import { fitZoom, periodStart, type Zoom } from './timeline'
import { ViewSwitch } from '../components/labels'
import { amount, count, currentPeriod, periodName, periods } from './words'
import { byObjective, projectLine, sortProjects, type SortKey } from './rows'
import { locale, t, tn } from '@/features/circleai/i18n'

import { SlowHint } from './SlowHint'
import { focusRing } from '../shell/Sidebar'

const HIDE = 'circleai.hide-amounts'
// the year shows only when it is not this year, as on Portfolio-default-1440
const due = (value: string) => new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: new Date(value).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })
const LAYOUT = 'circleai.portfolio-layout'
const PAGE_ROWS = 50 // the service pages the list by 50

const splitIds = (value: string | null) => (value ? value.split(',') : [])

function useMedia(query: string) {
  const ok = typeof window.matchMedia === 'function'
  const [match, setMatch] = useState(() => ok && window.matchMedia(query).matches)
  useEffect(() => {
    if (!ok) return
    const media = window.matchMedia(query)
    const on = () => setMatch(media.matches)
    on()
    media.addEventListener('change', on)
    return () => media.removeEventListener('change', on)
  }, [ok, query])
  return match
}


/** Portfolio-default-1440: every project in 1 row, in rank order. */
export function ProjectsPage() {
  const queryClient = useQueryClient()
  const { workspace } = useWorkspace()
  const [params, setParams] = useSearchParams()
  const period = params.get('period') ?? currentPeriod(new Date())
  const [archived, setArchived] = useState(false)
  const [team, setTeam] = useState('all')
  const [filtersOpen, setFiltersOpen] = useState(false)
  // the server filters by team across every project, so counts, ranks and Show more follow it
  const people = splitIds(params.get('lead'))
  const objectives = splitIds(params.get('objective'))
  const setParam = (key: string, value: string | null, replace = true) => setParams((old) => {
    const next = new URLSearchParams(old)
    if (value) next.set(key, value); else next.delete(key)
    return next
  }, { replace })
  const setIds = (key: string, ids: string[]) => setParam(key, ids.join(','))
  const toggleLead = (id: string) => setIds('lead', people.includes(id) ? people.filter((item) => item !== id) : [...people, id])
  const extraQuery = `${team === 'all' ? '' : `&team=${encodeURIComponent(team)}`}${people.length ? `&lead=${encodeURIComponent(people.join(','))}` : ''}${objectives.length ? `&objective=${encodeURIComponent(objectives.join(','))}` : ''}`
  const portfolioPath = `portfolio?period=${period}${archived ? '&archived=1' : ''}${extraQuery}`
  const found = usePlanning<Portfolio>(workspace.id, portfolioPath, true, true)
  const listKey = `${period}${archived ? '&archived=1' : ''}${extraQuery}`
  const phone = useMedia('(max-width: 639px)')
  const narrow = useMedia('(max-width: 1023px)')
  const short = useMedia('(max-width: 1099px)')
  const scrollerRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  const loaded = found.data !== undefined
  const listed = Boolean(found.data?.projects.length)
  // the table header sticks right under this block, so its height is a CSS variable on the scroller
  useEffect(() => {
    const head = headRef.current
    const box = scrollerRef.current
    if (!head || !box || typeof ResizeObserver === 'undefined') return
    // the column header comes and goes with the width, so it is watched too
    const sticky = box.querySelector('.proj-sticky')
    const watch = new ResizeObserver(() => {
      box.style.setProperty('--proj-head-h', `${head.offsetHeight}px`)
      // rows scroll or take focus below the header block and the column header, so both count
      box.style.setProperty('--proj-top-h', `${head.offsetHeight + (sticky?.clientHeight ?? 0)}px`)
    })
    watch.observe(head)
    if (sticky) watch.observe(sticky)
    return () => watch.disconnect()
  }, [loaded, phone, listed])
  const onScroll = () => {
    const head = headRef.current
    const box = scrollerRef.current
    if (head && box) setStuck(head.getBoundingClientRect().top <= box.getBoundingClientRect().top + 1)
  }
  // rows past the first 50, read page by page and dropped when the period or the archive switch changes
  const [more, setMore] = useState<{ key: string; rows: ProjectFacts[]; next: string | null }>({ key: '', rows: [], next: null })
  const shownIds = new Set(found.data?.projects.map((item) => item.id))
  const extra = more.key === listKey ? more.rows.filter((item) => !shownIds.has(item.id)) : []
  const next = extra.length ? more.next : found.data?.next_cursor
  const [loadingMore, setLoadingMore] = useState(false)
  const loadingRef = useRef(false)
  const firstNew = useRef<string | null>(null)
  const [said, setSaid] = useState('')
  const showMore = () => {
    if (loadingRef.current || !next) return
    loadingRef.current = true
    setLoadingMore(true)
    void ai<Portfolio>(`${workspace.id}/portfolio?period=${listKey}&cursor=${next}`)
      .then(
        (page) => {
          firstNew.current = page.projects[0]?.id ?? null
          setMore({ key: listKey, rows: [...extra, ...page.projects], next: page.next_cursor ?? null })
          setSaid(t('Showing {n1} of {n2} projects', { n1: (found.data?.projects.length ?? 0) + extra.length + page.projects.length, n2: found.data?.total_projects ?? 0 }))
        },
        () => toast.error(t('Could not load more projects'), { action: { label: t('Try again'), onClick: showMore } }),
      )
      .finally(() => {
        loadingRef.current = false
        setLoadingMore(false)
      })
  }
  // after a page loads the first new row comes into view and takes focus, so a keyboard reader continues there
  useEffect(() => {
    const id = firstNew.current
    if (!id) return
    firstNew.current = null
    const row = document.querySelector<HTMLElement>(`[data-project-row="${id}"]`)
    row?.scrollIntoView?.({ block: 'nearest' })
    row?.querySelector('button')?.focus()
  }, [more.rows])
  const insights = usePlanning<InsightList>(workspace.id, `insights?period=${currentPeriod(new Date())}`).data
  const save = useSave(workspace.id)
  const archiveRemoval = useOptimisticRemove<ProjectFacts>()
  // a row hidden in one view must still show in the other, where the server lists it
  const viewKey = (row: ProjectFacts) => `${row.archived ? 'archived' : 'listed'}:${row.id}`
  const archiveProject = (row: ProjectFacts, archived: boolean) => void archiveRemoval.remove({
    id: viewKey(row),
    item: row,
    message: archived ? t('Archived {name}', { name: row.name }) : t('Restored'),
    send: () => save.mutateAsync({ path: `projects/${row.id}/archive`, method: 'PATCH', body: { archived } }),
    restore: () => save.mutateAsync({ path: `projects/${row.id}/archive`, method: 'PATCH', body: { archived: !archived } }),
  })
  const [view, setView] = useState('all')
  const teams = usePlanning<{ teams: Team[] }>(workspace.id, 'teams').data?.teams ?? []
  const me = useCurrentUser().data?.id
  const [grouped, setGrouped] = useState(false)
  const [sort, setSort] = useState<SortKey>('rank')
  const [picked, setPicked] = useState(params.get('project') ?? undefined)
  // a link to a project past the loaded rows asks the server for that one project
  const single = usePlanning<Portfolio>(workspace.id, `portfolio?period=${period}&project=${picked}${archived ? '&archived=1' : ''}`, Boolean(picked))
  const [hidden, setHidden] = useState(() => localStorage.getItem(HIDE) === '1')
  const [layout, setLayout] = useState(() => localStorage.getItem(LAYOUT) ?? 'list')
  const [zoomed, setZoom] = useState<Zoom>()
  const overlay = usePanelMode() === 'overlay'
  useRailWhile(Boolean(picked) && !overlay && layout !== 'timeline')
  const order = useRef<string[]>([])
  useEffect(() => { if (picked) rememberProject(picked) }, [picked])
  // the open panel is in the address, so a link to it works
  useEffect(() => {
    if ((params.get('project') ?? undefined) === picked) return
    setParams((old) => { const next = new URLSearchParams(old); if (picked) next.set('project', picked); else next.delete('project'); return next }, { replace: true })
  }, [picked, params, setParams])
  useEffect(() => {
    if (!picked) return
    const close = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return
      if (event.key === 'Escape') {
        setPicked(undefined)
        document.querySelector(`[data-project-row="${picked}"]`)?.querySelector('button')?.focus()
      }
      const step = event.key === 'j' ? 1 : event.key === 'k' ? -1 : 0
      const at = order.current.indexOf(picked)
      if (step && order.current[at + step]) setPicked(order.current[at + step])
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [picked])
  const panelFrame = (body: ReactNode) => (
    <>
      {overlay ? <button type="button" tabIndex={-1} aria-label={t('Close panel')} className="fixed inset-0 z-20 bg-foreground/10" onClick={() => setPicked(undefined)} /> : null}
      <div className={`flex min-h-0 min-w-0 flex-col bg-surface animate-panel-enter ${overlay ? 'fixed inset-y-0 right-0 z-30 w-panel max-w-full shadow-lg' : PANEL}`}>{body}</div>
    </>
  )
  if (found.isError) {
    // UE03: the page keeps its header when the list fails
    return (
      <div className="flex min-h-0 min-w-0 flex-1">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <PageHeader page="projects" />
          <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
        </div>
        {picked && layout !== 'timeline' ? panelFrame(<ProjectPanelPending onClose={() => setPicked(undefined)} error={found.error as Error} onRetry={() => void found.refetch()} />) : null}
      </div>
    )
  }
  // Archive and Undo change the list at once; the server's list catches up after
  const data = found.data && { ...found.data, projects: [...[...found.data.projects, ...extra].filter((row) => !archiveRemoval.hidden.has(viewKey(row))), ...[...archiveRemoval.ghosts.values()].filter((row) => Boolean(row.archived) === archived)] }
  if (!data) {
    const early = single.data?.projects.find((row) => row.id === picked)
    return (
      <div className="flex min-h-0 min-w-0 flex-1">
        <PageLoading title={t('Projects')} />
        <SlowHint />
        {picked && layout !== 'timeline' ? panelFrame(early && single.data ? <ProjectPanel key={early.id} onArchive={archiveProject} row={early} data={single.data} period={period} hidden={hidden} admin={single.data.can_rank} ids={[]} onPick={setPicked} onClose={() => setPicked(undefined)} /> : <ProjectPanelPending onClose={() => setPicked(undefined)} />) : null}
      </div>
    )
  }

  const rows = sortProjects(data.projects.filter((row) => (view === 'all' || (view === 'risk' ? row.state === 'at_risk' : !row.serves.length))), sort)
  order.current = rows.map((item) => item.id)
  const open = rows.filter((row) => !row.finished)
  const done = rows.filter((row) => row.finished)
  const money = !hidden && data.projects.some((row) => row.value !== null)
  const selected = single.data?.projects.find((row) => row.id === picked) ?? data.projects.find((row) => row.id === picked)
  const compact = Boolean(selected) && !overlay
  const zoom = zoomed ?? fitZoom(rows.flatMap((row) => (row.due ? [row.due] : [])), periodStart(data.period))
  // the rows between the old and the new rank shift by one; page 2 rows keep their global ranks
  const reRank = (rows: ProjectFacts[], id: string, from: number, to: number) =>
    rows
      .map((item) =>
        item.id === id ? { ...item, rank: to } : item.rank >= Math.min(from, to) && item.rank <= Math.max(from, to) ? { ...item, rank: item.rank + (to < from ? 1 : -1) } : item,
      )
      .sort((a, b) => a.rank - b.rank)
  // the page shows the new order and the toast at once; the server list catches up in the background
  const move = (row: ProjectFacts, direction: 'up' | 'down' | 'top') => {
    const to = direction === 'top' ? 1 : Math.max(1, row.rank + (direction === 'up' ? -1 : 1))
    const fromMore = extra.find((item) => item.id === row.id)
    queryClient.setQueryData<Portfolio>(['circleai', 'planning', workspace.id, portfolioPath], (old) => old && { ...old, projects: reRank(fromMore ? [...old.projects, fromMore] : old.projects, row.id, row.rank, to) })
    setMore((old) => ({ ...old, rows: reRank(old.rows, row.id, row.rank, to).filter((item) => item.id !== row.id) }))
    save.mutate({ path: `projects/${row.id}/rank-move`, body: { direction } }, {
      onSuccess: () => {
        setMore({ key: '', rows: [], next: null })
        toast.success(t(direction === 'top' ? 'Moved to top' : direction === 'up' ? 'Moved up' : 'Moved down'), {
          action: direction === 'top' ? undefined : { label: t('Undo'), onClick: () => save.mutate({ path: `projects/${row.id}/rank-move`, body: { direction: direction === 'up' ? 'down' : 'up' } }) },
        })
      },
    })
  }
  const line = (row: ProjectFacts) => (
    <ProjectRow key={row.id} flags={projectFlags(row, ['late', 'links', 'feeds', 'proposals'])} selected={picked === row.id} onOpen={() => setPicked(row.id)} compact={compact} money={money}
      rankMenu={data.can_rank && sort === 'rank' && !grouped && view === 'all' && !objectives.length && !people.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" className="h-8 w-8 min-w-0 touch:min-h-control touch:min-w-control [html[lang=vi]_&]:w-16" aria-label={t('Rank {rank}', { rank: row.rank })} onClick={(event) => event.stopPropagation()} />}>{row.rank}</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem disabled={row.rank === 1} onClick={(event) => { event.stopPropagation(); move(row, 'top') }}>{t('Move to top')}</DropdownMenuItem>
                <DropdownMenuItem disabled={row.rank === 1} onClick={(event) => { event.stopPropagation(); move(row, 'up') }}>{t('Move up')}</DropdownMenuItem>
            <DropdownMenuItem disabled={row.rank === data.projects.length} onClick={(event) => { event.stopPropagation(); move(row, 'down') }}>{t('Move down')}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : undefined}
      project={{ id: row.id, rank: row.rank, name: row.name, serves: row.serves[0]?.name ?? (row.hidden_objective ? 'Not shown to you' : t('No objective')), more: Math.max(row.serves.length - 1, 0), done: row.done, total: row.total,
        badge: row.completed ? 'completed' : BADGE[row.state], due: row.due ? due(row.due) : t('No due date'), lead: row.lead?.name ?? '',
        value: money ? (row.value === null ? t('Not set') : amount(row.value, 'money')) : '', roi: money && row.roi !== null ? `${row.roi}%` : '', reason: row.reason ?? undefined }} />
  )
  const header = (key: SortKey, label: string, width: string) => <button type="button" aria-pressed={sort === key} className={`text-left touch:min-h-11 ${focusRing} ${width}`} onClick={() => setSort(sort === key ? 'rank' : key)}>{t(label)}{sort === key && key !== 'rank' ? <ChevronDownIcon className="inline size-3" /> : null}</button>

  const controls = (
    <>
            <Choose label={t('View')} value={view} onChange={setView} options={[['all', t('All projects {length}', { length: data.counts?.total ?? data.projects.length })], ['risk', t('At risk {length}', { length: data.projects.filter((row) => row.state === 'at_risk').length })], ['none', t('No objective {length}', { length: data.projects.filter((row) => !row.serves.length).length })]]} />
      <ObjectivePicker objectives={data.objectives} rows={data.projects} none={data.no_objective} picked={objectives} onChange={(ids) => setIds('objective', ids)} />
            {teams.length ? <Choose label={t('Team')} value={team} onChange={setTeam} options={[['all', t('All teams')], ...teams.map((x) => [x.id, x.name] as [string, string])]} /> : null}
            <Choose label={t('Period')} value={period} onChange={(next) => setParam('period', next, false)} options={periods(new Date()).map((item) => [item, periodName(item)])} />
        <Button variant="ghost" onClick={() => setArchived(!archived)}>{archived ? t('Back to projects') : t('Archived')}</Button>
            {data.objectives.length ? <label className="flex min-h-control items-center gap-2 whitespace-nowrap text-sm"><Switch checked={grouped} onCheckedChange={setGrouped} />{t(short ? 'Objective' : 'By objective')}</label> : null}
    </>
  )
  const filtered = people.length > 0 || objectives.length > 0 || team !== 'all' || period !== currentPeriod(new Date())
  const clearFilters = () => {
    setTeam('all')
    setParams((old) => {
      const next = new URLSearchParams(old)
      for (const key of ['lead', 'objective', 'period']) next.delete(key)
      return next
    }, { replace: true })
  }
  // No objective counts the projects that serve none, so the line, the headline and the menu say one number
  const noneOnly = objectives.length === 1 && objectives[0] === NO_OBJECTIVE
  const counts = { n1: data.projects.length, n2: (noneOnly ? data.counts?.total : data.total_projects) ?? data.projects.length }
  const lead = (leads: { id: string; name: string }[]) => leads.find((item) => item.id === people[0])?.name ?? ''
  const countLine = !people.length ? t('Showing {n1} of {n2} projects', counts)
    : people.length === 1 ? t('Showing {n1} of {n2} projects for {name}', { ...counts, name: lead(data.leads ?? []) })
    : t('Showing {n1} of {n2} projects for {n3} leads', { ...counts, n3: people.length })
  const activeFilters = objectives.length + (team !== 'all' ? 1 : 0) + (archived ? 1 : 0) + (grouped ? 1 : 0) + (view !== 'all' ? 1 : 0)
  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div ref={scrollerRef} onScroll={onScroll} className="proj-scroll flex min-h-0 flex-1 flex-col gap-4 max-sm:gap-1 overflow-y-auto px-6 pb-4 max-sm:pb-1">
<div className="-mx-6"><PageHeader page="projects" insights={insights?.problems.length} action={<Button render={<Link to="/projects/new" />} nativeButton={false}><PlusIcon />{t('New project')}</Button>} /></div>
          <section aria-label={t('Where the workspace stands')} className="pt-4">
            <h1 className="text-xl font-semibold">{projectLine(data)}</h1>
            <div className="flex items-center justify-between gap-4"><p className="text-sm text-muted-foreground">{periodName(period)}{data.starts_in ? '' : t(', {n1} left', { n1: count(data.days_left, 'day') })}.{data.results ? t(' {on_track} of {n2} on track.', { on_track: data.on_track, n2: count(data.results, 'key result') }) : ''}</p></div>
        </section>
        <div ref={headRef} className={cn('sticky top-0 z-20 -mx-6 flex flex-col gap-1 bg-background px-6 py-1', stuck && 'stuck-shadow')}>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <p className="flex min-w-0 items-center gap-2 whitespace-nowrap text-sm text-muted-foreground">
              {found.isPlaceholderData ? t('Updating…') : countLine}
              {next ? (
                <Button variant="ghost" disabled={loadingMore} aria-busy={loadingMore} onClick={showMore}>
                  {loadingMore ? <SpinnerIcon className="size-4 animate-spin motion-reduce:animate-none" /> : null}
                  {loadingMore ? t('Loading {n} more...', { n: PAGE_ROWS }) : t('Show more')}
                </Button>
              ) : null}
            </p>
            <div className="shrink-0"><LeadStack leads={data.leads ?? []} selected={people} viewerId={me ?? ''} onToggle={toggleLead} onClear={() => setIds('lead', [])} max={narrow ? 3 : 5} /></div>
          </div>
          {phone ? (
            <div className="flex items-center gap-2">
              <Button variant="outline" aria-haspopup="dialog" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(true)}>
                {t('Filters')}
                {activeFilters ? <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{activeFilters}</span> : null}
              </Button>
              <div className="ml-auto">
              <ViewSwitch label="Layout" views={[{ id: 'list', label: t('List') }, { id: 'timeline', label: t('Timeline') }]} value={layout} onChange={(next) => { setLayout(next); localStorage.setItem(LAYOUT, next) }} />
              </div>
            </div>
          ) : (
            <div className="flex flex-nowrap items-center gap-2 overflow-x-auto [scrollbar-width:none]">
              <div className="flex shrink-0 items-center gap-2">{controls}</div>
              <div className="ml-auto flex shrink-0 items-center gap-2">
              {layout === 'timeline' ? (
                <>
                  <ViewSwitch label="Zoom" views={[{ id: 'month', label: t('Month') }, { id: 'quarter', label: t('Quarter') }, { id: 'year', label: t('Year') }]} value={zoom} onChange={(next) => setZoom(next as Zoom)} />
                  <Button variant="ghost" onClick={() => setParam('period', currentPeriod(new Date()), false)}>{t('Today')}</Button>
                </>
              ) : null}
              <ViewSwitch label="Layout" views={[{ id: 'list', label: t('List') }, { id: 'timeline', label: t('Timeline') }]} value={layout} onChange={(next) => { setLayout(next); localStorage.setItem(LAYOUT, next) }} />
              </div>
            </div>
          )}
          <ObjectiveChips objectives={data.objectives} rows={data.projects} none={data.no_objective} picked={objectives} onChange={(ids) => setIds('objective', ids)} />
        </div>
        {phone ? (
          <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}>
            <DialogContent className="phone-sheet">
              <DialogHeader><DialogTitle>{t('Filters')}</DialogTitle></DialogHeader>
              <div className="flex flex-col gap-3 [&_button]:min-h-11">{controls}</div>
              <DialogFooter>
                <Button className="w-full" onClick={() => setFiltersOpen(false)}>{t('Show {n} projects', { n: data.counts?.total ?? data.total_projects ?? data.projects.length })}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        ) : null}

            {!data.projects.length ? (
            archived ? <EmptyState title={t('No archived projects')} sentence={t('A project you archive waits here until you restore it.')} /> : filtered ? (
            <EmptyState
              title={t('No projects match these filters')}
              sentence={t('Clear a filter to see more projects.')}
              action={<Button variant="outline" onClick={clearFilters}>{t('Clear filters')}</Button>}
            />
          ) : <EmptyState title={t('No projects yet')} sentence={t('A project holds the notes, tasks and dates of one piece of work.')} action={<Button render={<Link to="/projects/new" />} nativeButton={false}>{t('New project')}</Button>} />
          ) : layout === 'timeline' ? <Timeline data={data} rows={rows} compact={Boolean(selected) && !overlay && layout !== 'timeline'} sections={grouped ? byObjective(data, rows) : undefined} zoom={zoom} onOpen={setPicked} /> : (
            <div className={cn('@container flex flex-col', found.isPlaceholderData && 'opacity-85')} aria-busy={found.isPlaceholderData || loadingMore}>
              <div className={cn('proj-sticky proj-cols @max-2xl:hidden! bg-sunken px-2 py-1 text-xs font-medium text-muted-foreground', money && !compact && 'proj-cols-money', compact && 'proj-cols-compact')}>
                {header('rank', 'Rank', 'w-8 touch:w-11 [html[lang=vi]_&]:w-16')}<span className="w-44 @max-5xl:flex-1">{t('Project')}</span><span className="min-w-0 flex-1 @max-5xl:hidden">{compact ? null : t('Serves')}</span>{header('progress', t('Progress'), 'w-24')}{header('state', 'State', 'w-24')}{header('due', t('Due'), 'w-24')}{compact ? null : <span className="w-16 truncate whitespace-nowrap @max-3xl:hidden">{t('Lead')}</span>}
                {money && !compact ? <><span className="w-20 text-right @max-5xl:hidden">{t('Value')}</span>{header('roi', 'ROI', 'w-10 @max-5xl:hidden')}</> : null}
              </div>
              {grouped ? (
                <>
                  {data.objectives.filter((objective) => open.some((row) => objective.project_ids.includes(row.id))).map((objective) => (
                    <section key={objective.id} aria-label={objective.name}>
                      <GroupHeader name={objective.name} open meta={<span className="text-sm text-muted-foreground">{count(open.filter((row) => objective.project_ids.includes(row.id)).length, 'project')}, {objective.on_track} {t('of')} {count(objective.results, 'key result')} {t('on track')}</span>} />
                      {open.filter((row) => objective.project_ids.includes(row.id)).map(line)}
                    </section>
                  ))}
                  {data.objectives.some((objective) => !open.some((row) => objective.project_ids.includes(row.id))) ? (
            <details className="text-sm text-muted-foreground">
              <summary className="min-h-control cursor-pointer py-2">{tn(data.objectives.filter((objective) => !open.some((row) => objective.project_ids.includes(row.id))).length, '{count} objective with no projects', '{count} objectives with no projects')}</summary>
              <ul className="pl-4">{data.objectives.filter((objective) => !open.some((row) => objective.project_ids.includes(row.id))).map((objective) => <li key={objective.id} className="min-h-8">{objective.name}</li>)}</ul>
            </details>
          ) : null}
          {([[t('No objective'), false], ['Not shown to you', true]] as const).map(([name, secret]) => {
                    const loose = open.filter((row) => !row.serves.length && row.hidden_objective === secret)
                    return loose.length ? <section key={name} aria-label={name}><GroupHeader name={name} open meta={<span className="text-sm text-muted-foreground">{count(loose.length, 'project')}</span>} />{loose.map(line)}</section> : null
                  })}
                </>
              ) : open.map(line)}
              {done.length ? <section aria-label={t('Done')}><GroupHeader name={t('Done {length}', { length: done.length })} open />{done.map(line)}</section> : null}
            </div>
          )}
          {loadingMore ? <ListSkeleton rows={3} /> : null}
            <span className="sr-only" role="status" aria-live="polite">{said}</span>
            {data.sum && layout !== 'timeline' ? (
            <div className="flex flex-wrap items-center gap-4 py-2 text-sm">
              {hidden ? null : <span>{count(data.sum.projects, 'project')} {t('with value and cost: value')} {amount(data.sum.value, 'money')}{t(', cost')} {amount(data.sum.cost, 'money')}{data.sum.roi === null ? '' : t(', expected ROI {roi}%', { roi: data.sum.roi })}.</span>}
              <label className="ml-auto flex min-h-control items-center gap-2"><Switch checked={hidden} onCheckedChange={(on) => { setHidden(on); localStorage.setItem(HIDE, on ? '1' : '0') }} />{t('Hide amounts')}</label>
              <span className="text-muted-foreground">{t('Expected ROI is value minus cost, over cost. Both numbers were typed, so this is a plan.')}</span>
            </div>
          ) : null}
        </div>
      </div>
      {selected && layout === 'timeline' ? <ProjectModal row={selected} onClose={() => setPicked(undefined)} /> : null}
      {picked && layout !== 'timeline'
          ? panelFrame(
              selected ? (
                <ProjectPanel key={selected.id} onArchive={archiveProject} row={selected} data={data} period={period} hidden={hidden} admin={data.can_rank} ids={rows.map((item) => item.id)} onPick={setPicked} onClose={() => setPicked(undefined)} />
              ) : (
                single.isLoading ? <ProjectPanelPending onClose={() => setPicked(undefined)} /> : <ProjectPanelMissing onClose={() => setPicked(undefined)} />
              ),
            )
          : null}
    </div>
  )
}
