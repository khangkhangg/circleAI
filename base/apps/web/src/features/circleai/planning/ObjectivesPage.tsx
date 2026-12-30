import { MoreIcon, PlusIcon, TargetIcon, TrashIcon } from '../shell/icons'
import { useEffect, useRef, useState } from 'react'

import { keyResultStatus, todayIso, uniqueResults } from './keyResultStatus'

import { Link, useSearchParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { cn } from 'cn'
import { Input } from '@/components/ui/input'

import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useCurrentUser } from '@/features/auth/api'
import { Avatar, StatusBadge } from '../components/labels'
import { followNote } from './confidence'
import { GroupHeader } from '../components/lists'
import { KR_COLS, KeyResultRow } from '../components/okr'
import { ListSkeleton, LoadFailure } from '../components/states'
import { useOptimisticRemove } from '../home/optimisticRemove'
import { PanelSkeleton, ResultPanel } from './KeyResultPanel'
import { PanelPending } from './PanelPending'
import { ObjectivePanel } from './ObjectivePanel'
import { useDeferredDelete } from './useDeferredDelete'
import { useRailWhile } from '../shell/panelRail'
import { useCommand } from '@/shortcuts/useCommand'
import { PANEL } from '../work/work'
import { usePlanning, useSave, type CheckIn, type InsightList, type KeyResult, type Objective, type Objectives, type Portfolio } from './api'
import { distinctKeyResults } from './myKeyResults'
import { Choose } from './common'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { LeadStack } from './LeadStack'
import { narrowObjectives, leadsOf, shownRange } from './narrowObjectives'
import { CountLine, ObjectivePick, PickedChips } from './ObjectivesFilters'
import { useMedia } from './useMedia'
import { ObjectiveForm, type NewObjective } from './ObjectiveForm'
import { NoAccess, NoObjectives, NoResult } from './ObjectivesStates'
import { PlanningHeader, StickyBlock } from './PlanningHeader'
import { LevelChip } from './LevelChip'

import { PeriodRing } from './PeriodRing'
import { popupOpen } from './popups'
import { BADGE, TAG } from './resultConstants'
import { amount, count, currentPeriod, day, headline, nextPeriod, periodName, periods } from './words'
import { t, lazy } from '@/features/circleai/i18n'
import { writeClipboard } from '@/lib/clipboard'
import { parseNumber, plain, typed } from './parseNumber'
import { useRevealNew } from './useRevealNew'

const PRESETS: [string, string][] = lazy(() => ([['deliver', t('Deliver on time')], ['income', t('Grow income')], ['hire', t('Hire')], ['ship', t('Ship a release')], ['keep', t('Keep clients')]]))

const unsourced = (result: KeyResult) => (result.how === 'project' || result.how === 'milestone' || result.how === 'on_time' || result.how === 'bugs') && !result.project_id
const setBy = (result: KeyResult) => {
  const last = result.last_check_in ?? result.history[0]?.at
  return [result.source ?? (last ? t('Last check-in {n1}', { n1: day(last) }) : t('No check-in yet')), result.admins_only ? t('Owners and admins') : null].filter(Boolean).join(' · ')
}

