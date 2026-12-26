import { useState, type ReactNode } from 'react'
import { cn } from 'cn'
import { Dialog } from '@base-ui/react/dialog'
import { Command } from 'cmdk'
import { PauseIcon, PlayIcon, SearchIcon } from '../shell/icons'
import { t } from '@/features/circleai/i18n'
import { Skeleton } from '../components/states'
import { fuzzy } from './fuzzy'

export interface PaletteItem { id: string; icon: ReactNode; title: string; meta?: string; keys?: string; play?: { playing: boolean; onPlay: () => void }; onSelect: () => void }
export interface PaletteGroup { heading: string; items: PaletteItem[] }

// the matched words are bold, as Shell-palette-1440 draws them
function Matched({ text, query }: { text: string; query: string }) {
  const at = query ? fuzzy(text, query)?.at ?? [] : []
  if (!at.length) return <>{text}</>
  const hit = new Set(at)
  const runs: { text: string; bold: boolean }[] = []
  ;[...text].forEach((char, index) => {
    const bold = hit.has(index)
    const last = runs.at(-1)
    if (last && last.bold === bold) last.text += char
    else runs.push({ text: char, bold })
  })
  return <>{runs.map((run, index) => (run.bold ? <strong key={index} className="font-semibold">{run.text}</strong> : <span key={index}>{run.text}</span>))}</>
}

export function PaletteView({ query, onQueryChange, groups, onClose, loading = false, error }: { query: string; onQueryChange: (query: string) => void; groups: PaletteGroup[]; onClose: () => void; loading?: boolean; error?: { message: string; retry: () => void } }) {
  const all = groups.filter((group) => group.items.length > 0)
  // type chips: one per group that has rows; a chip whose group went away falls back to All
  const [kind, setKind] = useState<string | null>(null)
  const active = all.some((group) => group.heading === kind) ? kind : null
  const shown = active ? all.filter((group) => group.heading === active) : all
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/30" />
        <Dialog.Popup aria-label={t('Search and commands')} className="fixed top-24 left-1/2 z-50 flex max-h-3/4 w-full max-w-160 -translate-x-1/2 flex-col overflow-hidden rounded-xl border border-border bg-surface text-base text-foreground shadow-float max-sm:top-2">
          <Command shouldFilter={false} loop className="flex min-h-0 flex-col">
            <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
              <SearchIcon />
              <Command.Input autoFocus value={query} onValueChange={onQueryChange} aria-label={t('Search')} placeholder={t('Search tasks, notes and what was said')} className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none" />
            </div>
            {all.length > 1 ? (
            <div role="group" aria-label={t('Filter by type')} className="flex gap-1.5 overflow-x-auto border-b border-border px-4 py-2">
              {[null, ...all].map((group) => {
                const heading = group ? group.heading : null
                return (
                  <button key={heading ?? 'all'} type="button" aria-pressed={active === heading} onMouseDown={(event) => event.preventDefault()} onClick={() => setKind(heading)}
                    className={cn('h-7 shrink-0 rounded-full px-3 text-sm font-medium touch:h-11', active === heading ? 'bg-foreground text-background' : 'bg-sunken text-muted-foreground hover:bg-hover')}>
                    {group ? `${group.heading} ${group.items.length}` : t('All')}
                  </button>
                )
              })}
            </div>
          ) : null}
          <Command.List className="min-h-0 overflow-y-auto p-1">
              {error ? (
            <div role="alert" className="flex items-center gap-3 p-4 text-sm text-destructive">
              <span className="min-w-0 flex-1">{error.message}</span>
              <button type="button" onClick={error.retry} className="min-h-control shrink-0 rounded-md border border-border px-3 hover:bg-hover">{t('Retry')}</button>
            </div>
          ) : null}
          {loading && !error && shown.length === 0 ? (
            <div role="status" aria-label={t('Searching')} className="p-2"><Skeleton rows={4} /></div>
          ) : null}
          {query && !loading && !error && shown.length === 0 ? (
            <Command.Empty className="flex flex-col gap-1 p-4 text-muted-foreground">
              <span className="text-base text-foreground">{t('No results for "{query}"', { query })}</span>
              <span className="text-sm">{t('Try fewer letters, or search by task, doc or project name.')}</span>
            </Command.Empty>
          ) : null}
              {shown.map((group) => (
                <Command.Group key={group.heading} heading={<div className="flex items-baseline gap-2 px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground"><span>{group.heading}</span><span className="tabular-nums text-muted-foreground/70">{group.items.length}</span></div>}>
                  {group.items.map((item) => (
                    <Command.Item key={item.id} value={item.id} onSelect={item.onSelect} className="group grid min-h-row cursor-pointer grid-cols-(--palette-columns) items-start gap-2 rounded-md p-2 data-[selected=true]:bg-selected">
                      <span className="flex h-5 items-center">{item.icon}</span>
                      <span className="min-w-0">
                        <Matched text={item.title} query={query.trim()} />
                        {item.meta ? <span className="block text-sm text-muted-foreground tabular-nums">{item.meta}</span> : null}
                      </span>
                      <span className="flex items-center gap-2 text-sm text-muted-foreground">
                    {item.play ? <button type="button" aria-label={item.play.playing ? t('Pause') : t('Play 10 seconds')} aria-pressed={item.play.playing} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); item.play?.onPlay() }} className="inline-flex size-control shrink-0 items-center justify-center rounded-md hover:bg-hover">{item.play.playing ? <PauseIcon /> : <PlayIcon />}</button> : null}
                    {item.keys ? <kbd className="rounded-sm border border-border px-1 font-sans text-xs">{item.keys}</kbd> : null}
                    <span className="invisible group-data-[selected=true]:visible touch:hidden">{t('Enter')}</span>
                  </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              ))}
            </Command.List>
          </Command>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
