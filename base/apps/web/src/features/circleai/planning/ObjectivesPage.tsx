import { CalendarIcon, MoreIcon, PlusIcon, TargetIcon } from '../shell/icons'
import { useEffect, useRef, useState } from 'react'

import { keyResultStatus, todayIso, uniqueResults } from './keyResultStatus'

import { Link, useSearchParams } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { cn } from 'cn'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'

import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { useCurrentUser } from '@/features/auth/api'
import { Avatar, StatusBadge } from '../components/labels'
import { followNote } from './confidence'
import { GroupHeader } from '../components/lists'
import { KR_COLS, KeyResultRow } from '../components/okr'
import { SidePanel } from '../components/overlays'
import { EmptyState, ListSkeleton, LoadFailure, PageLoading } from '../components/states'
import { useOptimisticRemove } from '../home/optimisticRemove'
import { ResultPanel } from './KeyResultPanel'
import { useDeferredDelete } from './useDeferredDelete'
import { useRailWhile } from '../shell/panelRail'
import { useCommand } from '@/shortcuts/useCommand'
import { PANEL } from '../work/work'
import { usePlanning, useSave, type CheckIn, type InsightList, type KeyResult, type Objective, type Objectives, type Portfolio } from './api'
import { Comments } from './Comments'
import { Choose, PageHeader } from './common'
import { LEVELS, LEVEL_NAME, levelName } from './levels'
import { LevelChip } from './LevelChip'

import { PeriodRing } from './PeriodRing'
import { popupOpen } from './popups'
import { BADGE, TAG } from './resultConstants'
import { amount, currentPeriod, day, headline, nextPeriod, periodName, periods } from './words'
import { t, lazy } from '@/features/circleai/i18n'
import { writeClipboard } from '@/lib/clipboard'
import { parseNumber, plain, typed } from './parseNumber'

const PRESETS: [string, string][] = lazy(() => ([['deliver', t('Deliver on time')], ['income', t('Grow income')], ['hire', t('Hire')], ['ship', t('Ship a release')], ['keep', t('Keep clients')]]))
const VISIBLE: [string, string][] = [['everyone', 'Everyone'], ['admins', 'Owners and admins']]

const unsourced = (result: KeyResult) => (result.how === 'project' || result.how === 'milestone' || result.how === 'on_time') && !result.project_id
const setBy = (result: KeyResult) => result.source ?? (result.history[0] ? t('Typed {n1}', { n1: day(result.history[0].at) }) : t('Typed'))

