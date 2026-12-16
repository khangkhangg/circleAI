import { SectionTitle } from '../components/SectionTitle'
import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ProgressBar, StatusBadge } from '../components/labels'
import { SidePanel } from '../components/overlays'
import { Banner, Skeleton } from '../components/states'
import { QuoteIcon } from '../shell/icons'
import { shortDay } from '../inbox/words'
import { shortDate, type Feature } from '../work/work'
import { AddRow } from '../work/WorkPage'
import type { ScopeLine, useHome, useHomeAction } from './api'
import { t } from '@/features/circleai/i18n'

const lastMove = (line: ScopeLine) => line.history.findLast((change) => change.what.startsWith('Moved'))

export function scopeCounts(lines: readonly ScopeLine[]) {
  const into = lines.filter((line) => line.in_scope).length
  return t('{into} in, {n2} out', { into, n2: lines.length - into })
}

/** One list in 2 groups, each line once, with its change beside it. */
export function ScopeSection({ home, action, features, onPick }: { home: ReturnType<typeof useHome>; action: ReturnType<typeof useHomeAction>; features: readonly Feature[]; onPick: (id: string) => void }) {
  if (home.isError) return <Banner tone="error" action={<Button variant="outline" onClick={() => void home.refetch()}>{t('Try again')}</Button>}>{t('Scope did not load.')}</Banner>
  if (!home.data) return <Skeleton rows={3} />
  const { scope, can_edit: canEdit } = home.data
  const latest = scope.map((line) => ({ line, change: lastMove(line) })).filter((item) => item.change).sort((a, b) => b.change!.at.localeCompare(a.change!.at))[0]
  return (
    <section id="scope" aria-label={t('Scope')} className="flex flex-col gap-2">
      <div className="flex items-baseline gap-3"><SectionTitle>{t('Scope')}</SectionTitle><span className="text-sm text-muted-foreground">{scopeCounts(scope)}</span>{latest ? <span className="text-sm text-muted-foreground">{t('Last change')} {shortDate(latest.change!.at)}: {latest.line.title} {latest.line.in_scope ? t('moved into scope') : `moved ${latest.line.moved_to ? `to ${latest.line.moved_to}` : 'out of scope'}`}</span> : null}<Link to="scope" relative="path" className="ml-auto text-primary underline">{t('Scope and changes')}</Link></div>
      {scope.length ? null : <p className="text-muted-foreground">{t('No scope lines yet')}</p>}
      {[1, 0].map((into) => {
        const lines = scope.filter((line) => line.in_scope === into)
        return (
          <div key={into} className="flex flex-col">
            <div className="grid grid-cols-(--scope-columns) items-end gap-x-3 border-b border-border px-2 py-1">
              <h3 className="font-medium whitespace-nowrap">{into ? t('In scope') : t('Out of scope')} {lines.length}</h3>
              {into ? <><span className="text-xs text-muted-foreground">{t('Tasks done')}</span><span /><span className="text-xs text-muted-foreground max-md:hidden">{t('Change')}</span></> : null}
            </div>
            {lines.length ? null : <p className="py-2 text-muted-foreground">{into ? t('Nothing is in scope yet') : t('Nothing is ruled out yet')}</p>}
            {lines.map((line) => {
              const feature = features.find((item) => item.task.title.toLowerCase() === line.title.toLowerCase())
              const change = line.history.at(-1)
              return (
                <button key={line.id} type="button" onClick={() => onPick(line.id)} className="grid min-h-row grid-cols-(--scope-columns) items-center gap-x-3 border-b border-border px-2 text-left hover:bg-hover">
                  <span className={line.in_scope ? 'min-w-0' : 'min-w-0 text-muted-foreground'}>{line.title}</span>
                  <span>{into && feature ? <ProgressBar done={feature.done} total={feature.total} className="w-14" /> : null}</span>
                  <span>{into && feature?.badge === 'at-risk' ? <StatusBadge kind="at-risk" /> : null}</span>
                  <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground max-md:col-span-full">{change ? <>{`${line.moved_to ? t('Moved to {moved_to},', { moved_to: line.moved_to }) : change.what} ${shortDay(change.at)}`}<span className="inline-flex items-center gap-1 rounded-md border border-border bg-sunken px-2 text-xs"><QuoteIcon className="size-3" />{change.by_name}</span></> : null}</span>
                </button>
              )
            })}
            {canEdit ? <div className="border-b border-border *:ml-0"><AddRow label="Add line" onAdd={(title) => action.mutate({ path: 'scope', body: { title, in_scope: Boolean(into) } })} /></div> : null}
          </div>
        )
      })}
      {action.error ? <p role="alert" className="text-destructive">{action.error.message}</p> : null}
    </section>
  )
}

export function ScopePanel({ line, canEdit, action, onClose }: { line: ScopeLine; canEdit: boolean; action: ReturnType<typeof useHomeAction>; onClose: () => void }) {
  const [moving, setMoving] = useState(false)
  const [note, setNote] = useState('')
  const [movedTo, setMovedTo] = useState('')
  const into = line.in_scope ? 'out of' : 'into'
  return (
    <SidePanel label={t('Scope line')} className="w-full" onClose={onClose} actions={<Button variant="ghost" className="ml-auto" onClick={onClose}>{t('Close panel')}</Button>}>
      <h2 className="text-2xl font-semibold">{line.title}</h2>
      <p>{line.in_scope ? t('In scope') : `Out of scope${line.moved_to ? t(', moved to {moved_to}', { moved_to: line.moved_to }) : ''}`}</p>
      <h3 className="text-lg font-semibold">{t('History')}</h3>
      {line.history.map((change, index) => (
        <div key={index} className="text-sm">
          <p>{change.what}{change.note ? `. “${change.note}”` : ''}</p>
          <p className="text-muted-foreground">{change.by_name}, {shortDate(change.at)}</p>
        </div>
      ))}
      {canEdit && !moving ? <Button variant="outline" className="self-start" onClick={() => setMoving(true)}>{t('Move {into} scope', { into })}</Button> : null}
      {moving ? (
        <form className="flex flex-col gap-2" onSubmit={(event) => {
          event.preventDefault()
          action.mutate({ path: `scope/${line.id}/move`, body: { note, moved_to: movedTo } }, { onSuccess: () => { setMoving(false); setNote('') } })
        }}>
          <h3 className="font-semibold">{t('Move {title} {into} scope', { title: line.title, into })}</h3>
          <label className="flex flex-col gap-1">{t('Why is it moving?')}<Input value={note} onChange={(event) => setNote(event.target.value)} /></label>
          {line.in_scope ? <label className="flex flex-col gap-1">{t('Moved to')}<Input placeholder={t('Phase 2')} value={movedTo} onChange={(event) => setMovedTo(event.target.value)} /></label> : null}
          <p className="text-sm text-muted-foreground">{t('1 line, required. It is saved with your name and today\'s date.')}</p>
          <div className="flex gap-2"><Button type="submit" disabled={!note.trim() || action.isPending}>{t('Move {into} scope', { into })}</Button><Button type="button" variant="ghost" onClick={() => setMoving(false)}>{t('Cancel')}</Button></div>
        </form>
      ) : null}
    </SidePanel>
  )
}
