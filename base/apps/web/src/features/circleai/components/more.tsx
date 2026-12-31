import { useState, type DragEvent, type ReactNode } from 'react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { focusRing } from '../shell/Sidebar'
import { CheckIcon, PlayIcon, ServerIcon, UploadIcon, WarnIcon } from '../shell/icons'
import { Avatar, ProgressBar } from './labels'
import { t } from '@/features/circleai/i18n'

/** C56: 1 value for 1 field, under that field. */
export function SuggestionLine({ children, action, onTake, source, onSource, ai, buttonClass }: { children: ReactNode; action: string; onTake?: () => void; source?: string; onSource?: () => void; ai?: boolean; buttonClass?: string }) {
  return (
    <div className="flex w-full flex-col gap-1 border-l-2 border-control-edge bg-sunken p-3 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <span className="min-w-48 flex-1">{ai ? <span className="mr-1 rounded-md border border-control-edge px-1.5 text-2xs font-medium text-muted-foreground">{t('AI suggests')}</span> : null}{children}</span>
        <Button variant="outline" onClick={onTake} className={buttonClass}>{action}</Button>
      </div>
      {source ? <p className="text-muted-foreground">{t('From')} <Button variant="link" className="h-auto min-w-0 border-0 px-0 text-sm" onClick={onSource}>{source}</Button></p> : null}
    </div>
  )
}

export type SpeakerState =
  | { kind: 'open'; people: string[]; suggested?: string; hint?: string; me?: boolean }
  | { kind: 'named'; name: string; note?: string; change?: boolean }
  | { kind: 'outside'; value: string; note?: string }

/** C33: 1 tap per voice (D51). */
export function SpeakerField({ label, at, sample, state, playing, onPlay, onPick, onMe, onOutside, onChange }: { label: string; at?: string; sample?: string; state: SpeakerState; playing?: boolean; onPlay?: () => void; onPick?: (name: string) => void; onMe?: () => void; onOutside?: (name: string) => void; onChange?: () => void }) {
  const [other, setOther] = useState(false)
  return (
    <div role="group" aria-label={t(label)} className="flex w-full flex-wrap items-center gap-3 border-b border-border px-3 py-2">
      <span className="w-20 shrink-0 font-medium">{t(label)}</span>
      {sample ? <span className="min-w-60 flex-1"><span className="text-sm text-muted-foreground tabular-nums">{at}</span> "{sample}"</span> : null}
      <span className="ml-auto flex flex-wrap items-center justify-end gap-2">
        {state.kind === 'named' ? (
          <><Avatar name={state.name} />{state.name}{state.note ? <span className="text-sm text-muted-foreground">{state.note}</span> : null}{state.change ? <Button variant="ghost" onClick={onChange}>{t('Change names')}</Button> : null}</>
        ) : null}
        {state.kind === 'outside' || (other && state.kind === 'open') ? (
          <><Input aria-label={t('Name of the speaker')} autoFocus={other} onBlur={(event) => { if (event.currentTarget.value.trim()) onOutside?.(event.currentTarget.value.trim()) }} className="w-52" defaultValue={state.kind === 'outside' ? state.value : ''} onKeyDown={(event) => { if (event.key === 'Enter' && event.currentTarget.value.trim()) onOutside?.(event.currentTarget.value.trim()) }} />{state.kind === 'outside' && state.note ? <span className="text-sm text-muted-foreground">{state.note}</span> : null}</>
        ) : state.kind === 'open' ? (
          <>
            {state.hint ? <span className="text-sm text-muted-foreground">{state.hint}</span> : null}
            {onPlay ? <Button variant="outline" aria-pressed={playing} onClick={onPlay}>{playing ? null : <PlayIcon />}{playing ? t('Pause') : t('Play sample')}</Button> : null}
            {state.me ? <Button variant="outline" onClick={onMe}>{t('This is me')}</Button> : null}
            {state.people.map((name) => <Button key={name} variant="outline" aria-pressed={name === state.suggested} onClick={() => onPick?.(name)} className={name === state.suggested ? 'border-foreground' : 'text-muted-foreground'}>{name === state.suggested ? <CheckIcon /> : null}{name.split(' ')[0]}</Button>)}
            <Button variant="outline" className="text-muted-foreground" onClick={() => setOther(true)}>{t('Someone else')}</Button>
          </>
        ) : null}
      </span>
    </div>
  )
}

/** C34: the dashed border is the only dashed line in the system. */
export function UploadArea({ onFile, over, className, file, percent, error, onCancel, onRetry }: { onFile?: (file: File) => void; over?: boolean; className?: string; file?: string; percent?: number; error?: string; onCancel?: () => void; onRetry?: () => void }) {
  const [dragging, setDragging] = useState(false)
  if (file) {
    return (
      <div className="flex w-full flex-col items-start gap-2">
        <span>{file}</span>
        {error ? <span className="flex min-h-control w-full flex-wrap items-center gap-2"><span role="alert" className="flex items-center gap-2 text-destructive"><WarnIcon />{error}</span><Button variant="outline" onClick={onRetry}>{t('Try again')}</Button></span> : (
          <span className="flex min-h-control items-center gap-3"><ProgressBar done={percent ?? 0} total={100} count={false} className="w-60" /><span className="tabular-nums">{percent ?? 0}%</span><Button variant="ghost" onClick={onCancel}>{t('Cancel')}</Button></span>
        )}
      </div>
    )
  }
  const drop = (event: DragEvent) => { event.preventDefault(); setDragging(false); const dropped = event.dataTransfer.files[0]; if (dropped) onFile?.(dropped) }
  return (
    <label onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={drop}
      className={cn('flex w-full cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-control-edge p-8 text-center has-focus-visible:shadow-focus', over || dragging ? 'border-primary bg-selected' : 'bg-surface', className)}>
      <UploadIcon />
      <span className="font-medium">{t('Choose a recording')}</span>
      <span className="text-muted-foreground">{t('Or drop a file here. Audio or video, from any phone or watch recorder.')}</span>
      <input type="file" accept="audio/*,video/*" className="sr-only" onChange={(event) => { const picked = event.target.files?.[0]; if (picked) onFile?.(picked) }} />
    </label>
  )
}

