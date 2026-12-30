import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useCurrentUser } from '@/features/auth/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { t, tn } from '@/features/circleai/i18n'
import { CloseIcon } from '../shell/icons'
import { EmptyState, LoadFailure, PageLoading } from '../components/states'
import { usePlanning, useSave, type KeyResult, type Objectives } from './api'
import { CONFIDENCE } from './confidence'
import { myKeyResults, typedKeyResults } from './myKeyResults'
import { plain, typed } from './parseNumber'
import { popupOpen } from './popups'
import { todayIso } from './keyResultStatus'
import { amount, currentPeriod, day, periodName } from './words'

const FIRST = 10
const CARD = 'flex min-h-16 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border py-3 max-sm:flex-col max-sm:items-stretch'
const DOTS = [
  { id: 'on_track', tone: 'text-ok' },
  { id: 'at_risk', tone: 'text-warn' },
  { id: 'off_track', tone: 'text-destructive' },
] as const

/** Check-in-1440: one compact card per key result of mine, the value and how sure I am. */
function CheckInCard({ result, added, onAdded, onUndone }: {
  result: KeyResult
  added: string | null
  onAdded: (id: string, form: HTMLFormElement) => void
  onUndone: () => void
}) {
  const { workspace } = useWorkspace()
  const save = useSave(workspace.id)
  const [confidence, setConfidence] = useState('')
  const [value, setValue] = useState('')
  const [ignored, setIgnored] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const suggestion = ignored || added !== null ? null : result.suggestion
  const last = result.history?.[0]
  return (
    <form
      className={CARD}
      onSubmit={(event) => {
        event.preventDefault()
        const form = event.currentTarget
        const text = value.trim()
        if (!text || result.target === null) return
        save.mutate(
          { path: `key-results/${result.id}/check-ins`, body: { value: plain(text), date: todayIso(), confidence: confidence || undefined } },
          { onSuccess: (made) => { setValue(''); setConfidence(''); onAdded(made?.id == null ? '' : String(made.id), form) } },
        )
      }}
    >
      <div className="min-w-0 flex-1 basis-48 max-sm:basis-auto">
        <h3 className="truncate text-sm font-medium">{result.name}</h3>
        <p className="truncate text-xs text-muted-foreground">
          {last ? t('Last {value} on {n1}', { value: amount(last.value, result.unit), n1: day(last.at) }) : t('No check-in yet')}
          {result.target === null ? '' : t('. Target {target}.', { target: amount(result.target, result.unit) })}
        </p>
      </div>
      {added !== null ? (
        <>
          <span className="text-sm text-ok">{t('Added')}</span>
          {added ? (
            <Button
              type="button"
              variant="ghost"
              className="max-sm:h-row"
              disabled={save.isPending}
              onClick={() => save.mutate({ path: `check-ins/${added}`, method: 'DELETE' }, { onSuccess: () => { onUndone(); requestAnimationFrame(() => input.current?.focus()) } })}
            >{t('Undo')}</Button>
          ) : null}
        </>
      ) : result.target === null ? (
        <span className="text-sm text-muted-foreground">{t('Set a target first')}</span>
      ) : (
        <>
          <Input
            ref={input}
            name="value"
            aria-label={t('New value')}
            inputMode="decimal"
            className="w-28 h-control max-sm:h-row max-sm:w-full"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            required
          />
          <div role="group" aria-label={t('How sure are you?')} className="flex items-center">
            {DOTS.map(({ id, tone }) => (
              <button
                key={id}
                type="button"
                tabIndex={-1}
                title={CONFIDENCE[id]}
                  aria-pressed={confidence === id}
                onClick={() => setConfidence(confidence === id ? '' : id)}
                className={cn('inline-flex h-control items-center justify-center gap-1.5 px-2 max-sm:h-row', tone, confidence === id && 'bg-hover')}
              >
                <span className={cn('size-4 rounded-full border-2 border-current', confidence === id ? 'bg-current' : 'bg-transparent')} />
                  <span className="text-xs">{CONFIDENCE[id]}</span>
              </button>
            ))}
          </div>
          <Button type="submit" tabIndex={-1} className="max-sm:h-row" disabled={save.isPending}>{t('Add')}</Button>
        </>
      )}
      {suggestion ? (
        <div className="flex basis-full flex-wrap items-center gap-2 rounded-lg bg-sunken px-3 py-2 text-sm">
          <span className="text-muted-foreground">{suggestion.by}, {day(suggestion.at)}</span>
          <span className="min-w-0 flex-1">{`"${suggestion.quote}"`}</span>
          <Button type="button" variant="outline" onClick={() => setValue(typed(suggestion.value))}>{t('Use {n1}', { n1: suggestion.value })}</Button>
          <Button type="button" variant="ghost" onClick={() => setIgnored(true)}>{t('Ignore')}</Button>
        </div>
      ) : null}
    </form>
  )
}

