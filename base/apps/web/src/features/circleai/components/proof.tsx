import type { ReactNode } from 'react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { focusRing } from '../shell/Sidebar'
import { DoneIcon, LockIcon, PauseIcon, PlayIcon, ProgressIcon, QuoteIcon, TodoIcon, UndoIcon, WarnIcon } from '../shell/icons'
import { Avatar, ProgressBar, StatusBadge } from './labels'
import { t } from '@/features/circleai/i18n'

export interface Quote { text: string; speaker: string; said: string; meeting?: string }

/** C15: the words that were said, who and when, and the clip. A voice with no name gets `sample`. */
export function ProofBlock({ quote, onPlay, onUndo, onRestore, onOpen, note, playing, played, playClass, clip = true, sample, plainMeeting }: { quote: Quote; onPlay?: () => void; onUndo?: () => void; onRestore?: () => void; onOpen?: () => void; note?: ReactNode; playing?: boolean; played?: number; playClass?: string; clip?: boolean; sample?: { onThisIsMe?: () => void }; plainMeeting?: boolean }) {
  return (
    <figure className="flex flex-col gap-2 border-l-2 border-control-edge bg-sunken p-3">
      <blockquote className="text-lg">"{quote.text}"</blockquote>
      <figcaption className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        {sample ? null : <Avatar name={quote.speaker} />}<span className="text-foreground">{quote.speaker}</span><span className="tabular-nums">{quote.said}</span>
        {!quote.meeting ? null : plainMeeting ? <span>{quote.meeting}</span> : <Button variant="link" className="h-auto min-w-0 border-0 px-0 text-sm" onClick={onOpen}>{quote.meeting}</Button>}
      </figcaption>
      <div className="flex gap-2">
        {clip ? <Button variant="outline" onClick={onPlay} className={playClass}>{playing ? <><PauseIcon />{t('Pause')}</> : <><PlayIcon />{sample ? t('Play sample') : t('Play 10 seconds')}</>}</Button> : null}
        {sample ? <Button variant="outline" onClick={sample.onThisIsMe}>{t('This is me')}</Button> : null}
        {onUndo ? <Button variant="ghost" onClick={onUndo}><UndoIcon />{t('Undo')}</Button> : null}
        {onRestore ? <Button variant="ghost" onClick={onRestore}>{t('Restore')}</Button> : null}
      </div>
      {note ? <p className="text-sm text-muted-foreground">{note}</p> : null}
      {playing ? <span className="flex items-center gap-2 text-sm tabular-nums"><ProgressBar done={played ?? 4} total={10} count={false} className="w-40" />{played ?? 4} {t('of 10 seconds')}</span> : null}
    </figure>
  )
}

/** A private 1:1 shows an outside reader where it came from and nothing else. */
export function PrivateSource({ label = 'From a private 1:1' }: { label?: string }) {
  return <p className="flex items-center gap-2 text-muted-foreground"><LockIcon />{t(label)}</p>
}

/** C15 short form, used in rows. */
export function QuoteChip({ who, at, text, onClick, playing, className }: { who: string; at: string; text: string; onClick?: () => void; playing?: boolean; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={playing} className={cn(playing && 'bg-selected', 'inline-flex max-w-full items-center gap-1 rounded-md border border-border bg-sunken px-2 text-xs text-muted-foreground hover:bg-hover touch:min-h-control', focusRing, className)}>
      <QuoteIcon className="size-3" /><span className="truncate">{who}, {at}: "{text}"</span>
    </button>
  )
}

/** C16: 1 change that waits for a person. The actions are always visible. */
export function ProposalRow({ title, quote, onAccept, onEdit, onDecline, primary, loading, error, waitingFor, result, onUndo, className, actions = true }: { title: string; quote: { who: string; at: string; text: string }; onAccept?: () => void; onEdit?: () => void; onDecline?: () => void; primary?: boolean; loading?: boolean; error?: string; waitingFor?: string; result?: string; onUndo?: () => void; className?: string; actions?: boolean }) {
  if (result) return <div className="flex min-h-row w-full items-center justify-between border-b border-border px-2"><span>{result}</span><Button variant="ghost" onClick={onUndo}><UndoIcon />{t('Undo')}</Button></div>
  return (
    <div className="flex w-full items-center gap-4 border-b border-border px-2 py-2">
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className="flex items-center gap-2 font-medium">{title}<StatusBadge kind="proposed" /></span>
        <QuoteChip {...quote} />
        {error ? <span className="flex items-center gap-1 text-sm text-destructive"><WarnIcon />{error}</span> : null}
      </div>
      {waitingFor ? <span className="text-sm text-muted-foreground">{t('Waiting for {waitingFor}', { waitingFor })}</span> : actions ? (
        <span className="flex gap-2">
          <Button variant={primary ? 'default' : 'outline'} onClick={onAccept} disabled={loading} className={cn('min-w-32', className)}>{loading ? t('Accepting...') : t('Accept change')}</Button>
          <Button variant="outline" onClick={onEdit}>{t('Edit')}</Button>
          <Button variant="ghost" onClick={onDecline}>{t('Decline')}</Button>
        </span>
      ) : null}
    </div>
  )
}

