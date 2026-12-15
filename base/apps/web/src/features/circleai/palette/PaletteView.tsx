import type { ReactNode } from 'react'
import { Dialog } from '@base-ui/react/dialog'
import { Command } from 'cmdk'
import { SearchIcon } from '../shell/icons'
import { t } from '@/features/circleai/i18n'

export interface PaletteItem { id: string; icon: ReactNode; title: string; meta?: string; onSelect: () => void }
export interface PaletteGroup { heading: string; items: PaletteItem[] }

// the matched words are bold, as Shell-palette-1440 draws them
function Matched({ text, query }: { text: string; query: string }) {
  const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1
  if (at < 0) return text
  return <>{text.slice(0, at)}<strong className="font-semibold">{text.slice(at, at + query.length)}</strong>{text.slice(at + query.length)}</>
}

export function PaletteView({ query, onQueryChange, groups, onClose }: { query: string; onQueryChange: (query: string) => void; groups: PaletteGroup[]; onClose: () => void }) {
  const shown = groups.filter((group) => group.items.length > 0)
  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-foreground/30" />
        <Dialog.Popup aria-label={t('Search and commands')} className="fixed top-24 left-1/2 z-50 flex max-h-3/4 w-full max-w-160 -translate-x-1/2 flex-col overflow-hidden rounded-xl border border-border bg-surface text-base text-foreground shadow-float max-sm:top-2">
          <Command shouldFilter={false} loop className="flex min-h-0 flex-col">
            <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
              <SearchIcon />
              <Command.Input autoFocus value={query} onValueChange={onQueryChange} aria-label={t('Search')} placeholder={t('Search tasks, notes and what was said')} className="min-w-0 flex-1 bg-transparent text-lg outline-none" />
            </div>
            <Command.List className="min-h-0 overflow-y-auto p-1">
              {query && shown.length === 0 ? <Command.Empty className="p-4 text-muted-foreground">{t('Nothing found for \'{query}\'. Try fewer letters.', { query })}</Command.Empty> : null}
              {shown.map((group) => (
                <Command.Group key={group.heading} heading={<div className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">{group.heading}</div>}>
                  {group.items.map((item) => (
                    <Command.Item key={item.id} value={item.id} onSelect={item.onSelect} className="group grid min-h-row cursor-pointer grid-cols-(--palette-columns) items-start gap-2 rounded-md p-2 data-[selected=true]:bg-selected">
                      <span className="flex h-5 items-center">{item.icon}</span>
                      <span className="min-w-0">
                        <Matched text={item.title} query={query.trim()} />
                        {item.meta ? <span className="block text-sm text-muted-foreground tabular-nums">{item.meta}</span> : null}
                      </span>
                      <span className="invisible text-sm text-muted-foreground group-data-[selected=true]:visible touch:hidden">{t('Enter')}</span>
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