/** D239: a value shown once, in a box, with a Copy button. */
export function CopyBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-1">
      <div className="flex items-center justify-between"><span className="font-medium">{t(label)}</span><Button variant="outline" onClick={() => void navigator.clipboard?.writeText(value)}>{t('Copy')}</Button></div>
      <code className="rounded-md border border-border bg-sunken p-3 font-mono text-xs">{value}</code>
    </div>
  )
}

export type MemoryState = 'ok' | 'reading' | 'behind' | 'names' | 'failed' | 'rebuilding' | 'off'

/** C60: the words carry the state. */
export function MemoryLine({ state, title, note, detail, onOpen, className }: { state: MemoryState; title: string; note?: string; detail?: string; onOpen?: () => void; className?: string }) {
  const Icon = state === 'behind' || state === 'names' || state === 'failed' ? WarnIcon : ServerIcon
  const inner = <><Icon className={state === 'failed' ? 'text-destructive' : Icon === WarnIcon ? 'text-warn' : 'text-muted-foreground'} /><span className="font-medium">{title}</span>{note ? <span>{note}</span> : null}<span className="min-w-48 flex-1 text-muted-foreground">{detail}</span></>
  if (!onOpen) return <p className={cn('flex min-h-control items-center gap-2 text-sm', className)}>{inner}</p>
  return <button type="button" onClick={onOpen} className={cn('flex min-h-control items-center gap-2 rounded-md px-1 text-sm hover:bg-hover', focusRing, className)}>{inner}</button>
}

/** C61: a 24 px number at the end of its sentence. */
export function SourceChip({ n, open, locked, onClick, className }: { n: number; open?: boolean; locked?: boolean; onClick?: () => void; className?: string }) {
  return <button type="button" aria-label={`${locked ? t('Private source') : t('Source')} ${n}`} aria-expanded={open} onClick={onClick} className={cn('ml-1 inline-flex size-6 items-center justify-center rounded-md border text-xs font-medium touch:size-control', focusRing, open ? 'border-primary bg-selected' : 'border-control-edge', className)}>{locked ? '○ ' : ''}{n}</button>
}

export interface Sentence { text: string; sources?: number[] }

/** C62: the badge line, then sentences with source chips. No blinking cursor. */
export function Answer({ badge = t('Answer by AI'), line, sentences, action, note }: { badge?: string; line: string; sentences: Sentence[]; action?: { label: string; onClick?: () => void }; note?: string }) {
  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-2">
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"><span className="rounded-md border border-control-edge px-1.5 text-2xs font-medium">{badge}</span>{line}{action ? <Button variant="outline" onClick={action.onClick}>{t(action.label)}</Button> : null}</p>
      {sentences.map((sentence) => <p key={sentence.text} className="text-lg">{sentence.text}{sentence.sources?.map((n) => <SourceChip key={n} n={n} />)}</p>)}
      {note ? <p className="text-muted-foreground">{note}</p> : null}
    </div>
  )
}

/** C63: with the AI off the form is not drawn. */
export function AskInput({ placeholder, scope, audience, onAsk, onType, initial, disabled, extra }: { placeholder: string; scope: string; audience?: string; onAsk?: (question: string) => void; /** Called on every edit, for a box that keeps its text in the address. */ onType?: (value: string) => void; initial?: string; disabled?: boolean; extra?: ReactNode }) {
  return (
    <form className="flex w-full max-w-2xl flex-col gap-2 rounded-lg border border-control-edge bg-surface p-2 has-[textarea:focus-visible]:shadow-focus" onSubmit={(event) => { event.preventDefault(); onAsk?.(String(new FormData(event.currentTarget).get('q') ?? '')) }}>
      <textarea name="q" defaultValue={initial} onChange={onType ? (event) => onType(event.target.value) : undefined} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }} aria-label={placeholder} placeholder={placeholder} rows={2} maxLength={1000} className="resize-none bg-transparent p-1 text-lg outline-none" />
      <div className="flex items-center gap-3 text-sm text-muted-foreground"><span>{t('In: {scope}', { scope })}</span>{audience ? <span>{t('For: {audience}', { audience })}</span> : null}<span className="ml-auto text-xs">{t('Up to 1000 characters')}</span>{extra}<span className="hidden text-xs sm:inline">{t('Enter to send, Shift+Enter for a new line')}</span><Button type="submit" disabled={disabled}>{t('Ask')}</Button></div>
    </form>
  )
}

/** C64: a folded row that lists what was searched, read and used. */
export function HowMade({ summary, rows, open, className }: { summary: string; rows: [string, string][]; open?: boolean; className?: string }) {
  return (
    <details open={open} className={cn('w-full max-w-2xl border-b border-border text-sm', className)}>
      <summary className={cn('min-h-row cursor-pointer rounded-md py-2 hover:bg-hover', focusRing)}><span className="font-medium">{t('How this was made')}</span> <span className="text-muted-foreground">{summary}</span></summary>
      <dl>{rows.map(([term, value]) => <div key={term} className="flex gap-4 border-t border-border py-2"><dt className="w-24 shrink-0 text-muted-foreground">{term}</dt><dd>{value}</dd></div>)}</dl>
    </details>
  )
}