/** C32: the speaker name shows only when the speaker changes. */
export function TranscriptLine({ speaker, at, text, onPlay, playing, backs, className, timeClass, children }: { speaker?: ReactNode; at: string; text: string; onPlay?: () => void; playing?: boolean; backs?: boolean; className?: string; timeClass?: string; children?: ReactNode }) {
  return (
    <div className={cn('flex w-full items-baseline gap-4 py-1', backs && 'border-l-2 border-control-edge pl-2', playing && 'bg-selected', className)}>
      <div className="min-w-0 flex-1">{speaker ? <div className="text-sm text-muted-foreground">{speaker}</div> : null}<p className="text-lg">{text}</p>{onPlay ? <Button variant="ghost" className="-ml-2 text-muted-foreground touch:min-h-control touch:min-w-control" aria-label={t('Play from {at}: {who}', { at, who: typeof speaker === 'string' ? speaker : text.slice(0, 40) })} onClick={onPlay}><PlayIcon /><span className="tabular-nums">{at}</span></Button> : <span className={cn('text-sm text-muted-foreground tabular-nums', timeClass)}>{at}</span>}</div>
      {children}
    </div>
  )
}

export type StepState = 'done' | 'running' | 'waiting' | 'failed'
const STEP_ICON = { done: DoneIcon, running: ProgressIcon, waiting: TodoIcon, failed: WarnIcon }

/** C38: 3 named steps, each an icon and words. */
export function ProcessingSteps({ states }: { states: [StepState, StepState, StepState] }) {
  return (
    <ol aria-label={t('Progress')} className="flex flex-wrap gap-6">
      {['Writing the transcript', 'Finding tasks and decisions', 'Waits for speaker check'].map((label, index) => {
        const Icon = STEP_ICON[states[index]]
        return <li key={label} data-state={states[index]} className={cn('flex items-center gap-2', states[index] === 'failed' && 'text-destructive')}><Icon />{t(label)}</li>
      })}
    </ol>
  )
}

/** D238: a task or decision that breaks a rule says which one. */
export function ConflictCard({ rule, kind, onOpen, onKeep }: { rule: string; kind: string; onOpen?: () => void; onKeep?: (reason: string) => void }) {
  return (
    <form className="flex w-80 flex-col gap-2 rounded-md border border-destructive p-2 text-sm" onSubmit={(event) => { event.preventDefault(); onKeep?.(String(new FormData(event.currentTarget).get('reason') ?? '')) }}>
      <p className="flex gap-2 font-medium text-destructive"><WarnIcon />{t('Conflicts with:')} {rule}</p>
      <p className="text-muted-foreground">{t('{kind}. The AI will not apply a change that breaks it.', { kind })}</p>
      <label className="flex flex-col gap-1">{t('Reason to keep it')}<Input name="reason" /></label>
      <div className="flex gap-2"><Button variant="outline" onClick={onOpen}>{t('Open rule')}</Button><Button variant="outline" type="submit">{t('Keep anyway')}</Button></div>
    </form>
  )
}

/** D238 and D239: what an AI or a connection proposes, with the reason. */
export function ProposedBlock({ title, lines, link, onOpen }: { title: string; lines: string[]; link?: string; onOpen?: () => void }) {
  return (
    <div className="flex w-80 flex-col gap-1 border-l-2 border-control-edge bg-sunken p-3 text-sm">
      <span className="font-medium">{title}</span>
      {lines.map((line) => <span key={line} className="text-muted-foreground">{line}</span>)}
      {link ? <Button variant="link" className="h-auto justify-start border-0 px-0 text-sm" onClick={onOpen}>{link}</Button> : null}
    </div>
  )
}