/** C20: the same shape as the cards, 4 of them. */
export function CheckInSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label={t('Loading')} className="animate-skeleton-in">
      {[0, 1, 2, 3].map((n) => (
        <div key={n} aria-hidden className={CARD}>
          <div className="flex min-w-0 flex-1 basis-48 flex-col gap-1">
            <span className="h-5 w-48 max-w-full rounded-full bg-hover" />
            <span className="h-4 w-32 max-w-full rounded-full bg-hover" />
          </div>
          <span className="w-28 h-control max-sm:h-row max-sm:w-full rounded-md bg-hover" />
          <span className="flex items-center">
            {DOTS.map(({ id }) => <span key={id} className="inline-flex h-control w-control items-center justify-center max-sm:h-row max-sm:w-row"><span className="size-4 rounded-full bg-hover" /></span>)}
          </span>
          <span className="w-16 h-control max-sm:h-row max-sm:w-full rounded-md bg-hover" />
        </div>
      ))}
    </div>
  )
}

export function CheckInPage() {
  const { workspace } = useWorkspace()
  const me = useCurrentUser().data
  const navigate = useNavigate()
  const period = currentPeriod(new Date())
  const found = usePlanning<Objectives>(workspace.id, `objectives?period=${period}`)
  const [added, setAdded] = useState<Record<string, string>>({})
  const [all, setAll] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const ready = Boolean(found.data)
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape' && !popupOpen()) void navigate('/my-okrs') }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [navigate])
  useEffect(() => { if (ready) list.current?.querySelector<HTMLInputElement>('input[name="value"]')?.focus() }, [ready])
  if (found.isError) return <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
  if (!found.data) return <PageLoading title={t('Check-in')}><CheckInSkeleton /></PageLoading>
  const mine = typedKeyResults(myKeyResults(found.data.objectives, me?.id))
  const shown = all ? mine : mine.slice(0, FIRST)
  const groups = [...shown.reduce((map, row) => map.set(row.objective.id, [...(map.get(row.objective.id) ?? []), row]), new Map<string, typeof shown>()).values()]
  const done = mine.filter(({ result }) => added[result.id] !== undefined).length
  const next = (form: HTMLFormElement) => {
    const inputs = [...(list.current?.querySelectorAll<HTMLInputElement>('input[name="value"]') ?? [])]
    inputs[inputs.findIndex((box) => box.form === form) + 1]?.focus()
  }
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col max-sm:fixed max-sm:inset-0 max-sm:z-50 max-sm:bg-background">
      <header className="flex min-h-14 flex-wrap items-center gap-3 border-b border-border px-6">
        <Link to="/my-okrs" className="inline-flex items-center text-sm text-muted-foreground hover:underline max-sm:min-h-11">{t('My OKRs')}</Link>
        <h1 className="text-base font-semibold">{t('Check-in')}</h1>
        <span className="ml-auto text-sm tabular-nums text-muted-foreground">{t('{n1} of {n2} added', { n1: done, n2: mine.length })}</span>
        <Link to="/my-okrs" aria-label={t('Close')} className="inline-flex size-9 max-sm:size-11 items-center justify-center rounded-md hover:bg-hover sm:hidden"><CloseIcon className="size-4" /></Link>
      </header>
      <div className="flex min-h-0 flex-1 flex-wrap content-start gap-8 overflow-y-auto px-6 py-4 max-sm:pb-8">
        <div ref={list} className="flex min-w-0 flex-1 basis-96 flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            {t('Weekly check-in, {n1}', { n1: day(todayIso()) })}.{' '}
            {tn(mine.length, '{count} key result takes a typed check-in.', '{count} key results take a typed check-in.')}{' '}
            {t('Type a value and press Enter. Esc closes.')}
          </p>
          {mine.length === 0 ? <EmptyState title={t('Nothing to check in')} sentence={t('A key result you own and type by hand shows here.')} /> : null}
          {groups.map((rows) => (
            <section key={rows[0]?.objective.id} className="flex flex-col">
              <h2 className="text-sm font-semibold">{rows[0]?.objective.name}</h2>
              {rows.map(({ result }) => (
                <CheckInCard
                  key={result.id}
                  result={result}
                  added={added[result.id] ?? null}
                  onAdded={(id, form) => { next(form); setAdded((now) => ({ ...now, [result.id]: id })) }}
                  onUndone={() => setAdded((now) => Object.fromEntries(Object.entries(now).filter(([id]) => id !== result.id)))}
                />
              ))}
            </section>
          ))}
          {mine.length > shown.length ? (
            <Button type="button" variant="outline" className="self-start max-sm:h-row max-sm:w-full" onClick={() => setAll(true)}>
              {t('Show {n1} more', { n1: mine.length - shown.length })}
            </Button>
          ) : null}
        </div>
        <aside className="flex w-80 max-w-full flex-col gap-2">
          <h2 className="text-base font-semibold">{t('Last week')}</h2>
          <div className="flex flex-col gap-2 rounded-lg border border-border p-4 text-sm">
            {mine.map(({ result }) => (
              <span key={result.id} className="flex justify-between gap-3">
                <span>{result.name}</span>
                <span className="text-muted-foreground">{result.history?.[0] ? amount(result.history[0].value, result.unit) : '-'}</span>
              </span>
            ))}
            <span className="pt-1 text-xs text-muted-foreground">{periodName(period)}</span>
          </div>
        </aside>
      </div>
    </div>
  )
}
