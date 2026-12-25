import { plainFailure } from '../components/failure'
import { SectionTitle } from '../components/SectionTitle'
import { StatTile } from '../components/StatTile'
import { useEffect, useState, type ClipboardEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { ProgressBar, StatusBadge } from '../components/labels'
import { SidePanel } from '../components/overlays'
import { Banner, Skeleton } from '../components/states'
import { MoreIcon, QuoteIcon } from '../shell/icons'
import { shortDay } from '../inbox/words'
import { shortDate, type Feature } from '../work/work'
import { AddRow } from '../work/WorkPage'
import type { ScopeLine, useHome, useHomeAction } from './api'
import { t, tn } from '@/features/circleai/i18n'
import { useOptimisticRemove } from './optimisticRemove'
import { undoToast } from './undoToast'
import { cn } from '@/lib/utils'
import { SECTION_HEAD } from './layout'

const lastMove = (line: ScopeLine) => line.history.findLast((change) => change.what.startsWith('Moved'))

export function scopeCounts(lines: readonly ScopeLine[]) {
  const into = lines.filter((line) => line.in_scope).length
  return t('{into} in, {n2} out', { into, n2: lines.length - into })
}

/** One list in 2 groups, each line once, with its change beside it. */
export function ScopeSection({ projectId, home, action, features, onPick, loading = false }: {
  loading?: boolean; projectId?: string; home: ReturnType<typeof useHome>; action: ReturnType<typeof useHomeAction>; features: readonly Feature[]; onPick: (id: string) => void }) {
  const [editing, setEditing] = useState<string | null>(null)
  const removal = useOptimisticRemove<ScopeLine>()
  if (home.isError) return <Banner tone="error" action={<Button variant="outline" onClick={() => void home.refetch()}>{t('Try again')}</Button>}>{t('Scope did not load.')}</Banner>
  if (!home.data || loading) return <Skeleton rows={3} />
  const { scope: allLines, can_edit: canEdit } = home.data
  const scope = [...allLines.filter((line) => !removal.hidden.has(line.id)), ...[...removal.ghosts.values()].filter((line) => !allLines.some((one) => one.id === line.id && !removal.hidden.has(one.id)))]
  const run = (path: string, method: string, body?: object, onSuccess?: () => void) =>
    action.mutate({ path, method, body: body as object }, { onSuccess })
  const rename = (line: ScopeLine, title: string) => {
    setEditing(null)
    const next = title.trim()
    if (!next || next === line.title) return
    run(`scope/${line.id}`, 'PUT', { title: next })
  }
  const remove = (line: ScopeLine) => removal.restoring.has(line.id) || removal.remove({
    id: line.id,
    item: line,
    reid: (row, id) => ({ ...row, id }),
    message: t('Deleted "{n1}"', { n1: line.title }),
    send: () => action.mutateAsync({ path: `scope/${line.id}`, method: 'DELETE', body: undefined as unknown as object }),
    restore: () => action.mutateAsync({ path: 'scope', method: 'POST', body: { title: line.title, in_scope: Boolean(line.in_scope) }, quick: true }),
  })
  const add = async (titles: string[], inScope: boolean) => {
    const ids: string[] = []
    for (const title of titles) {
      try {
        const made = (await action.mutateAsync({ path: 'scope', method: 'POST', body: { title, in_scope: inScope } })) as { id?: string }
        if (made?.id) ids.push(made.id)
      } catch { return }
    }
    if (ids.length) undoToast(tn(ids.length, 'Added {n1} line', 'Added {n1} lines', { n1: ids.length }), () => ids.forEach((id) => run(`scope/${id}`, 'DELETE')))
  }
  const pasteLines = (event: ClipboardEvent<HTMLElement>, inScope: boolean) => {
    const lines = event.clipboardData.getData('text').split(/\r?\n/).map((line) => line.replace(/^\s*(?:[-*\u2022]\s+)?/, '').trim()).filter(Boolean)
    if (lines.length < 2) return
    event.preventDefault()
    void add(lines, inScope)
  }
  const latest = scope.flatMap((line) => { const change = lastMove(line); return change ? [{ line, change }] : [] }).sort((a, b) => b.change.at.localeCompare(a.change.at))[0]
  return (
    <section id="scope" aria-label={t('Scope')} className="flex flex-col">
      <div className={cn(SECTION_HEAD, 'flex-wrap')}><SectionTitle>{t('Scope')}</SectionTitle>{latest ? <span className="text-sm text-muted-foreground max-md:order-last max-md:basis-full">{t('Last change')} {shortDate(latest.change?.at)}: {latest.line.title} {latest.line.in_scope ? t('moved into scope') : `moved ${latest.line.moved_to ? `to ${latest.line.moved_to}` : 'out of scope'}`}</span> : null}{projectId ? <Link to={`/projects/${projectId}/scope`} className="ml-auto text-primary hover:underline">{t('Scope and changes')}</Link> : null}</div>
      {(
        <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
          <StatTile label={t('In scope')} value={scope.filter((line) => line.in_scope).length} />
          <StatTile label={t('Out of scope')} value={scope.filter((line) => !line.in_scope).length} />
        </div>
      )}
      {scope.length ? null : <p className="text-muted-foreground">{t('No scope lines yet. Add what is in and out of scope.')}</p>}
      {(scope.length ? [1, 0] : []).map((into) => {
        const lines = scope.filter((line) => line.in_scope === into)
      const cols = lines.some((line) => features.some((item) => item.task.title.toLowerCase() === line.title.toLowerCase())) ? 'grid-cols-(--scope-columns)' : 'grid-cols-(--scope-columns-bare)'
        return (
          <div key={into} className="flex flex-col">
<div className="-mx-2 flex items-end gap-2 border-b border-border">
  <div className={`grid min-w-0 flex-1 ${cols} items-end gap-x-3 px-2 py-1`}>
    <h3 className="text-sm font-medium text-muted-foreground">{into ? t('In scope') : t('Out of scope')} {lines.length}</h3>
    {into ? <><span className="text-xs text-muted-foreground">{lines.some((line) => features.some((item) => item.task.title.toLowerCase() === line.title.toLowerCase())) ? t('Tasks done') : null}</span></> : null}
  </div>
  {canEdit ? <span className="w-control shrink-0" aria-hidden="true" /> : null}
</div>
            {lines.length ? null : <p className="py-2 text-muted-foreground">{into ? t('Nothing is in scope yet') : t('Nothing is ruled out yet')}</p>}
            {lines.map((line) => {
              const feature = features.find((item) => item.task.title.toLowerCase() === line.title.toLowerCase())
              const change = line.history.at(-1)
              return (
                editing === line.id ? (
            <form key={line.id} className="-mx-2 flex min-h-row items-center gap-2 border-b border-border px-2" onSubmit={(event) => { event.preventDefault(); rename(line, String(new FormData(event.currentTarget).get('title') ?? '')) }}>
              <Input name="title" aria-label={t('Rename {n1}', { n1: line.title })} defaultValue={line.title} autoFocus maxLength={200} onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); setEditing(null) } }} onBlur={() => setEditing(null)} />
            </form>
          ) : (
          <div key={line.id} className="-mx-2 flex min-h-row items-stretch border-b border-border">
          <button type="button" onClick={() => onPick(line.id)} className={`grid min-w-0 flex-1 ${cols} items-center gap-x-3 px-2 py-2 text-left hover:bg-hover`}>
                  <span className={line.in_scope ? 'min-w-0' : 'min-w-0 text-muted-foreground'}>{line.title}</span>
                  {cols.includes('bare') ? null : <span className="flex items-center gap-2">{into && feature ? (projectId ? <Link to={`/projects/${projectId}/work/${feature.task.id}`} onClick={(event) => event.stopPropagation()} className="hover:underline"><ProgressBar done={feature.done} total={feature.total} className="w-14" /></Link> : <ProgressBar done={feature.done} total={feature.total} className="w-14" />) : null}{into && feature?.badge === 'at-risk' ? <StatusBadge kind="at-risk" /> : null}</span>}
                  <span className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground max-md:col-span-full">{change ? <>{`${line.moved_to ? t('Moved to {moved_to},', { moved_to: line.moved_to }) : change.what} ${shortDay(change.at)}`}<span className="inline-flex items-center gap-1 rounded-md border border-border bg-sunken px-2 text-xs"><QuoteIcon className="size-3" />{change.by_name}</span></> : null}</span>
                </button>
                {canEdit ? <RowMenu line={line} disabled={removal.restoring.has(line.id)} onOpen={() => onPick(line.id)} onRename={() => setEditing(line.id)} onMove={() => onPick(line.id)} onDelete={() => remove(line)} /> : null}
                </div>
                )
              )
            })}
            {canEdit ? <div className="border-b border-border *:ml-0" onPasteCapture={(event) => pasteLines(event, Boolean(into))}><AddRow label="Add line" onAdd={(title) => void add([title], Boolean(into))} /></div> : null}
          </div>
        )
      })}
      {action.error ? <p role="alert" className="text-destructive">{plainFailure(action.error)}</p> : null}
    </section>
  )
}

