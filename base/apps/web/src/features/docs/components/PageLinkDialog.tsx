// Port of the docs reference's PageLinkDialog: search + pick an existing page.
// Built on the shadcn Command (cmdk): it owns the highlight, arrow-key navigation and Enter.
// Filtering stays ours (`shouldFilter={false}`) so the substring match is unchanged.
import { lazy, t } from '@/features/circleai/i18n'
import { useMemo, useState } from 'react'
import { DocumentText as FileText, Grid } from 'reicon-react'
import type { PageSummary } from '@orbit/api/generated/types.gen'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Emoji } from '@/components/common/Emoji'
import { Modal } from '@/components/common/Modal'
import { relativeEditTime } from '@/features/docs/lastEdited'
import { ancestorsOf, pageTitle } from '@/features/docs/pageTree'

const TEXT = lazy(() => ({
  page: { title: t('Link a page'), placeholder: t('Search pages…'), empty: t('No pages found') },
  database: { title: t('Link a database'), placeholder: t('Search databases…'), empty: t('No databases found') },
}))

export function PageLinkDialog({
  pages,
  excludeId,
  kind = 'page',
  onPick,
  onClose,
}: {
  pages: PageSummary[]
  /** The current page: linking to itself makes no sense (the docs reference excludeId). */
  excludeId: string
  /** What the dialog picks: any page, or a database (the caller passes only databases). */
  kind?: keyof typeof TEXT
  onPick: (page: PageSummary) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const [now] = useState(() => Date.now()) // read once so the 'Edited' text holds still while the dialog is open

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return pages
      .filter((page) => page.id !== excludeId)
      .filter((page) => !q || pageTitle(page).toLowerCase().includes(q))
  }, [pages, excludeId, query])

  return (
    <Modal title={TEXT[kind].title} onClose={onClose}>
      <Command shouldFilter={false} label={TEXT[kind].title} className="gap-2 bg-transparent p-0">
        <CommandInput autoFocus placeholder={TEXT[kind].placeholder} value={query} onValueChange={setQuery} />
        <CommandList className="max-h-[320px]">
          <CommandEmpty className="px-3 py-7 text-[0.8125rem] text-muted-foreground/70">{TEXT[kind].empty}</CommandEmpty>
          {results.map((page) => {
            const path = ancestorsOf(pages, page.id).map(pageTitle).join(' / ')
            return (
              <CommandItem
                key={page.id}
                value={page.id}
                className="gap-[9px] rounded-[7px] px-2.5 py-2 text-foreground"
                onSelect={() => onPick(page)}
              >
                {page.icon ? <Emoji value={page.icon} /> : page.kind === 'database' ? <Grid className="size-4" /> : <FileText className="size-4" />}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{pageTitle(page)}</span>
                  <span className="truncate text-xs text-muted-foreground/70">
                    {path ? t('in {path}', { path }) : null}
                  </span>
                  <span className="hidden shrink-0 whitespace-nowrap text-xs text-muted-foreground/50 sm:inline">
                    {t('Edited {when}', { when: relativeEditTime(Date.parse(page.updated_at), now) })}
                  </span>
                </span>
              </CommandItem>
            )
          })}
        </CommandList>
      </Command>
    </Modal>
  )
}
