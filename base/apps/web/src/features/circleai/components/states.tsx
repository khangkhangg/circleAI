import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { LockIcon, PauseIcon, ServerIcon, StopIcon, WarnIcon } from '../shell/icons'
import { focusRing, PRIVACY } from '../shell/Sidebar'
import { PageTitle } from './PageTitle'
import { plainFailure } from './failure'
import { ProgressBar } from './labels'
import { t } from '@/features/circleai/i18n'

/** A list that is still loading keeps the places of its filter bar and table header, so the rows do not jump when it arrives. */
export function ListSkeleton({ rows = 8, className, bar }: { rows?: number; className?: string; bar?: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={t('Loading')} className={cn('flex flex-col', className)}>
      <div aria-hidden className={bar}><div className="h-control" /></div>
      <div>
        <div aria-hidden className="h-row border-b border-border" />
        <Skeleton rows={rows} />
      </div>
    </div>
  )
}

/** C22: 6 still rows, then after 10 seconds the slow state with Try again. */
export function Skeleton({ rows = 6, onRetry, after = 10_000 }: { rows?: number; onRetry?: () => void; after?: number }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!onRetry) return
    const timer = setTimeout(() => setSlow(true), after)
    return () => clearTimeout(timer)
  }, [onRetry, after])
  if (slow) return <EmptyState title={t('This is taking longer than usual.')} action={<Button onClick={onRetry}>{t('Try again')}</Button>} />
  return (
    <ul aria-label={t('Loading')} className="w-full animate-skeleton-in">
      {Array.from({ length: rows }, (_, row) => (
        <li key={row} className="flex h-row items-center gap-3 border-b border-border px-3"><span className="size-4 rounded-full bg-hover" /><span className="h-2 w-full max-w-md rounded-full bg-hover" /></li>
      ))}
    </ul>
  )
}

export function Banner({ tone, children, action }: { tone: 'error' | 'warning' | 'note'; children: ReactNode; action?: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex min-h-9 w-full shrink-0 items-center gap-2 border-b border-border px-6 py-1', tone === 'error' ? 'bg-danger-tint' : tone === 'warning' ? 'bg-warn-tint' : 'bg-sunken')}>
      {tone === 'note' ? <span className="size-2.5 rounded-full bg-muted-foreground" /> : <WarnIcon className={tone === 'error' ? 'text-destructive' : 'text-warn'} />}
      <span className="min-w-0 flex-1">{children}</span>
      {action}
    </div>
  )
}

/** Three task rows, the first one ticked: a picture for a list with nothing in it. */
function TaskArt() {
  return (
    <svg aria-hidden viewBox="0 0 96 64" className="h-16 w-24 text-control-edge">
      {[8, 26, 44].map((y, row) => (
        <g key={y}>
          <circle cx="12" cy={y + 6} r="5" fill={row ? 'none' : 'currentColor'} stroke="currentColor" strokeWidth="2" />
          <rect x="24" y={y + 2} width={row === 1 ? 52 : 64} height="8" rx="4" fill="currentColor" className="opacity-40" />
        </g>
      ))}
    </svg>
  )
}

export function EmptyState({ title, sentence, action, locked, art, hint }: { title: string; sentence?: string; action?: ReactNode; locked?: boolean; art?: boolean; hint?: string }) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 px-4 py-12 text-center">
      {locked ? <LockIcon className="text-muted-foreground" /> : null}
      {art ? <TaskArt /> : null}
      <h2 className="text-xl font-semibold">{title}</h2>
      {sentence ? <p className="text-muted-foreground">{sentence}</p> : null}
      {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
      {action}
    </div>
  )
}

const METER = [8, 12, 15, 10, 6]
/** C37: 5 bars that follow the sound, grey after silence. */
export function LevelMeter({ silent }: { silent?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg aria-label={silent ? t('No sound') : t('Sound')} role="img" viewBox="0 0 28 16" className={cn('h-4 w-7', silent ? 'fill-control-edge' : 'fill-foreground')}>
        {METER.map((height, bar) => <rect key={bar} x={bar * 6} y={16 - (silent ? 4 : height)} width="4" height={silent ? 4 : height} />)}
      </svg>
      {silent ? <span className="inline-flex items-center gap-1 text-sm font-medium text-warn"><WarnIcon />{t('No sound')}</span> : null}
    </span>
  )
}

export type RecordingState = 'recording' | 'paused' | 'uploading' | 'processing' | 'lost' | 'stopped'

