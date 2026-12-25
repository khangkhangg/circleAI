import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { History, Refresh as RotateCcw } from 'reicon-react'
import { cn } from 'cn'
import type { PageVersionSummary } from '@orbit/api/generated/types.gen'
import { Button } from '@/components/ui/button'
import { PanelShell } from '@/components/ui/PanelShell'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { EmptyState } from '@/components/common/EmptyState'
import { UserAvatar } from '@/components/common/UserAvatar'
import { ProfileTrigger } from '@/components/common/ProfileTrigger'
import { useIsPhone } from '@/features/chat/pages/useChatViewport'
import { t } from '@/features/circleai/i18n'
import { dayLabel, timeOfDay } from '@/lib/format'
import { usePageVersion, usePageVersions } from '@/features/docs/api/pageVersions'
import { useDocPanelClass, useEscapeClose } from './docPanel'
import type { VersionPreviewData } from './VersionPreview'

const CURRENT = 'current'

const KIND_LABEL: Record<PageVersionSummary['kind'], string | null> = {
  auto: null,
  restore: 'Before a restore',
  import: 'Imported from Notion',
}

/** Versions grouped by calendar day, newest first (the list is already sorted). */
function groupByDay(versions: PageVersionSummary[]): { label: string; items: PageVersionSummary[] }[] {
  const groups: { label: string; items: PageVersionSummary[] }[] = []
  for (const version of versions) {
    const label = dayLabel(version.created_at)
    const last = groups.at(-1)
    if (last?.label === label) last.items.push(version)
    else groups.push({ label, items: [version] })
  }
  return groups
}

interface PageHistoryPaneProps {
  workspaceId: string
  pageId: string
  /** The selected version, as the page shows it (null: the live page). */
  onPreview: (preview: VersionPreviewData | null) => void
  /** Puts the version back on the page; resolves to whether it worked (the caller offers Undo). */
  onRestore: (version: PageVersionSummary) => Promise<boolean>
  onClose: () => void
}

/**
 * Right-hand panel: the page's versions grouped by day, the live page on top. Choosing a version
 * shows it read-only in the page itself; "Restore this version" puts it back (and offers Undo).
 * Arrow keys move through the list; Escape closes.
 */