function More({ name, items, ready = true }: { name: string; ready?: boolean; items: [string, () => void, boolean?, string?, boolean?][] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" disabled={!ready} className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 aria-expanded:opacity-100 touch:opacity-100" aria-label={t('More for {name}', { name })} />}><MoreIcon /></DropdownMenuTrigger>
      <DropdownMenuContent>{items.map(([label, run, danger, hint, off]) => <DropdownMenuItem key={label} variant={danger ? 'destructive' : undefined} onClick={run} disabled={off}>{danger ? <TrashIcon /> : null}{t(label)}{hint ? <kbd aria-hidden className="ml-auto pl-3 text-xs text-muted-foreground">{hint}</kbd> : null}</DropdownMenuItem>)}</DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Objectives-default-1440 and its state boards. */
export function ObjectivesPage() {
  const { workspace } = useWorkspace()
  const me = useCurrentUser().data?.id
  const admin = workspace.role === 'owner' || workspace.role === 'admin'
  const [params, setParams] = useSearchParams()
  const period = params.get('period') ?? currentPeriod(new Date())
  const found = usePlanning<Objectives>(workspace.id, `objectives?period=${period}`)
  const insights = usePlanning<InsightList>(workspace.id, `insights?period=${currentPeriod(new Date())}`).data
  const save = useSave(workspace.id)
  const presetBusy = useRef(new Set<string>())
  const queryClient = useQueryClient()
  const planningKey = ['circleai', 'planning', workspace.id, `objectives?period=${period}`]
  // Gap-9: a key result fed by a project at risk gets a quiet mark
  const portfolio = usePlanning<Portfolio>(workspace.id, `portfolio?period=${period}`).data
  const atRisk = new Set(portfolio?.projects?.filter((project) => project.state === 'at_risk').map((project) => project.id))
  // C411 and C88: the filter, leads, objectives and team live in the URL, collapsed groups in storage
  const view = params.get('filter') === 'at-risk' ? 'risk' : 'all'
  const people = (params.get('lead') ?? '').split(',').filter(Boolean)
  const chosen = (params.get('objectives') ?? '').split(',').filter(Boolean)
  const team = params.get('team') ?? 'all'
  const setParam = (key: string, value: string) => setParams((old) => { if (value && value !== 'all') old.set(key, value); else old.delete(key); return old })
  const phone = useMedia('(max-width: 639px)')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const setView = (next: string) => setParams((old) => { if (next === 'risk') old.set('filter', 'at-risk'); else old.delete('filter'); return old })
  const [closedRows, setClosedRows] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('circleai.objectives.closed') ?? '[]') as string[] } catch { return [] }
  })
  useEffect(() => localStorage.setItem('circleai.objectives.closed', JSON.stringify(closedRows)), [closedRows])
  const [expanded, setExpanded] = useState<string[]>([])
  const [picked, setPickedState] = useState<{ result?: string; objective?: string; fresh?: boolean }>({ result: params.get('result') ?? undefined, objective: params.get('objective') ?? undefined })
  useEffect(() => { if (picked.objective) document.querySelector(`[data-objective="${picked.objective}"]`)?.scrollIntoView?.({ block: 'nearest' }) }, [picked.objective])
  const [typing, setTyping] = useState<string>()
  // the panel links (?result=, ?objective=) are read when they change, and closing drops them, so reload and Back do not reopen the panel
  const urlResult = params.get('result')
  const urlObjective = params.get('objective')
  // the open row lives in the address too, so a reload or a shared link keeps the panel
  const setPicked = (next: { result?: string; objective?: string; fresh?: boolean }) => {
    setPickedState(next)
    setParams((old) => {
      for (const key of ['result', 'objective'] as const) {
        const value = next[key]
        if (value) old.set(key, value)
        else old.delete(key)
      }
      return old
    }, { replace: true })
  }
  useEffect(() => {
    setPickedState((now) => (now.result === (urlResult ?? undefined) && now.objective === (urlObjective ?? undefined) ? now : { result: urlResult ?? undefined, objective: urlObjective ?? undefined }))
  }, [urlResult, urlObjective])
  const closePanel = () => {
    setPicked({})
    setParams((old) => { old.delete('result'); old.delete('objective'); return old }, { replace: true })
  }
  const [typingTarget, setTypingTarget] = useState<string>()
  const [adding, setAdding] = useState(params.get('new') === '1')
  // new rows live here until a list from the server holds them, so a slower, older list cannot wipe them
  const [created, setCreated] = useState<Objective[]>([])
  useEffect(() => {
    const items = found.data?.objectives
    if (items) setCreated((rows) => (rows.some((row) => items.some((item) => item.id === row.id)) ? rows.filter((row) => !items.some((item) => item.id === row.id)) : rows))
  }, [found.data])
  const [startPreset, setStartPreset] = useState<string>()
  const [archiving, setArchiving] = useState<Objective>()
  const [closing, setClosing] = useState(false)
  const { remove, hidden, ghosts } = useOptimisticRemove<Objective>()
  const krDelete = useDeferredDelete()
  const reveal = useRevealNew()
  const del = (kind: 'objectives' | 'key-results', item: { id: string; name: string }, archive = false) => {
    if (item.id.startsWith('pending-')) return // the create has not answered yet, so the row has no real id
    const message = kind === 'objectives' ? (archive ? t('Archived objective "{n1}"', { n1: item.name }) : t('Deleted objective "{n1}"', { n1: item.name })) : t('Deleted key result "{n1}"', { n1: item.name })
    const call = {
      id: item.id,
      message,
      quiet: true,
      send: () => save.mutateAsync({ path: `${kind}/${item.id}`, method: 'DELETE' }),
      restore: () => save.mutateAsync({ path: `${kind}/${item.id}/restore` }),
    }
    if (kind === 'objectives') remove({ ...call, item: item as Objective })
    else krDelete.remove({ id: item.id, message, send: call.send })
    setPicked({})
  }
  useRailWhile(Boolean(picked.result || picked.objective))

  // C87: J and K move a cursor over the key result rows, Enter opens, Esc closes, E edits, / filters, C adds
  const [cursor, setCursor] = useState<string>()
  const [ticked, setTicked] = useState<string[]>([])
  // Ctrl K "New key result": the picker starts on the objective under the cursor
  const newKr = params.get('newkr') === '1'
  const [krObjective, setKrObjective] = useState<string>()
  const closeKr = () => setParams((old) => { old.delete('newkr'); return old })
  const moveCursor = (step: 1 | -1) => {
    const list = [...document.querySelectorAll<HTMLElement>('[data-result]')]
    if (!list.length) return
    const at = list.findIndex((row) => row.dataset.result === cursor)
    const next = list[at === -1 ? (step === 1 ? 0 : list.length - 1) : Math.min(list.length - 1, Math.max(0, at + step))]
    setCursor(next.dataset.result)
    next.scrollIntoView?.({ block: 'nearest' })
  }
  const editCursor = () => {
    const result = found.data?.objectives.flatMap((item) => item.key_results).find((item) => item.id === cursor)
    if (!result || !cursor) return
    if (result.can_type && !unsourced(result) && found.data?.can_edit) setTyping(cursor)
    else setPicked({ result: cursor, fresh: true })
  }
  useCommand('objective.down', () => moveCursor(1))
  useCommand('objective.up', () => moveCursor(-1))
  useCommand('objective.downArrow', () => moveCursor(1))
  useCommand('objective.upArrow', () => moveCursor(-1))
  useCommand('objective.open', cursor ? () => setPicked({ result: cursor }) : null)
  useCommand('objective.close', picked.result || picked.objective ? closePanel : cursor || ticked.length ? () => { setCursor(undefined); setTicked([]) } : null)
  useCommand('objective.edit', cursor ? editCursor : null)
  useCommand('objective.select', cursor ? () => setTicked((ids) => (ids.includes(cursor) ? ids.filter((id) => id !== cursor) : [...ids, cursor])) : null)
  useCommand('objective.filter', () => document.querySelector<HTMLElement>('[data-filter-bar] button, [data-filter-bar] input')?.focus())
  useCommand('objective.new', found.data?.can_edit && !picked.result ? () => setAdding(true) : null)
  // the data can hold the same key result twice: show it once
  const live = found.data
    ? [...[...found.data.objectives, ...created.filter((row) => !found.data?.objectives.some((item) => item.id === row.id))].filter((objective) => !hidden.has(objective.id)), ...ghosts.values()].map((objective) => ({
        ...objective,
        key_results: objective.key_results.filter((result) => !krDelete.hidden.has(result.id)),
      }))
    : []
  const data = found.data && { ...found.data, objectives: live.map((objective) => ({ ...objective, key_results: uniqueResults(objective.key_results) })) }
  if (!data) return (
      <div className="flex min-h-0 min-w-0 flex-1">
        <div className="@container flex min-h-0 min-w-0 flex-1 flex-col">
          <PlanningHeader page="objectives" title={t('Objectives')} />
          <StickyBlock>
            <div className="flex items-center justify-between gap-3">
              <CountLine shown={0} total={0} loading />
              <span aria-hidden="true" className="inline-block h-control w-28 animate-pulse rounded-full bg-sunken" />
            </div>
          </StickyBlock>
          {found.isError ? (
            <div className="px-6 pt-4">
              {(found.error as { status?: number }).status === 403 ? <NoAccess /> : <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} lead={t('Could not load objectives')} />}
            </div>
          ) : (
            // a linked panel keeps its column from the first paint, so the list does not reflow when the panel arrives
            <div className="flex flex-col gap-4 px-6 pt-4">
              <div aria-hidden className="h-control w-1/3 rounded-md bg-sunken" />
              {[0, 1, 2].map((group) => (
                <ListSkeleton key={group} rows={3} bar="h-control w-1/2 rounded-md bg-sunken" />
              ))}
            </div>
          )}
        </div>
        {urlResult || urlObjective ? (
          <div data-panel className={cn('flex min-h-0 min-w-0 flex-col bg-surface max-panel:hidden', PANEL)}>
            <PanelSkeleton />
          </div>
        ) : null}
      </div>
    )

  const results = data.objectives.flatMap((objective) => objective.key_results)
  const shown = (result: KeyResult) => view === 'all' || result.state === 'at_risk'
  const objectives = narrowObjectives(data.objectives, { leads: people, picked: chosen, team }).filter((objective) => view === 'all' || objective.key_results.some(shown))
  // every count on this page is by id, so a key result listed under two objectives counts once
  const everyResult = distinctKeyResults(live)
  const said = headline({ ...data, objectives: live })
  const leads = leadsOf(live)
  const total = live.length
  const leadName = people.length === 1 ? leads.find((lead) => lead.id === people[0])?.name : undefined
  const activeFilters = people.length + chosen.length + (view !== 'all' ? 1 : 0)
  const clearFilters = () => setParams((old) => { for (const key of ['lead', 'objectives', 'team', 'filter']) old.delete(key); return old })
  const toggleLead = (id: string) => setParam('lead', (people.includes(id) ? people.filter((item) => item !== id) : [...people, id]).join(','))
  const presetList: [string, string][] = data.presets?.length ? data.presets.map((item) => [item.name, item.title]) : PRESETS
  const create = ({ name, project_ids, preset }: NewObjective) => {
    const pending = `pending-${Date.now()}`
    const rowFor = (id: string, members: Objectives['members']) => ({ id, name, visible: 'everyone', on_track: 0, project_ids, owner: { id: me ?? '', name: members.find((member) => member.id === me)?.name ?? '' }, key_results: [], level: 'company', team_id: null, parent_id: null, score: null, state: null, people: 1 }) as Objective
    // the row shows now, before the save answers, and takes its real id after
    void queryClient.cancelQueries({ queryKey: planningKey })
    setCreated((rows) => [...rows, rowFor(pending, found.data?.members ?? [])])
    setAdding(false)
    save.mutate(
      { path: 'objectives', quiet: true, body: { period, name, ...(project_ids.length ? { project_ids } : {}) } },
      {
        onSuccess: (made) => {
          setCreated((rows) => rows.map((row) => (row.id === pending ? rowFor(String(made.id), found.data?.members ?? []) : row)))
          setPicked({ objective: String(made.id) })
          reveal(String(made.id))
          if (preset) save.mutate({ path: `objectives/${made.id}/key-results`, body: { preset } }, { onSuccess: () => void found.refetch() })
        },
        onError: () => {
          setCreated((rows) => rows.filter((row) => row.id !== pending))
          toast.error(t('Not saved. Try again.'), { action: { label: t('Retry'), onClick: () => create({ name, project_ids, preset }) } })
        },
      },
    )
  }
  const leadStack = (
    <LeadStack leads={leads} selected={people} viewerId={me ?? ''} onToggle={toggleLead} onClear={() => setParam('lead', '')} max={phone ? 3 : 5} hint={(lead) => count(lead.objectives, 'objective')} />
  )
  // no role yet, or a list kept from another request: a reduced menu would flash, so the trigger waits
  const known = Boolean(workspace.role) && typeof data.can_edit === 'boolean' && !found.isPlaceholderData
  const controls = (
    <>
      <Choose label={t('View')} value={view} onChange={setView} options={[['all', t('All key results {length}', { length: everyResult.length })], ['risk', t('At risk {length}', { length: everyResult.filter((result) => result.state === 'at_risk').length })]]} />
      <ObjectivePick objectives={data.objectives} picked={chosen} onChange={(ids) => setParam('objectives', ids.join(','))} />
      {ticked.length ? <span className="text-sm text-muted-foreground">{t('{n1} selected', { n1: ticked.length })}</span> : null}
    </>
  )
  const selected = results.find((result) => result.id === picked.result)
  const objective = data.objectives.find((item) => item.id === picked.objective)

  const sendCheckIn = (result: KeyResult, value: string, note?: string, confidence?: string, noteJson?: string) => save.mutateAsync({ path: `key-results/${result.id}/check-ins`, body: { value: plain(value), note, note_json: noteJson || undefined, confidence: confidence || undefined } }, {
    onSuccess: (made) => {
      setTyping(undefined)
      toast(`${result.name} is now ${(made as { text?: string }).text ?? value}${result.target === null ? '' : ` of ${(made as { target_text?: string }).target_text ?? amount(result.target, result.unit)}`}.`, { action: { label: t('Undo'), onClick: () => save.mutate({ path: `check-ins/${made.id}`, method: 'DELETE' }) } })
    },
  })

  // the new check-in and the state chip show at once; a refused save puts the old numbers back
  const checkIn = (result: KeyResult, value: string, note?: string, confidence?: string, noteJson?: string) => {
    const number = parseNumber(value)
    const historyKey = ['circleai', 'planning', workspace.id, `key-results/${result.id}/history`]
    const old = queryClient.getQueryData<Objectives>(planningKey)
    const oldHistory = queryClient.getQueryData<{ history: KeyResult['history'] }>(historyKey)
    if (number !== null) {
      const entry: CheckIn = { id: -(result.history.length + 1), value: number, note: note || null, note_json: null, by_name: result.owner.name ?? '', by_id: result.owner.id, at: new Date().toISOString(), confidence: (confidence || null) as CheckIn['confidence'] }
      queryClient.setQueryData<Objectives>(planningKey, (o) => o && { ...o, objectives: o.objectives.map((row) => ({ ...row, key_results: row.key_results.map((item) => item.id === result.id ? { ...item, actual: number, confidence: (confidence || item.confidence) as CheckIn['confidence'], percent: item.target === null || item.target === item.start ? item.percent : Math.round(((number - item.start) / (item.target - item.start)) * 100), history: [entry, ...item.history] } : item) })) })
      queryClient.setQueryData<{ history: KeyResult['history'] }>(historyKey, (h) => h?.history ? { ...h, history: [entry, ...h.history] } : h)
    }
    return sendCheckIn(result, value, note, confidence, noteJson).catch((error) => {
      queryClient.setQueryData(planningKey, old)
      queryClient.setQueryData(historyKey, oldHistory)
      throw error
    })
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1">
      <div className="@container flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
        <PlanningHeader page="objectives" title={said.line} period={{ value: period, title: said.note || undefined, options: periods(new Date()).map((item): [string, string] => [item, periodName(item)]), onChange: (next) => { setParams({ period: next }); setPicked({}) } }} extra={<>{data.teams?.length ? <Choose label={t('Teams')} value={team} onChange={(next) => setParam('team', next)} options={[['all', t('All teams')], ...data.teams.map((item): [string, string] => [item.id, item.name])]} /> : null}<PeriodRing period={period} /></>} subtitle={said.risk.length ? (<p className="line-clamp-1 @3xl:line-clamp-2 min-w-0 text-sm text-muted-foreground" title={`${t('At risk:')} ${said.risk.map((result) => result.name).join(', ')}`}>
              {t('At risk:')}{' '}
              {said.risk.slice(0, 1).map((result, index) => <span key={result.id}>{index ? ', ' : ''}<button type="button" className="inline text-left font-semibold text-foreground underline-offset-2 hover:underline touch:inline-flex touch:min-h-11 touch:items-center" onClick={() => setPicked({ result: result.id })}>{result.name}</button></span>)}
              {said.risk.length > 1 ? ' ' : null}{said.risk.length > 1 ? <Popover>
                    <PopoverTrigger render={<button type="button" className="text-muted-foreground underline-offset-2 hover:underline touch:inline-flex touch:min-h-11 touch:items-center" />}>{t('and {more} more', { more: said.risk.length - 1 })}</PopoverTrigger>
                    <PopoverContent align="start" className="w-72 p-1">
                      <ul>
                        {said.risk.map((result) => (
                          <li key={result.id}>
                            <button type="button" className="flex min-h-control w-full items-center rounded-md px-2 text-left text-sm hover:bg-hover touch:min-h-11" onClick={() => setPicked({ result: result.id })}>
                              {result.name}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </PopoverContent>
                  </Popover> : null}
            </p>) : undefined} insights={insights?.problems.length} action={data.can_edit
          ? data.ended ? data.close_preview === null ? null : <Button onClick={() => setClosing(true)}>{t('Close')} {period.includes('-Q') ? t('quarter') : t('year')}</Button> : <Button onClick={() => setAdding(true)}><PlusIcon />{t('New objective')}</Button>
          : data.can_reopen ? <Button variant="ghost" onClick={() => save.mutate({ path: `periods/${period}/reopen` })}>{t('Reopen')}</Button> : null} />
          <StickyBlock>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <CountLine shown={objectives.length} total={total} lead={leadName} loading={false} />
              <div data-filter-bar className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-1">
                {phone ? (
                  <>
                    <Button variant="outline" aria-haspopup="dialog" aria-expanded={filtersOpen} className="touch:min-h-11" onClick={() => setFiltersOpen(true)}>
                      {t('Filters')}
                      {activeFilters ? <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{activeFilters}</span> : null}
                    </Button>
                    <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}>
                      <DialogContent className="phone-sheet">
                        <DialogHeader>
                          <DialogTitle>{t('Filters')}</DialogTitle>
                        </DialogHeader>
                        <div className="flex flex-col gap-3 [&_button]:min-h-11">
                          {leadStack}
                          {controls}
                        </div>
                        <DialogFooter>
                          <Button className="w-full" onClick={() => setFiltersOpen(false)}>
                            {t('Show {n} objectives', { n: objectives.length })}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </>
                ) : (
                  <>
                    {leadStack}
                    {controls}
                  </>
                )}
              </div>
            </div>
            <PickedChips objectives={data.objectives} picked={chosen} max={phone ? 1 : 2} onChange={(ids) => setParam('objectives', ids.join(','))} />
          </StickyBlock>
          <div data-objectives-main className="flex min-w-0 flex-1 flex-col gap-2 px-6 pb-3">
            {adding ? <ObjectiveForm data={data} presets={presetList} start={startPreset} busy={save.isPending} onSubmit={create} onCancel={() => setAdding(false)} /> : null}
            {!data.objectives.length && !adding ? (
              <NoObjectives period={periodName(period)} canEdit={data.can_edit} presets={presetList} onNew={(preset) => { setStartPreset(preset); setAdding(true) }} />
            ) : !objectives.length && !adding ? (
              <NoResult who={leadName ? t('{name} owns nothing in these filters.', { name: leadName }) : undefined} onClear={clearFilters} />
            ) : (
            <div className="flex flex-col">
              <div aria-hidden className="flex items-center gap-2 bg-sunken @max-2xl:hidden">
              <div data-head className={cn(KR_COLS, 'min-w-0 flex-1 px-2 py-1 text-sm font-medium text-muted-foreground')}>
                <span data-col="name" className="min-w-0 truncate pl-6">{t('Key result')}</span>
                <span data-col="actual" className="min-w-0 truncate pr-20 text-right">{t('Actual')}</span>
                <span data-col="progress" className="hidden @4xl:block">{t('Progress')}</span>
                <span data-col="state" className="min-w-0 truncate">{t('State')}</span>
                <span data-col="setby" className="hidden min-w-0 truncate @3xl:block">{t('Set by')}</span>
                <span data-col="owner" className="min-w-0 truncate">{t('Owner')}</span>
              </div>
              <span className="w-control shrink-0" />
              <span className="w-control shrink-0" />
            </div>
              {objectives.map((item) => (
                <section key={item.id} aria-label={item.name} data-objective={item.id} className="mt-4 first-of-type:mt-0">
                  <div className="group flex items-center gap-2 border-b border-border hover:bg-sunken [--row-h:43px] touch:[--row-h:47px]">
                  <div className="min-w-0 flex-1 *:*:border-b-0"><h2 className="contents"><GroupHeader heading={false} wrap name={item.name} open={!closedRows.includes(item.id)}
                    onToggle={() => setClosedRows((ids) => ids.includes(item.id) ? ids.filter((id) => id !== item.id) : [...ids, item.id])}
                    icon={<TargetIcon className="@max-md:hidden" />}
                    meta={<span className="flex min-w-0 flex-wrap items-center gap-x-3 text-sm text-muted-foreground">{data.objectives.some((other) => other.level !== item.level) ? <LevelChip level={item.level} /> : null}
                      {item.visible === 'admins' ? <StatusBadge kind="private">{t('Owners and admins')}</StatusBadge> : null}
                      <span className="whitespace-nowrap">{item.key_results.length ? `${item.on_track} of ${item.key_results.length} ${data.closed ? 'achieved' : 'on track'}` : (item.hidden_results ? t('{n} key results are for owners and admins', { n: item.hidden_results }) : t('No key results yet'))}</span>
                      <span className="truncate @max-md:hidden">{item.project_ids.map((id) => data.projects.find((project) => project.id === id)?.name).join(', ')}</span>
                    </span>} /></h2></div>
                  <span data-col="owner" className="w-14 shrink-0"><Avatar name={item.owner.name ?? 'Former member'} /></span>
                  {data.can_edit ? <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 aria-expanded:opacity-100 touch:opacity-100" data-add-kr aria-label={t('Add to {name}', { name: item.name })} onClick={() => save.mutate({ path: `objectives/${item.id}/key-results`, body: { name: 'New key result' } }, { onSuccess: (made) => {
                    queryClient.setQueryData<Objectives>(planningKey, (old) => old && { ...old, objectives: old.objectives.map((row) => row.id === item.id ? { ...row, key_results: [...row.key_results, { id: String(made.id), name: 'New key result', unit: 'number', how: 'typed', start: 0, target: null, actual: null, percent: null, expected: null, due: null, direction: 'up', history: [], owner: row.owner, source: null, project_id: null, milestone_id: null, objective_id: row.id, state: 'no_value', reason: null, can_type: true } as unknown as KeyResult] } : row) })
                    setPicked({ result: String(made.id), fresh: true })
                  } })}><PlusIcon /></Button> : <span className="w-control" />}
                  <More name={item.name} ready={known} items={[['Details', () => setPicked({ objective: item.id })], ...(data.can_edit && !item.id.startsWith('pending-') ? [
                    ['Move up', () => save.mutate({ path: `objectives/${item.id}/move`, body: { direction: 'up' } }), false, undefined, !shownRange(objectives.indexOf(item), objectives.length).up],
                      ['Move down', () => save.mutate({ path: `objectives/${item.id}/move`, body: { direction: 'down' } }), false, undefined, !shownRange(objectives.indexOf(item), objectives.length).down],
                      ['Move to top', () => save.mutate({ path: `objectives/${item.id}/move`, body: { direction: 'top' } }), false, undefined, !shownRange(objectives.indexOf(item), objectives.length).up],
                      ['Edit', () => setPicked({ objective: item.id, fresh: true })],
                      [t('Copy to {n1}', { n1: periodName(nextPeriod(period)) }), () => save.mutate({ path: `objectives/${item.id}/copy` })],
                      ['Archive', () => setArchiving(item), true],
                    ] as [string, () => void][] : data.closed && admin ? [[t('Copy to {n1}', { n1: periodName(nextPeriod(period)) }), () => save.mutate({ path: `objectives/${item.id}/copy` })] as [string, () => void]] : [])]} />
                  </div>
                  {closedRows.includes(item.id) ? null : (expanded.includes(item.id) ? item.key_results.filter(shown) : item.key_results.filter(shown).slice(0, ROWS_SHOWN)).map((result) => (
                    <div key={result.id} data-result={result.id} data-cursor={cursor === result.id ? '' : undefined} className={`group flex items-center gap-2 border-b border-border hover:bg-sunken text-sm [--row-h:35px] touch:[--row-h:47px]${cursor === result.id || picked.result === result.id || ticked.includes(result.id) ? ' bg-selected shadow-bar' : ''}`}>
                    <KeyResultRow className="min-w-0 flex-1 border-b-0" name={result.name} tag={result.tag ? TAG[result.tag] : undefined}
                      actual={unsourced(result) ? t('Pick source') : result.actual === null ? '' : amount(result.actual, result.unit)}
                      target={result.target === null ? undefined : amount(result.target, result.unit)}
                      percent={result.percent ?? undefined} pace={result.pace ?? data.gone} badge={BADGE[keyResultStatus(result, todayIso())]?.[0]} badgeText={BADGE[keyResultStatus(result, todayIso())]?.[1]}
                      source={unsourced(result) ? t('No source yet') : result.how !== 'typed' && result.project_id ? <><Link to={`/projects/${result.project_id}/home`} className="text-muted-foreground underline-offset-2 hover:text-foreground hover:underline touch:inline-flex touch:min-h-11 touch:items-center">{setBy(result)}</Link>{atRisk.has(result.project_id) ? <span className="text-xs text-muted-foreground">{' '}{t('Project at risk')}</span> : null}</> : setBy(result)} owner={result.owner.name ?? 'Former member'} note={unsourced(result) ? t('Counted. Asks for the project{word}.', { word: (result.how === 'milestone' ? t(', then the milestone') : '') }) : [result.reason, followNote(result)].filter(Boolean).join(' · ') || undefined}
                      editing={typing === result.id}
                      editingTarget={typingTarget === result.id}
                      targetValue={result.target === null ? '' : String(result.target)}
                      onEditTarget={data.can_edit ? () => setTypingTarget(result.id) : undefined}
                      onCancelTarget={() => setTypingTarget(undefined)}
                      onSaveTarget={(value) => { setTypingTarget(undefined); if (parseNumber(value) !== null && parseNumber(value) !== result.target) save.mutate({ path: `key-results/${result.id}`, method: 'PATCH', body: { target: plain(value) } }) }} 
                      onEdit={result.can_type ? () => setTyping(result.id) : unsourced(result) && data.can_edit ? () => setPicked({ result: result.id }) : undefined}
                      onSave={(value) => checkIn(result, value)} onCancel={() => setTyping(undefined)}
                      onOpen={() => setPicked({ result: result.id })} />
                      <span className="w-control shrink-0" />
                      <More name={result.name} ready={known} items={[
              [t('Open'), () => setPicked({ result: result.id }), false, 'Enter'],
              [t('Copy link'), () => void writeClipboard(`${window.location.origin}/objectives?period=${period}&result=${result.id}`).then(() => toast.success(t('Link copied')), () => toast.error(t('Could not copy to the clipboard.')))],
              ...(data.can_edit ? [[t('Set owner'), () => setPicked({ result: result.id })], ['Move up', () => save.mutate({ path: `key-results/${result.id}/move`, body: { direction: 'up' } })],
                        ['Move down', () => save.mutate({ path: `key-results/${result.id}/move`, body: { direction: 'down' } })],
                        ['Delete key result', () => del('key-results', result), true] ] as [string, () => void][] : []),
            ]} />
                    </div>
                  ))}
                  {!closedRows.includes(item.id) && item.key_results.filter(shown).length > ROWS_SHOWN ? (
              <Button type="button" variant="ghost" size="sm" className="ml-6 self-start" onClick={() => setExpanded((ids) => (ids.includes(item.id) ? ids.filter((id) => id !== item.id) : [...ids, item.id]))}>
                {expanded.includes(item.id) ? t('Show fewer') : t('Show {n} more', { n: item.key_results.filter(shown).length - ROWS_SHOWN })}
              </Button>
            ) : null}
            {!item.key_results.length && data.can_edit ? (
                    <div className="flex flex-wrap gap-2 border-b border-border py-2 pl-6">
                      {PRESETS.map(([id, label]) => <Button key={id} variant="outline" onClick={() => {
                    if (presetBusy.current.has(item.id)) return // a second tap while the first saves would add the key results twice
                    presetBusy.current.add(item.id)
                    save.mutate({ path: `objectives/${item.id}/preset`, body: { preset: id } }, { onSettled: () => presetBusy.current.delete(item.id) })
                  }}>{t(label)}</Button>)}
                    </div>
                  ) : null}
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
      {!selected && !objective && (picked.result || picked.objective) ? (
<div data-panel className={cn('flex min-h-0 min-w-0 flex-col bg-surface', PANEL, OVERLAY)}>
<PanelPending settled={!found.isFetching} onClose={closePanel} />
</div>
) : null}
{selected || objective ? <div aria-hidden="true" className="fixed inset-0 z-20 bg-black/35 panel:hidden" onClick={closePanel} /> : null}
{selected || objective ? (
        <div data-panel className={cn('flex min-h-0 min-w-0 flex-col bg-surface', PANEL, OVERLAY)}>
          <EscapeCloses onClose={closePanel} />
          {selected ? <ResultPanel key={selected.id} fresh={picked.fresh} result={selected} data={data} onClose={closePanel} onCheckIn={checkIn} onDelete={() => del('key-results', selected)} />
            : <ObjectivePanel key={objective?.id} objective={objective!} data={data} onClose={closePanel} onDelete={() => del('objectives', objective!)}
          onOpenResult={(id) => setPicked({ result: id })}
          onAdd={(name, target) => save.mutate({ path: `objectives/${objective?.id}/key-results`, body: { name, target } }, { onSuccess: () => void found.refetch() })} />}
        </div>
      ) : null}
      <Dialog open={newKr} onOpenChange={(open) => { if (!open) closeKr() }}>
        <DialogContent className="sm:max-w-xl">
          <DialogTitle>{t('New key result')}</DialogTitle>
          <form className="flex flex-col gap-3" onSubmit={(event) => {
            event.preventDefault()
            const name = String(new FormData(event.currentTarget).get('name')).trim()
            const objectiveId = krObjective ?? data.objectives.find((item) => item.key_results.some((row) => row.id === cursor))?.id ?? data.objectives[0]?.id
            const target = String(new FormData(event.currentTarget).get('target')).trim()
            if (!name || !target || !objectiveId) return
            save.mutate({ path: `objectives/${objectiveId}/key-results`, body: { name, target } }, { onSuccess: () => { void found.refetch(); closeKr() } })
          }}>
            <Choose label={t('Objective')} value={krObjective ?? data.objectives.find((item) => item.key_results.some((row) => row.id === cursor))?.id ?? data.objectives[0]?.id ?? ''} onChange={setKrObjective} options={data.objectives.map((item): [string, string] => [item.id, item.name])} />
            <Input aria-label={t('Name')} name="name" required autoFocus placeholder={t('Name')} />
            <Input aria-label={t('Target')} name="target" inputMode="decimal" required placeholder={t('Target')} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={closeKr}>{t('Cancel')}</Button>
              <Button type="submit" disabled={save.isPending}>{t('Add')}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={closing} onOpenChange={setClosing}>
        <DialogContent className="sm:max-w-xl">
          <DialogTitle>{t('Close')} {periodName(period)}</DialogTitle>
          <form className="flex flex-col gap-3" onSubmit={(event) => {
            event.preventDefault()
            const values = Object.fromEntries(Array.from(new FormData(event.currentTarget), ([key, field]) => [key, plain(String(field))]))
            save.mutate({ path: `periods/${period}/close`, body: { values } }, { onSuccess: () => setClosing(false) })
          }}>
            <p className="text-sm text-muted-foreground">{t('Each key result ends as Achieved when it is at or past its target, and as Missed when it is not. Check the final values first. You can reopen the')} {period.includes('-Q') ? t('quarter') : t('year')} {t('for 14 days.')}</p>
            {data.close_preview ? <p className="text-sm font-medium">{t('{n1} to close: {n2} achieved, {n3} missed.', { n1: count(data.close_preview.key_results.length, 'key result'), n2: data.close_preview.achieved, n3: data.close_preview.missed })}</p> : null}
            <div>{results.map((result) => <CloseRow key={result.id} result={result} />)}</div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setClosing(false)}>{t('Cancel')}</Button>
              <Button type="submit" disabled={save.isPending}>{t('Close')} {periodName(period)}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(archiving)} onOpenChange={(open) => { if (!open) setArchiving(undefined) }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Archive {name}?', { name: archiving?.name ?? '' })}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{t('Its key results and check-ins are kept. You can undo this for 10 seconds, or restore it later.')}</p>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setArchiving(undefined)}>
              {t('Cancel')}
            </Button>
            <Button variant="destructive" onClick={() => { if (archiving) del('objectives', archiving, true); setArchiving(undefined) }}>
              {t('Archive')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

/** Objectives-close-quarter-1440: the last value, and the word it will end as. */
function CloseRow({ result }: { result: KeyResult }) {
  const [value, setValue] = useState(result.actual === null ? '' : typed(result.actual))
  const number = parseNumber(value)
  const reached = result.target !== null && number !== null && (result.target >= result.start ? number >= result.target : number <= result.target)
  const target = result.target === null ? '' : `of ${amount(result.target, result.unit)}`
  return (
    <div className="flex min-h-row items-center gap-3 border-b border-border text-sm">
      <span className="min-w-0 flex-1">{result.name}</span>
      {/* only a typed value can be changed: a counted one comes from its source */}
      {result.how === 'typed' ? <><Input name={result.id} aria-label={result.name} value={value} onChange={(event) => setValue(event.target.value)} inputMode="decimal" className="w-24" /><span className="w-24 text-muted-foreground">{target}</span></>
        : <span className="w-52 text-muted-foreground">{`${result.actual === null ? t('No value') : amount(result.actual, result.unit)} ${target}`}</span>}
      <span className="w-20 text-muted-foreground">{result.target === null ? t('No target') : reached ? t('Achieved') : t('Missed')}</span>
    </div>
  )
}

/** Esc closes the open panel wherever focus is, unless a menu or dialog is open and takes the key itself. */
function EscapeCloses({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.matches('input,textarea,[contenteditable]') && !event.target.closest('[data-panel]') // an edit outside the panel cancels itself
      if (event.key === 'Escape' && !typing && !event.defaultPrevented && !popupOpen()) onClose()
    }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  })
  return null
}

/** Below 1100 px the panel is a 24 rem sheet on the right with a scrim, so the list keeps its columns behind it. */
const OVERLAY = 'max-panel:left-auto max-panel:w-96 max-panel:max-w-full max-panel:shadow-lg'

const ROWS_SHOWN = 5