/** C17: 56 px, above the page header while a recording runs. */
export function RecordingBar({ state, time, title, percent = 0, eta, onPause, onStop, onOpen, stopClass, meters = { you: false, call: false }, note }: { state: RecordingState; time?: string; title?: string; percent?: number; eta?: string; onPause?: () => void; onStop?: () => void; onOpen?: () => void; stopClass?: string; meters?: { you: boolean; call?: boolean }; note?: string }) {
  const live = state === 'recording' || state === 'paused'
  return (
    <div className={cn('flex min-h-header w-full items-center gap-3 border-b border-border px-6 max-md:flex-wrap max-md:justify-center max-md:border-0', state === 'recording' || state === 'lost' ? 'bg-danger-tint' : 'bg-sunken')}>
      {live ? <><span className={cn('size-2.5 rounded-full border-2 border-destructive', state === 'recording' && 'bg-destructive')} /><span className="font-medium">{state === 'recording' ? t('Recording') : t('Paused')}</span><span className="tabular-nums">{time}</span>
        <Button variant="outline" onClick={onPause}>{state === 'recording' ? <><PauseIcon />{t('Pause')}</> : t('Resume')}</Button></> : null}
      {state === 'uploading' ? <><span className="font-medium">{t('Saving {percent}%', { percent })}</span><ProgressBar done={percent} total={100} count={false} className="w-60" /></> : null}
      {state === 'processing' ? <span>{t('Working on your notes. {eta}', { eta })}</span> : null}
      {state === 'lost' ? <><WarnIcon className="text-destructive" /><span className="flex-1">{t('Microphone stopped at {time}. The part before is saved.', { time })}</span><Button variant="outline" onClick={onPause}>{t('Resume')}</Button></> : null}
      {state === 'stopped' ? <><span className="font-medium">{t('Stopped at {time}', { time })}</span><Button variant="outline" onClick={onPause}>{t('Resume')}</Button></> : null}
      {title && state !== 'processing' ? <span className="truncate text-muted-foreground">{title}</span> : null}
      {state === 'recording' ? <><span className="text-sm">{t('You')}</span><LevelMeter silent={meters.you} />{meters.call === undefined ? null : <><span className="text-sm">{t('Call')}</span><LevelMeter silent={meters.call} /></>}</> : null}
      {note ? <span role="status" className="text-sm text-warn">{note}</span> : null}
      {live ? <Button variant="outline" onClick={onStop} className={cn('ml-auto', stopClass)}><StopIcon />{t('Stop and save')}</Button> : null}
      {state === 'processing' ? <Button variant="link" className="ml-auto h-auto border-0 px-0" onClick={onOpen}>{t('Open note')}</Button> : null}
    </div>
  )
}

/** C18: every role sees it. */
export function PrivacyLine({ text = PRIVACY, warning, className }: { text?: string; warning?: boolean; className?: string }) {
  return (
    <p tabIndex={0} className={cn('flex min-h-control items-center gap-2 rounded-md px-3 py-1 text-sm', warning ? 'bg-warn-tint text-warn' : 'text-muted-foreground', focusRing, className)}>
      {warning ? <WarnIcon /> : <ServerIcon />}<span>{t(text)}</span>
    </p>
  )
}

/** C51: while a page loads, its title is already there and the skeleton has rows like the page. */
export function PageLoading({ title, rows = 6, children }: { title: string; rows?: number; children?: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 p-6">
      <PageTitle>{title}</PageTitle>
      {children ?? <Skeleton rows={rows} />}
    </div>
  )
}

/** A page that did not load: one plain sentence, and Try again unless the server refused (403), where a retry cannot help. */
export function LoadFailure({ error, onRetry, lead }: { error: Error; onRetry: () => void; lead?: string }) {
  const refused = (error as { status?: number }).status === 403
  const sentence = refused ? t('You do not have permission to see this.') : Number((error as { status?: number }).status) >= 500 ? t('The server could not load this page. Try again.') : plainFailure(error)
  return <Banner tone="error" action={refused ? undefined : <Button variant="outline" onClick={onRetry}>{t('Try again')}</Button>}>{lead ? `${lead} ` : ''}{sentence}</Banner>
}

/** A project that is gone or hidden answers 404, so its pages show this one plain page. */
export const isMissing = (error: unknown) => (error as { status?: number } | null)?.status === 404

export function MissingProject() {
  return (
    <EmptyState
      locked
      title={t('This project does not exist or you cannot see it')}
      action={<Button variant="outline" render={<Link to="/projects" />} nativeButton={false}>{t('Projects')}</Button>}
    />
  )
}