function More({ name, items }: { name: string; items: [string, () => void][] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 aria-expanded:opacity-100 touch:opacity-100" aria-label={t('More for {name}', { name })} />}><MoreIcon /></DropdownMenuTrigger>
      <DropdownMenuContent>{items.map(([label, run]) => <DropdownMenuItem key={label} onClick={run}>{t(label)}</DropdownMenuItem>)}</DropdownMenuContent>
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
  // C411 and C88: the filter and Mine switch live in the URL, collapsed groups in storage
  const view = params.get('filter') === 'at-risk' ? 'risk' : 'all'
  const mine = params.get('mine') === '1'
  const setView = (next: string) => setParams((old) => { if (next === 'risk') old.set('filter', 'at-risk'); else old.delete('filter'); return old })
  const setMine = (next: boolean) => setParams((old) => { if (next) old.set('mine', '1'); else old.delete('mine'); return old })
  const [closedRows, setClosedRows] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('circleai.objectives.closed') ?? '[]') as string[] } catch { return [] }
  })
  useEffect(() => localStorage.setItem('circleai.objectives.closed', JSON.stringify(closedRows)), [closedRows])
  const [expanded, setExpanded] = useState<string[]>([])
  const [picked, setPicked] = useState<{ result?: string; objective?: string; fresh?: boolean }>({ result: params.get('result') ?? undefined, objective: params.get('objective') ?? undefined })
  useEffect(() => { if (picked.objective) document.querySelector(`[data-objective="${picked.objective}"]`)?.scrollIntoView?.({ block: 'nearest' }) }, [picked.objective])
  const [typing, setTyping] = useState<string>()
  const [typingTarget, setTypingTarget] = useState<string>()
  const [adding, setAdding] = useState(params.get('new') === '1')
  const [closing, setClosing] = useState(false)
  const { remove, hidden, ghosts } = useOptimisticRemove<Objective>()
  const krDelete = useDeferredDelete()
  const del = (kind: 'objectives' | 'key-results', item: { id: string; name: string }) => {
    if (item.id.startsWith('pending-')) return // the create has not answered yet, so the row has no real id
    const message = kind === 'objectives' ? t('Deleted objective "{n1}"', { n1: item.name }) : t('Deleted key result "{n1}"', { n1: item.name })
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
  useCommand('objective.close', picked.result || picked.objective ? () => setPicked({}) : cursor || ticked.length ? () => { setCursor(undefined); setTicked([]) } : null)
  useCommand('objective.edit', cursor ? editCursor : null)
  useCommand('objective.select', cursor ? () => setTicked((ids) => (ids.includes(cursor) ? ids.filter((id) => id !== cursor) : [...ids, cursor])) : null)
  useCommand('objective.filter', () => document.querySelector<HTMLElement>('[data-filter-bar] button, [data-filter-bar] input')?.focus())
  useCommand('objective.new', found.data?.can_edit && !picked.result ? () => setAdding(true) : null)
  if (found.isError) return <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
  // the data can hold the same key result twice: show it once
  const data = found.data && { ...found.data, objectives: [...found.data.objectives.filter((objective) => !hidden.has(objective.id)), ...ghosts.values()].map((objective) => ({
        ...objective,
        key_results: uniqueResults([
          ...objective.key_results.filter((result) => !krDelete.hidden.has(result.id)),
        ]),
      })) }
  if (!data) return (
    <PageLoading title={t('Objectives')}>
      <div className="flex flex-col gap-4">
        <div aria-hidden className="h-control w-1/3 rounded-md bg-sunken" />
        {[0, 1, 2].map((group) => <ListSkeleton key={group} rows={3} bar="h-control w-1/2 rounded-md bg-sunken" />)}
      </div>
    </PageLoading>
  )

  const results = data.objectives.flatMap((objective) => objective.key_results)
  const shown = (result: KeyResult) => (view === 'all' || result.state === 'at_risk') && (!mine || result.owner.id === me)
  const objectives = data.objectives.filter((objective) => (view === 'all' && !mine) || objective.key_results.some(shown) || (mine && objective.owner.id === me))
  const said = headline(data)
  const selected = results.find((result) => result.id === picked.result)
  const objective = data.objectives.find((item) => item.id === picked.objective)

  const sendCheckIn = (result: KeyResult, value: string, note?: string, confidence?: string, noteJson?: string) => save.mutateAsync({ path: `key-results/${result.id}/check-ins`, body: { value: plain(value), note, note_json: noteJson || undefined, confidence: confidence || undefined } }, {
    onSuccess: (made) => {
      setTyping(undefined)
      toast(`${result.name} is now ${value}${result.target === null ? '' : ` of ${amount(result.target, result.unit)}`}.`, { action: { label: t('Undo'), onClick: () => save.mutate({ path: `check-ins/${made.id}`, method: 'DELETE' }) } })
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
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <PageHeader page="objectives" insights={insights?.problems.length} action={data.can_edit
          ? data.ended ? <Button onClick={() => setClosing(true)}>{t('Close')} {period.includes('-Q') ? t('quarter') : t('year')}</Button> : <Button onClick={() => setAdding(true)}><PlusIcon />{t('New objective')}</Button>
          : data.can_reopen ? <Button variant="ghost" onClick={() => save.mutate({ path: `periods/${period}/reopen` })}>{t('Reopen')}</Button> : null} />
        <div data-objectives-main className="@container flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-6 pb-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <section aria-label={t('Where the period stands')} className="flex min-w-0 flex-1 items-baseline gap-x-4 basis-xl">
            <h1 className="shrink-0 text-xl font-semibold">
              {said.line}
          </h1>
          {said.risk.length ? (
            <p className="line-clamp-1 @3xl:line-clamp-2 min-w-0 text-sm text-muted-foreground" title={`${t('At risk:')} ${said.risk.map((result) => result.name).join(', ')}`}>
              {t('At risk:')}{' '}
              {said.risk.slice(0, 1).map((result, index) => <span key={result.id}>{index ? ', ' : ''}<button type="button" className="inline text-left font-semibold text-foreground underline-offset-2 hover:underline touch:inline-flex touch:min-h-11 touch:items-center" onClick={() => setPicked({ result: result.id })}>{result.name}</button></span>)}
              {said.risk.length > 1 ? <span className="text-muted-foreground"> {t('and {more} more', { more: said.risk.length - 1 })}</span> : null}
            </p>
          ) : null}
            </section>
          <div data-filter-bar className="flex flex-wrap items-center gap-2">
            <Choose label={t('View')} value={view} onChange={setView} options={[['all', t('All key results {length}', { length: results.length })], ['risk', t('At risk {length}', { length: results.filter((result) => result.state === 'at_risk').length })]]} />
            <label className="flex min-h-control items-center gap-2 text-sm touch:min-h-11"><Switch checked={mine} onCheckedChange={setMine} />{t('Mine')}</label>
            {ticked.length ? <span className="text-sm text-muted-foreground">{t('{n1} selected', { n1: ticked.length })}</span> : null}
            <Choose icon={<CalendarIcon />} title={said.note || undefined} label={t('Period')} value={period} onChange={(next) => { setParams({ period: next }); setPicked({}) }} options={periods(new Date()).map((item) => [item, periodName(item)])} />
          <PeriodRing period={period} />
          </div>
          </div>
              {adding ? (
                <form className="flex flex-wrap items-end gap-2 py-2" onSubmit={(event) => {
                  event.preventDefault()
                  const name = String(new FormData(event.currentTarget).get('name'))
                  const pending = `pending-${Date.now()}`
            const rowFor = (id: string, members: Objectives['members']) => ({ id, name, visible: 'everyone', on_track: 0, project_ids: [], owner: { id: me ?? '', name: members.find((member) => member.id === me)?.name ?? '' }, key_results: [], level: 'company', team_id: null, parent_id: null, score: null, state: null, people: 1 }) as Objective
            // the row shows now, before the save answers, and takes its real id after
            queryClient.setQueryData<Objectives>(planningKey, (old) => old && { ...old, objectives: [...old.objectives, rowFor(pending, old.members)] })
            setAdding(false)
            save.mutate({ path: 'objectives', body: { period, name } }, {
              onSuccess: (made) => {
                queryClient.setQueryData<Objectives>(planningKey, (old) => old && { ...old, objectives: old.objectives.map((row) => (row.id === pending ? rowFor(String(made.id), old.members) : row)) })
                setPicked({ objective: String(made.id) })
              },
              onError: () => queryClient.setQueryData<Objectives>(planningKey, (old) => old && { ...old, objectives: old.objectives.filter((row) => row.id !== pending) }),
            })
                }}>
                  <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium">{t('Objective name')}<Input name="name" required autoFocus onKeyDown={(event) => { if (event.key === 'Escape') setAdding(false) }} /></label>
                  <Button type="submit" disabled={save.isPending}>{t('Add')}</Button>
              <Button type="button" variant="ghost" onClick={() => setAdding(false)}>{t('Cancel')}</Button>
                </form>
              ) : null}
          {!data.objectives.length && !adding ? (
            <EmptyState title={t('No objectives for {n1}', { n1: periodName(period) })} sentence={t('An objective says what you want to reach. Its key results are the numbers that show it.')}
              action={data.can_edit ? <Button onClick={() => setAdding(true)}>{t('New objective')}</Button> : undefined} />
          ) : (
            <div className="@container flex flex-col">
              <div aria-hidden className="flex items-center gap-2 bg-sunken @max-xl:hidden">
              <div data-head className={cn(KR_COLS, 'min-w-0 flex-1 px-2 py-1 text-sm font-medium text-muted-foreground')}>
                <span data-col="name" className="pl-6">{t('Key result')}</span>
                <span data-col="actual" className="text-right">{t('Actual')}</span>
                <span data-col="progress" className="hidden @4xl:block">{t('Progress')}</span>
                <span data-col="state">{t('State')}</span>
                <span data-col="setby" className="hidden @3xl:block">{t('Set by')}</span>
                <span data-col="owner">{t('Owner')}</span>
              </div>
              <span className="w-control shrink-0" />
              <span className="w-control shrink-0" />
            </div>
              {objectives.map((item) => (
                <section key={item.id} aria-label={item.name} data-objective={item.id} className="mt-4 first-of-type:mt-0">
                  <div className="group flex items-center gap-2 border-b border-border hover:bg-sunken [--row-h:43px] touch:[--row-h:47px]">
                  <div className="min-w-0 flex-1 *:border-b-0"><h2 className="contents"><GroupHeader heading={false} name={item.name} open={!closedRows.includes(item.id)}
                    onToggle={() => setClosedRows((ids) => ids.includes(item.id) ? ids.filter((id) => id !== item.id) : [...ids, item.id])}
                    icon={<TargetIcon />}
                    meta={<span className="flex min-w-0 items-center gap-3 text-sm text-muted-foreground">{data.objectives.some((other) => other.level !== item.level) ? <LevelChip level={item.level} /> : null}
                      {item.visible === 'admins' ? <StatusBadge kind="private">{t('Owners and admins')}</StatusBadge> : null}
                      <span>{item.key_results.length ? `${item.on_track} of ${item.key_results.length} ${data.closed ? 'achieved' : 'on track'}` : t('No key results yet')}</span>
                      <span className="truncate">{item.project_ids.map((id) => data.projects.find((project) => project.id === id)?.name).join(', ')}</span>
                    </span>} /></h2></div>
                  <span data-col="owner" className="w-14 shrink-0"><Avatar name={item.owner.name ?? 'Former member'} /></span>
                  {data.can_edit ? <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 aria-expanded:opacity-100 touch:opacity-100" aria-label={t('Add to {name}', { name: item.name })} onClick={() => save.mutate({ path: `objectives/${item.id}/key-results`, body: { name: 'New key result' } }, { onSuccess: (made) => {
                    queryClient.setQueryData<Objectives>(planningKey, (old) => old && { ...old, objectives: old.objectives.map((row) => row.id === item.id ? { ...row, key_results: [...row.key_results, { id: String(made.id), name: 'New key result', unit: 'number', how: 'typed', start: 0, target: null, actual: null, percent: null, expected: null, due: null, direction: 'up', history: [], owner: row.owner, source: null, project_id: null, milestone_id: null, objective_id: row.id, state: 'no_value', reason: null, can_type: true } as unknown as KeyResult] } : row) })
                    setPicked({ result: String(made.id), fresh: true })
                  } })}><PlusIcon /></Button> : <span className="w-control" />}
                  <More name={item.name} items={[['Details', () => setPicked({ objective: item.id })], ...(data.can_edit && !item.id.startsWith('pending-') ? [
                    ['Move up', () => save.mutate({ path: `objectives/${item.id}/move`, body: { direction: 'up' } })],
                    ['Move down', () => save.mutate({ path: `objectives/${item.id}/move`, body: { direction: 'down' } })],
                    [t('Copy to {n1}', { n1: periodName(nextPeriod(period)) }), () => save.mutate({ path: `objectives/${item.id}/copy` })],
                    ['Delete objective', () => del('objectives', item)],
                  ] as [string, () => void][] : data.closed && admin ? [[t('Copy to {n1}', { n1: periodName(nextPeriod(period)) }), () => save.mutate({ path: `objectives/${item.id}/copy` })] as [string, () => void]] : [])]} />
                  </div>
                  {closedRows.includes(item.id) ? null : (expanded.includes(item.id) ? item.key_results.filter(shown) : item.key_results.filter(shown).slice(0, ROWS_SHOWN)).map((result) => (
                    <div key={result.id} data-result={result.id} data-cursor={cursor === result.id ? '' : undefined} className={`group flex items-center gap-2 border-b border-border hover:bg-sunken text-sm [--row-h:35px] touch:[--row-h:47px]${cursor === result.id ? ' bg-selected shadow-bar' : ''}`}>
                    <KeyResultRow className="min-w-0 flex-1 border-b-0" name={result.name} tag={result.tag ? TAG[result.tag] : undefined}
                      actual={unsourced(result) ? t('Pick source') : result.actual === null ? '' : amount(result.actual, result.unit)}
                      target={result.target === null ? undefined : amount(result.target, result.unit)}
                      percent={result.percent ?? undefined} pace={data.gone} badge={BADGE[keyResultStatus(result, todayIso())]?.[0]} badgeText={BADGE[keyResultStatus(result, todayIso())]?.[1]}
                      source={unsourced(result) ? t('No source yet') : result.how !== 'typed' && result.project_id ? <><Link to={`/projects/${result.project_id}/home`} className="text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">{setBy(result)}</Link>{atRisk.has(result.project_id) ? <span className="text-xs text-muted-foreground">{' '}{t('Project at risk')}</span> : null}</> : setBy(result)} owner={result.owner.name ?? 'Former member'} note={unsourced(result) ? t('Counted. Asks for the project{word}.', { word: (result.how === 'milestone' ? t(', then the milestone') : '') }) : [result.reason, followNote(result)].filter(Boolean).join(' · ') || undefined}
                      editing={typing === result.id}
                      editingTarget={typingTarget === result.id}
                      targetValue={result.target === null ? '' : String(result.target)}
                      onEditTarget={data.can_edit ? () => setTypingTarget(result.id) : undefined}
                      onCancelTarget={() => setTypingTarget(undefined)}
                      onSaveTarget={(value) => { setTypingTarget(undefined); if (parseNumber(value) !== null && parseNumber(value) !== result.target) save.mutate({ path: `key-results/${result.id}`, method: 'PATCH', body: { target: plain(value) } }) }} selected={picked.result === result.id || ticked.includes(result.id)}
                      onEdit={result.can_type ? () => setTyping(result.id) : unsourced(result) && data.can_edit ? () => setPicked({ result: result.id }) : undefined}
                      onSave={(value) => checkIn(result, value)} onCancel={() => setTyping(undefined)}
                      onOpen={() => setPicked({ result: result.id })} />
                      <span className="w-control shrink-0" />
                      <More name={result.name} items={[
              [t('Open'), () => setPicked({ result: result.id })],
              [t('Copy link'), () => void writeClipboard(`${window.location.origin}/objectives?period=${period}&result=${result.id}`).then(() => toast.success(t('Link copied')), () => toast.error(t('Could not copy to the clipboard.')))],
              ...(data.can_edit ? [[t('Set owner'), () => setPicked({ result: result.id })], ['Move up', () => save.mutate({ path: `key-results/${result.id}/move`, body: { direction: 'up' } })],
                        ['Move down', () => save.mutate({ path: `key-results/${result.id}/move`, body: { direction: 'down' } })],
                        ['Delete key result', () => del('key-results', result)] ] as [string, () => void][] : []),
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
      {selected || objective ? (
        <div data-panel className={`flex min-h-0 min-w-0 flex-col bg-surface ${PANEL}`}>
          <EscapeCloses onClose={() => setPicked({})} />
          {selected ? <ResultPanel key={selected.id} fresh={picked.fresh} result={selected} data={data} onClose={() => setPicked({})} onCheckIn={checkIn} onDelete={() => del('key-results', selected)} />
            : <ObjectivePanel key={objective?.id} objective={objective!} data={data} onClose={() => setPicked({})} onDelete={() => del('objectives', objective!)} />}
        </div>
      ) : null}
      <Dialog open={newKr} onOpenChange={(open) => { if (!open) closeKr() }}>
        <DialogContent className="sm:max-w-xl">
          <DialogTitle>{t('New key result')}</DialogTitle>
          <form className="flex flex-col gap-3" onSubmit={(event) => {
            event.preventDefault()
            const name = String(new FormData(event.currentTarget).get('name')).trim()
            const target = krObjective ?? data.objectives.find((item) => item.key_results.some((row) => row.id === cursor))?.id ?? data.objectives[0]?.id
            if (!name || !target) return
            save.mutate({ path: `objectives/${target}/key-results`, body: { name } }, { onSuccess: () => { void found.refetch(); closeKr() } })
          }}>
            <Choose label={t('Objective')} value={krObjective ?? data.objectives.find((item) => item.key_results.some((row) => row.id === cursor))?.id ?? data.objectives[0]?.id ?? ''} onChange={setKrObjective} options={data.objectives.map((item): [string, string] => [item.id, item.name])} />
            <Input aria-label={t('Name')} name="name" required autoFocus placeholder={t('Name')} />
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
            <div>{results.map((result) => <CloseRow key={result.id} result={result} />)}</div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setClosing(false)}>{t('Cancel')}</Button>
              <Button type="submit" disabled={save.isPending}>{t('Close')} {periodName(period)}</Button>
            </div>
          </form>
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

const ROWS_SHOWN = 5

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => <div className="flex min-h-control items-center gap-3 text-sm"><span className="w-28 shrink-0 text-muted-foreground">{t(label)}</span><span className="min-w-0 flex-1">{children}</span></div>

function ObjectivePanel({ objective, data, onClose, onDelete }: { objective: Objective; data: Objectives; onClose: () => void; onDelete: () => void }) {
  const { workspace } = useWorkspace()
  const save = useSave(workspace.id)
  const [search, setSearch] = useState('')
  const [allProjects, setAllProjects] = useState(false)
  const queryClient = useQueryClient()
  const change = (body: object) => {
    // the new level or parent shows at once, and the refetch after the save puts the old one back if it was refused
    queryClient.setQueryData<Objectives>(['circleai', 'planning', workspace.id, `objectives?period=${data.period}`], (old) => old && { ...old, objectives: old.objectives.map((row) => (row.id === objective.id ? { ...row, ...body } : row)) })
    save.mutate({ path: `objectives/${objective.id}`, method: 'PATCH', body })
  }
  return (
    <SidePanel label={t('Objective')} actions={<Button variant="ghost" className="ml-auto" onClick={onClose}>{t('Close panel')}</Button>}>
      {data.can_edit
        ? <Input aria-label={t('Name')} defaultValue={objective.name} onBlur={(event) => { if (event.target.value !== objective.name) change({ name: event.target.value }) }} />
        : <h2 className="text-2xl font-semibold">{objective.name}</h2>}
      <Row label="Period">{periodName(data.period)}</Row>
      <Row label={t('Owner')}>{data.can_edit ? <Choose label={t('Owner')} value={objective.owner.id} onChange={(owner_id) => change({ owner_id })} options={data.members.map((member) => [member.id, member.name ?? ''])} /> : objective.owner.name}</Row>
      <Row label="Visible to">{data.can_edit ? <Choose label={t('Visible to')} value={objective.visible} onChange={(visible) => change({ visible })} options={VISIBLE} /> : VISIBLE.find(([id]) => id === objective.visible)![1]}</Row>
      {data.can_edit ? (
        <>
          <Row label={t('Level')}><Choose label={t('Level')} value={objective.level ?? 'company'} onChange={(level) => change({ level, team_id: level === 'team' ? (data.teams ?? [])[0]?.id : null, parent_id: null })} options={LEVELS.filter((level) => level !== 'team' || (data.teams ?? []).length > 0 || objective.level === 'team').map((level): [string, string] => [level, LEVEL_NAME[level]])} /></Row>
          {objective.level === 'team' ? <Row label={t('Team')}><Choose label={t('Team')} value={objective.team_id ?? ''} onChange={(team_id) => change({ team_id })} options={(data.teams ?? []).map((team): [string, string] => [team.id, team.name])} /></Row> : null}
          {objective.level && objective.level !== 'company' ? <Row label={t('Parent')}><Choose label={t('Parent')} value={objective.parent_id ?? ''} onChange={(id) => change({ parent_id: id || null })} options={[['', t('No parent')], ...data.objectives.filter((other) => other.id !== objective.id && LEVELS.indexOf(other.level) < LEVELS.indexOf(objective.level)).map((other): [string, string] => [other.id, other.name])]} /></Row> : null}
          <Row label={t('Risk reason')}><Input aria-label={t('Risk reason')} placeholder={t('Why a child at risk is fine')} defaultValue={objective.risk_reason ?? ''} onBlur={(event) => { if (event.target.value !== (objective.risk_reason ?? '')) change({ risk_reason: event.target.value }) }} /></Row>
          <p className="pl-31 text-xs text-muted-foreground">{t('Keeps a child at risk from making this objective At risk. Its own key results still count.')}</p>
        </>
      ) : <Row label={t('Level')}>{levelName(objective, (data.teams ?? []))}</Row>}
      <h3 className="text-sm font-semibold">{t('Projects')}</h3>
      {allProjects ? <Input type="search" aria-label={t('Search projects')} placeholder={t('Search projects')} value={search} onChange={(event) => setSearch(event.target.value)} /> : null}
      {data.projects.filter((project) => (allProjects ? project.name.toLowerCase().includes(search.trim().toLowerCase()) : objective.project_ids.includes(project.id))).map((project) => (
        <label key={project.id} className="flex min-h-control items-center gap-3 text-sm">
          <Switch disabled={!data.can_edit} checked={objective.project_ids.includes(project.id)}
            onCheckedChange={(on) => change({ project_ids: on ? [...objective.project_ids, project.id] : objective.project_ids.filter((id) => id !== project.id) })} />
          {project.name}
        </label>
      ))}
      {data.projects.length > objective.project_ids.length ? <Button variant="ghost" className="self-start" onClick={() => setAllProjects(!allProjects)}>{allProjects ? t('Show fewer') : !objective.project_ids.length ? t('Link a project') : t('Show {n1} more', { n1: data.projects.length - objective.project_ids.length })}</Button> : null}
      <Comments key={objective.id} kind="objective" id={objective.id} />
      {data.can_edit ? <Button variant="ghost" className="self-start text-destructive hover:bg-danger-tint" onClick={onDelete}>{t('Delete objective')}</Button> : null}
    </SidePanel>
  )
}
