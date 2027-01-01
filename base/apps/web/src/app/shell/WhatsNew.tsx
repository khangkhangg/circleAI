import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Star } from 'reicon-react'
import { t } from '@/features/circleai/i18n'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { cn } from 'cn'

type Entry = { slug: string; version: string; title: string; summary?: string; published_at: string; seen: boolean }
type WhatsNewData = { unread: number; entries: Entry[] }

async function load(): Promise<WhatsNewData> {
  const response = await fetch('/api/me/whats-new', { credentials: 'same-origin' })
  if (!response.ok) throw new Error('whats-new')
  return response.json()
}

/** The release notes popover: a dot while something is unread, cleared the moment it opens. */
export function WhatsNew({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const [cleared, setCleared] = useState(false)
  const query = useQuery({ queryKey: ['whats-new'], queryFn: load, retry: false, staleTime: 60_000 })
  const unread = !cleared && (query.data?.unread ?? 0) > 0
  const name = unread ? t("What's new, unread") : t("What's new")
  const change = (next: boolean) => {
    setOpen(next)
    if (next && unread) {
      setCleared(true)
      void fetch('/api/me/whats-new/seen', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ all: true }),
      })
    }
  }
  if (query.isError) return null
  return (
    <Popover open={open} onOpenChange={change}>
      <PopoverTrigger
        aria-label={name}
        className={cn('relative flex size-8 shrink-0 items-center justify-center rounded-md text-sidebar-nav hover:bg-black/5 touch:size-11 dark:hover:bg-white/5', className)}
      >
        <Star className="size-4.5 opacity-90" />
        {unread ? <span aria-hidden="true" className="absolute top-1.5 right-1.5 size-2 rounded-full bg-primary ring-2 ring-sidebar" /> : null}
      </PopoverTrigger>
      <PopoverContent aria-label={t("What's new")} align="start" sideOffset={6} className="whats-new-pop gap-0 p-0">
        <PopoverTitle className="px-3 py-2 text-sm">{t("What's new")}</PopoverTitle>
        <div className="whats-new-list overflow-y-auto border-t border-border">
          {query.data?.entries.length ? (
            query.data.entries.map((entry) => (
              <a key={entry.slug} href={`/changelog/${entry.slug}`} className="flex flex-col gap-0.5 border-b border-border px-3 py-2 text-sm last:border-b-0 hover:bg-muted">
                <span className="font-medium">{entry.title}</span>
                {entry.summary ? <span className="text-muted-foreground">{entry.summary}</span> : null}
                <span className="text-xs text-muted-foreground">{entry.version} - {new Date(entry.published_at).toLocaleDateString()}</span>
              </a>
            ))
          ) : (
            <p className="px-3 py-4 text-sm text-muted-foreground">{t('Nothing new yet')}</p>
          )}
        </div>
        <a href="/changelog" className="flex h-10 items-center border-t border-border px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">{t('View all changes')}</a>
      </PopoverContent>
    </Popover>
  )
}