export function ScopePanel({ line, canEdit, action, onClose }: { line: ScopeLine; canEdit: boolean; action: ReturnType<typeof useHomeAction>; onClose: () => void }) {
  const [moving, setMoving] = useState(false)
  const [note, setNote] = useState('')
  const [movedTo, setMovedTo] = useState('')
  const into = line.in_scope ? 'out of' : 'into'
  // Esc closes the panel, unless a menu or the move form has taken it
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !event.defaultPrevented) onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <SidePanel label={t('Scope line')} className="w-full" onClose={onClose} actions={<Button variant="ghost" className="ml-auto" onClick={onClose}>{t('Close panel')}</Button>}>
      <h2 className="text-xl font-semibold">{line.title}</h2>
      <p>{line.in_scope ? t('In scope') : `Out of scope${line.moved_to ? t(', moved to {moved_to}', { moved_to: line.moved_to }) : ''}`}</p>
      <SectionTitle>{t('History')}</SectionTitle>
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

function RowMenu({ line, disabled, onOpen, onRename, onMove, onDelete }: { line: ScopeLine; disabled?: boolean; onOpen: () => void; onRename: () => void; onMove: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" aria-label={t('Actions for {n1}', { n1: line.title })} className="mr-2 size-8 min-w-0 self-center p-0" data-row-menu disabled={disabled} />}><MoreIcon /></DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onOpen}>{t('Open')}</DropdownMenuItem>
        <DropdownMenuItem onClick={onRename}>{t('Rename')}</DropdownMenuItem>
        <DropdownMenuItem onClick={onMove}>{line.in_scope ? t('Move out of scope') : t('Move into scope')}</DropdownMenuItem>
        <DropdownMenuItem onClick={onDelete}>{t('Delete')}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
