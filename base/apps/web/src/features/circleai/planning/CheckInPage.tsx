import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useCurrentUser } from '@/features/auth/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { t, tn } from '@/features/circleai/i18n'
import { ViewSwitch } from '../components/labels'
import { CloseIcon } from '../shell/icons'
import { EmptyState, LoadFailure, PageLoading } from '../components/states'
import { usePlanning, useSave, type KeyResult, type Objectives } from './api'
import { CONFIDENCE } from './confidence'
import { popupOpen } from './popups'
import { todayIso } from './keyResultStatus'
import { amount, currentPeriod, day, periodName } from './words'

/** Check-in-1440: one form per key result of mine, with its own date and how sure I am, and last week's values beside them. */
function CheckInForm({ result, start, added, shown, onAdded }: { result: KeyResult; start: string; added: boolean; shown: boolean; onAdded: () => void }) {
  const { workspace } = useWorkspace()
  const save = useSave(workspace.id)
  const [confidence, setConfidence] = useState('')
  const [value, setValue] = useState('')
  const [ignored, setIgnored] = useState(false)
  const first = useRef<HTMLInputElement>(null)
  useEffect(() => { if (shown) first.current?.focus() }, [shown])
  const suggestion = ignored || added ? null : result.suggestion
  const today = todayIso()
  const last = result.history?.[0]
  return (
    <form
      className={cn('flex flex-col gap-3 rounded-lg border border-border p-4 max-sm:flex-1 max-sm:border-0 max-sm:p-0', !shown && 'max-sm:hidden')}
      onSubmit={(event) => {
        event.preventDefault()
        const element = event.currentTarget
        const form = new FormData(element)
        const typed = value.replace(/[$,%\s]/g, '')
        if (!typed) return
        save.mutate({ path: `key-results/${result.id}/check-ins`, body: { value: typed, date: form.get('date'), note: form.get('note'), confidence: confidence || undefined } }, { onSuccess: () => { element.reset(); setValue(''); setConfidence(''); onAdded() } })
      }}
    >
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h2 className="text-base font-semibold">{result.name}</h2>
        <span className="text-sm text-muted-foreground">{last ? t('Last {value} on {n1}', { value: amount(last.value, result.unit), n1: day(last.at) }) : t('No check-in yet')}{result.target === null ? '' : t('. Target {target}.', { target: amount(result.target, result.unit) })}</span>
        {added ? <span className="ml-auto text-sm text-ok">{t('Added')}</span> : null}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm">{t('New value')}<Input ref={first} name="value" inputMode="decimal" className="w-32 max-sm:h-11 max-sm:text-base" value={value} onChange={(event) => setValue(event.target.value)} required /></label>
        <label className="flex flex-col gap-1 text-sm">{t('Date')}<Input name="date" type="date" min={start} max={today} defaultValue={today} className="w-44 focus-within:shadow-focus max-sm:h-11 max-sm:text-base" /></label>
      </div>
      <div className="flex flex-col gap-1 text-sm">{t('How sure are you?')}<ViewSwitch fill label={t('How sure are you?')} value={confidence} onChange={setConfidence} views={(['on_track', 'at_risk', 'off_track'] as const).map((id) => ({ id, label: CONFIDENCE[id] }))} /></div>
      <label className="flex flex-col gap-1 text-sm">{t('Note, optional')}<Textarea name="note" className="max-sm:min-h-24 sm:h-9 sm:min-h-9" placeholder={t('What changed since the last check-in?')} /></label>
      {suggestion ? (
        <div className="flex flex-col gap-2 rounded-lg border border-border p-4 text-sm">
          <span className="text-muted-foreground">{suggestion.by}, {day(suggestion.at)}</span>
          <span>{`"${suggestion.quote}"`}</span>
          <span className="flex gap-3">
            <Button type="button" variant="outline" onClick={() => setValue(String(suggestion.value))}>{t('Use {n1}', { n1: suggestion.value })}</Button>
            <Button type="button" variant="ghost" onClick={() => setIgnored(true)}>{t('Ignore')}</Button>
          </span>
        </div>
      ) : null}
      <div className="max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:border-t max-sm:border-border max-sm:bg-background max-sm:p-4"><Button type="submit" className="max-sm:h-11 max-sm:w-full" disabled={save.isPending}>{t('Add check-in')}</Button></div>
    </form>
  )
}

export function CheckInPage() {
  const { workspace } = useWorkspace()
  const me = useCurrentUser().data
  const navigate = useNavigate()
  const period = currentPeriod(new Date())
  const found = usePlanning<Objectives>(workspace.id, `objectives?period=${period}`)
  const [added, setAdded] = useState<string[]>([])
  const [current, setCurrent] = useState(0)
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape' && !popupOpen()) void navigate('/my-okrs') }
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [navigate])
  if (found.isError) return <LoadFailure error={found.error as Error} onRetry={() => void found.refetch()} />
  if (!found.data) return <PageLoading title={t('Check-in')} />
  const mine = found.data.objectives.flatMap((objective) => objective.key_results).filter((result) => result.owner.id === me?.id && result.can_type)
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col max-sm:fixed max-sm:inset-0 max-sm:z-50 max-sm:bg-background">
      <header className="flex min-h-header flex-wrap items-center gap-3 border-b border-border px-6">
        <Link to="/my-okrs" className="text-sm text-muted-foreground hover:underline">{t('My OKRs')}</Link>
        <h1 className="text-base font-semibold">{t('Check-in')}</h1>
        <span className="text-sm text-muted-foreground sm:hidden">{t('{n1} of {n2}', { n1: Math.min(current + 1, mine.length), n2: mine.length })}</span>
        <span className="ml-auto text-sm text-muted-foreground max-sm:hidden">{t('{n1} of {n2} added', { n1: added.length, n2: mine.length })}</span>
        <Link to="/my-okrs" aria-label={t('Close')} className="ml-auto inline-flex size-9 max-sm:size-11 items-center justify-center rounded-md hover:bg-hover sm:hidden"><CloseIcon className="size-4" /></Link>
      </header>
      <div className="flex min-h-0 flex-1 flex-wrap content-start gap-8 overflow-y-auto px-6 py-4 max-sm:pb-28">
        <div className="flex min-w-0 flex-1 basis-96 flex-col gap-4">
          <p className="text-sm text-muted-foreground">{t('Weekly check-in, {n1}', { n1: day(todayIso()) })}. {tn(mine.length, '{count} key result is yours.', '{count} key results are yours.')} {t('Each has its own Add check-in button. Esc closes.')}</p>
          {mine.length === 0 ? <EmptyState title={t('Nothing to check in')} sentence={t('A key result you own and type by hand shows here.')} /> : null}
          {mine.map((result) => <CheckInForm key={result.id} result={result} start={found.data.start} added={added.includes(result.id)} shown={mine[Math.min(current, mine.length - 1)]?.id === result.id} onAdded={() => { setAdded((now) => [...now, result.id]); setCurrent((now) => now + 1) }} />)}
        </div>
        <aside className="flex w-80 max-w-full flex-col gap-2">
          <h2 className="text-base font-semibold">{t('Last week')}</h2>
          <div className="flex flex-col gap-2 rounded-lg border border-border p-4 text-sm">
            {mine.map((result) => <span key={result.id} className="flex justify-between gap-3"><span>{result.name}</span><span className="text-muted-foreground">{result.history?.[0] ? amount(result.history[0].value, result.unit) : '-'}</span></span>)}
            <span className="pt-1 text-xs text-muted-foreground">{periodName(period)}</span>
          </div>
        </aside>
      </div>
    </div>
  )
}
