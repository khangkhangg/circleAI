import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { t } from '@/features/circleai/i18n'
import { MinusIcon, PlusIcon } from '../shell/icons'
import type { KeyResult } from './api'
import { CONFIDENCE } from './confidence'
import { parseNumber } from './parseNumber'
import { amount } from './words'

const DOTS = [
  { id: 'on_track', tone: 'text-ok' },
  { id: 'at_risk', tone: 'text-warn' },
  { id: 'off_track', tone: 'text-destructive' },
] as const

/** The quick check-in of My OKRs: opens in the row on desktop, as a bottom sheet below 640 px. */
export function InlineCheckIn({ result, objective, onSave, onClose }: {
  result: KeyResult
  objective: string
  onSave: (value: string, note: string, confidence: string) => void
  onClose: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState(result.actual === null ? '' : String(result.actual))
  const [note, setNote] = useState('')
  const [confidence, setConfidence] = useState<string>(result.confidence ?? '')
  const [bad, setBad] = useState(false)
  const number = parseNumber(value)
  const percent = number === null || result.target === null || result.target === result.start ? null
    : Math.round(((number - result.start) / (result.target - result.start)) * 100)
  const step = (by: number) => { setBad(false); setValue(String((number ?? 0) + by)) }

  useEffect(() => input.current?.focus(), [])

  return (
    <>
      <div aria-hidden className="fixed inset-0 z-40 hidden bg-black/40 max-sm:block" onClick={onClose} />
      <form
        aria-label={t('Check in on {name}', { name: result.name })}
        noValidate
        className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4 max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-50 max-sm:rounded-b-none max-sm:pb-6"
        onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); onClose() } }}
        onSubmit={(event) => {
          event.preventDefault()
          if (number === null) { setBad(true); input.current?.focus(); return }
          onSave(value, note.trim(), confidence)
        }}
      >
        <span aria-hidden className="mx-auto hidden h-1 w-10 rounded-full bg-border max-sm:block" />
        <div className="text-sm">
          <span className="font-medium">{result.name}</span>
          <span className="text-muted-foreground">{` ${objective}`}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label htmlFor={`value-${result.id}`} className="text-muted-foreground">
            {result.actual === null ? t('New value') : t('New value, was {value}', { value: amount(result.actual, result.unit) })}
          </label>
          <div className="flex items-center gap-1">
            <Button type="button" variant="outline" size="icon" aria-label={t('Less')} className="touch:size-11" onClick={() => step(-1)}><MinusIcon className="size-4" /></Button>
            <Input
              id={`value-${result.id}`} ref={input} inputMode="decimal" value={value} aria-invalid={bad}
              aria-describedby={bad ? `bad-${result.id}` : undefined}
              onChange={(event) => { setBad(false); setValue(event.target.value) }}
              className={cn('h-control w-32 text-base tabular-nums', bad && 'border-destructive')}
            />
            <Button type="button" variant="outline" size="icon" aria-label={t('More')} className="touch:size-11" onClick={() => step(1)}><PlusIcon className="size-4" /></Button>
          </div>
          {result.target === null ? null : (
            <span className="text-muted-foreground">
              {t('of {target} = {percent}', { target: amount(result.target, result.unit), percent: percent === null ? '?' : `${percent}%` })}
            </span>
          )}
        </div>
        {bad ? (
          <p id={`bad-${result.id}`} role="alert" className="rounded-md border border-destructive px-3 py-2 text-sm text-destructive">
            {t('Enter a number, for example {example}.', { example: String(result.target ?? 100) })}
          </p>
        ) : null}
        <div role="group" aria-label={t('How sure are you?')} className="flex flex-wrap items-center gap-2">
          {DOTS.map(({ id, tone }) => (
            <button
              key={id} type="button" aria-pressed={confidence === id}
              onClick={() => setConfidence(confidence === id ? '' : id)}
              className={cn('inline-flex h-control min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md border border-border px-2 text-sm touch:min-h-11', tone, confidence === id && 'bg-hover')}
            >
              <span className={cn('size-4 rounded-full border-2 border-current', confidence === id ? 'bg-current' : 'bg-transparent')} />
              <span className="text-xs text-foreground">{CONFIDENCE[id]}</span>
            </button>
          ))}
        </div>
        <Input
          value={note} onChange={(event) => setNote(event.target.value)} aria-label={t('Comment, optional')}
          placeholder={t('What changed since the last check-in?')} className="h-control text-base"
        />
        <div className="flex gap-2">
          <Button type="submit" className="touch:min-h-11 max-sm:flex-1">{t('Save check-in')}</Button>
          <Button type="button" variant="ghost" className="touch:min-h-11" onClick={onClose}>{t('Cancel')}</Button>
        </div>
      </form>
    </>
  )
}
