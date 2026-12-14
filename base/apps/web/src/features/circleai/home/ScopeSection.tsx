import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatusBadge } from '../components/labels'
import { SidePanel } from '../components/overlays'
import { Banner, Skeleton } from '../components/states'
import { shortDate, type Feature } from '../work/work'
import { AddRow } from '../work/WorkPage'
import type { ScopeLine, useHome, useHomeAction } from './api'

const lastMove = (line: ScopeLine) => line.history.findLast((change) => change.what.startsWith('Moved'))

export function scopeCounts(lines: readonly ScopeLine[]) {
  const into = lines.filter((line) => line.in_scope).length
  return `${into} in, ${lines.length - into} out`
}

/** One list in 2 groups, each line once, with its change beside it. */
export function ScopeSection({ home, action, features, onPick }: { home: ReturnType<typeof useHome>; action: ReturnType<typeof useHomeAction>; features: readonly Feature[]; onPick: (id: string) => void }) {
  if (home.isError) return <Banner tone="error" action={<Button variant="outline" onClick={() => void home.refetch()}>Try again</Button>}>Scope did not load.</Banner>
  if (!home.data) return <Skeleton rows={3} />
  const { scope, can_edit: canEdit } = home.data
  const latest = scope.map((line) => ({ line, change: lastMove(line) })).filter((item) => item.change).sort((a, b) => b.change!.at.localeCompare(a.change!.at))[0]
  return (
    <section id="scope" aria-label="Scope" className="flex flex-col gap-2">
      <div className="flex items-baseline gap-3"><h2 className="text-lg font-semibold">Scope</h2><span className="text-sm text-muted-foreground">{scopeCounts(scope)}</span></div>
      {latest ? <p className="text-sm text-muted-foreground">Last change {shortDate(latest.change!.at)}: {latest.line.title} {latest.line.in_scope ? 'moved into scope' : `moved ${latest.line.moved_to ? `to ${latest.line.moved_to}` : 'out of scope'}`}</p> : null}
      {scope.length ? null : <p className="text-muted-foreground">No scope lines yet</p>}
      {[1, 0].map((into) => {
        const lines = scope.filter((line) => line.in_scope === into)
        return (
          <div key={into} className="flex flex-col">
            <h3 className="border-b border-border py-1 font-medium">{into ? 'In scope' : 'Out of scope'} {lines.length}</h3>
            {lines.length ? null : <p className="py-2 text-muted-foreground">{into ? 'Nothing is in scope yet' : 'Nothing is ruled out yet'}</p>}
            {lines.map((line) => {
              const feature = features.find((item) => item.task.title.toLowerCase() === line.title.toLowerCase())
              const change = lastMove(line)
              return (
                <button key={line.id} type="button" onClick={() => onPick(line.id)} className="flex min-h-row flex-wrap items-center gap-x-4 border-b border-border px-2 text-left hover:bg-hover">
                  <span className="min-w-0 flex-1">{line.title}</span>
                  {into && feature ? <span className="text-sm tabular-nums">{feature.done} of {feature.total}</span> : null}
                  {into && feature?.badge === 'at-risk' ? <StatusBadge kind="at-risk" /> : null}
                  {change ? <span className="text-sm text-muted-foreground">{line.moved_to ? `Moved to ${line.moved_to}, ` : ''}{shortDate(change.at)}</span> : null}
                </button>
              )
            })}
            {canEdit ? <div><AddRow label="Add line" onAdd={(title) => action.mutate({ path: 'scope', body: { title, in_scope: Boolean(into) } })} /></div> : null}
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
    <SidePanel label="Scope line" className="w-full" onClose={onClose} actions={<Button variant="ghost" className="ml-auto" onClick={onClose}>Close panel</Button>}>
      <h2 className="text-2xl font-semibold">{line.title}</h2>
      <p>{line.in_scope ? 'In scope' : `Out of scope${line.moved_to ? `, moved to ${line.moved_to}` : ''}`}</p>
      <h3 className="text-lg font-semibold">History</h3>
      {line.history.map((change, index) => (
        <div key={index} className="text-sm">
          <p>{change.what}{change.note ? `. “${change.note}”` : ''}</p>
          <p className="text-muted-foreground">{change.by_name}, {shortDate(change.at)}</p>
        </div>
      ))}
      {canEdit && !moving ? <Button variant="outline" className="self-start" onClick={() => setMoving(true)}>Move {into} scope</Button> : null}
      {moving ? (
        <form className="flex flex-col gap-2" onSubmit={(event) => {
          event.preventDefault()
          action.mutate({ path: `scope/${line.id}/move`, body: { note, moved_to: movedTo } }, { onSuccess: () => { setMoving(false); setNote('') } })
        }}>
          <h3 className="font-semibold">Move {line.title} {into} scope</h3>
          <label className="flex flex-col gap-1">Why is it moving?<Input value={note} onChange={(event) => setNote(event.target.value)} /></label>
          {line.in_scope ? <label className="flex flex-col gap-1">Moved to<Input placeholder="Phase 2" value={movedTo} onChange={(event) => setMovedTo(event.target.value)} /></label> : null}
          <p className="text-sm text-muted-foreground">1 line, required. It is saved with your name and today's date.</p>
          <div className="flex gap-2"><Button type="submit" disabled={!note.trim() || action.isPending}>Move {into} scope</Button><Button type="button" variant="ghost" onClick={() => setMoving(false)}>Cancel</Button></div>
        </form>
      ) : null}
    </SidePanel>
  )
}