export function PageHistoryPane({ workspaceId, pageId, onPreview, onRestore, onClose }: PageHistoryPaneProps) {
  const phone = useIsPhone()
  const panelClass = useDocPanelClass()
  useEscapeClose(onClose)
  const versions = usePageVersions(workspaceId, pageId)
  const items = useMemo(() => versions.data ?? [], [versions.data])
  const [picked, setPicked] = useState<string>(CURRENT)
  const [restoring, setRestoring] = useState(false)
  const selected = items.find((item) => item.id === picked) ?? null
  const selectedId = selected ? selected.id : CURRENT
  const detail = usePageVersion(workspaceId, pageId, selected?.id ?? null)
  const listRef = useRef<HTMLDivElement>(null)
  const optionIds = useMemo(() => [CURRENT, ...items.map((item) => item.id)], [items])
  const groups = useMemo(() => groupByDay(items), [items])
  const when = selected ? `${dayLabel(selected.created_at)}, ${timeOfDay(selected.created_at)}` : null

  // The page shows the selected version; choosing "Current version" or closing the panel shows the live page again.
  const preview = selected && detail.data ? detail.data : null
  useEffect(() => {
    onPreview(preview && when ? { id: preview.id, label: when, title: preview.title, icon: preview.icon, content: preview.content } : null)
  }, [preview, when, onPreview])
  useEffect(() => () => onPreview(null), [onPreview])

  const focusOption = (id: string) => listRef.current?.querySelector<HTMLElement>(`[data-version-id="${id}"]`)?.focus()
  // Focus the selected entry once the list first appears, so the keyboard works inside the panel.
  const listReady = !versions.isPending && items.length > 0
  useEffect(() => {
    if (listReady) focusOption(CURRENT)
  }, [listReady])

  const onListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = optionIds.indexOf(selectedId)
    let next: number | null = null
    if (event.key === 'ArrowDown') next = Math.min(optionIds.length - 1, index + 1)
    else if (event.key === 'ArrowUp') next = Math.max(0, index - 1)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = optionIds.length - 1
    if (next === null) return
    event.preventDefault()
    setPicked(optionIds[next])
    focusOption(optionIds[next])
  }

  const requestRestore = async () => {
    if (!selected) return
    setRestoring(true)
    try {
      await onRestore(selected)
    } finally {
      setRestoring(false)
    }
  }

  let body
  if (versions.isPending) {
    body = (
      <div className="flex flex-col gap-3" data-history-skeleton="" aria-busy="true" aria-label={t('Loading versions...')}>
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="flex flex-col gap-1.5 px-2">
            <Skeleton className="h-3.5 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        ))}
      </div>
    )
  } else if (versions.isError) {
    body = (
      <div role="alert" className="flex flex-col items-start gap-2 text-sm text-muted-foreground">
        <p>{t('Could not load the version history.')}</p>
        <Button type="button" variant="outline" size="sm" onClick={() => void versions.refetch()}>
          {t('Retry')}
        </Button>
      </div>
    )
  } else if (items.length === 0) {
    body = <EmptyState icon={History} title="No versions yet" description="Versions appear after you edit this page." />
  } else {
    body = (
      <div ref={listRef} role="listbox" aria-label="Versions" className="flex flex-col" onKeyDown={onListKeyDown}>
        <VersionOption id={CURRENT} selected={selectedId === CURRENT} onSelect={setPicked} title={t('Current version')} current />
        {groups.map((group) => (
          <div key={group.label} role="group" aria-label={group.label} className="mt-2 flex flex-col">
            <div className="px-2 pb-1 pt-2 text-[0.6875rem] font-medium uppercase tracking-wide text-muted-foreground">{group.label}</div>
            {group.items.map((version) => (
              <VersionOption
                key={version.id}
                id={version.id}
                selected={selectedId === version.id}
                onSelect={setPicked}
                title={timeOfDay(version.created_at)}
                author={version.created_by?.display_name ?? t('Former member')}
                authorId={version.created_by?.id}
                note={KIND_LABEL[version.kind]}
              />
            ))}
          </div>
        ))}
        {versions.hasNextPage ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-2 text-muted-foreground"
            disabled={versions.isFetchingNextPage}
            onClick={() => void versions.fetchNextPage()}
          >
            {versions.isFetchingNextPage ? <Spinner /> : null}
            {t('Load older versions')}
          </Button>
        ) : null}
      </div>
    )
  }

  return (
    <div data-print-hide="" className={phone ? undefined : panelClass}>
      <PanelShell
        label="Version history"
        phone={phone}
        onClose={onClose}
        footer={
          selected ? (
            <Button type="button" className="w-full touch:min-h-11" disabled={!detail.data || restoring} onClick={() => void requestRestore()}>
              {restoring ? <Spinner /> : <RotateCcw className="size-4" />}
              {t('Restore this version')}
            </Button>
          ) : undefined
        }
      >
        {body}
      </PanelShell>
    </div>
  )
}

interface VersionOptionProps {
  id: string
  selected: boolean
  onSelect: (id: string) => void
  title: string
  /** The live page: marked "Now" and always the first row. */
  current?: boolean
  author?: string
  /** The author's profile opens from the name; absent for a former member. */
  authorId?: string
  note?: string | null
}

function VersionOption({ id, selected, onSelect, title, current = false, author, authorId, note }: VersionOptionProps) {
  return (
    <div
      role="option"
      aria-selected={selected}
      aria-current={current ? 'true' : undefined}
      tabIndex={selected ? 0 : -1}
      data-version-id={id}
      className={cn(
        'flex min-h-11 cursor-pointer flex-col justify-center gap-0.5 rounded-md px-2 py-1.5 text-left outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring',
        selected && 'bg-accent hover:bg-accent',
      )}
      onClick={() => onSelect(id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(id)
        }
      }}
    >
      <span className="flex items-center gap-2 text-[0.8125rem] font-medium text-foreground">
        {title}
        {current ? (
          <span className="rounded-full bg-primary/10 px-1.5 text-[0.6875rem] font-semibold text-primary" data-version-now="">
            {t('Now')}
          </span>
        ) : null}
      </span>
      {author ? (
        // A profile link is not a tab stop: the list moves with the arrow keys.
        authorId ? (
          <ProfileTrigger userId={authorId} name={author} tabIndex={-1} className="flex w-fit max-w-full min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <UserAvatar user={null} name={author} size={16} />
            <span className="truncate">{author}</span>
          </ProfileTrigger>
        ) : (
          <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <UserAvatar user={null} name={author} size={16} />
            <span className="truncate">{author}</span>
          </span>
        )
      ) : null}
      {note ? <span className="text-[0.6875rem] text-muted-foreground/80">{t(note)}</span> : null}
    </div>
  )
}
