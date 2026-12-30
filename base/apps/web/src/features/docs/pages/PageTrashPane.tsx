import { t, tn } from '@/features/circleai/i18n'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { databaseErrorMessage } from '@orbit/database/errors'
import { toast } from 'sonner'
import { ArrowLeft, DocumentText as FileText, Lock, Refresh as RotateCcw, Search, Trash as Trash2 } from 'reicon-react'
import type { TrashedPage } from '@orbit/api/generated/types.gen'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { confirmAction } from '@/components/common/confirmAction'
import { Emoji } from '@/components/common/Emoji'
import { EmptyState } from '@/components/common/EmptyState'
import { Pane, PaneTitle } from '@/components/common/Pane'
import { relativeTime } from '@/lib/format'
import {
  isPageVersionConflict,
  useEmptyPageTrash,
  usePageTrash,
  usePurgePage,
  useRestorePage,
} from '@/features/docs/api/pages'
import { useTeamspaces } from '@/features/docs/api/teamspaces'
import { PRIVATE_SPACE, pageTitle, spaceKey, spaceLabel } from '@/features/docs/pageTree'
import { loadFailed } from '@/lib/connection'

const plural = (count: number) => tn(count, '{count} page', '{count} pages')

/** Trashed pages whose title contains the query, ignoring case; all of them for a blank query. */
function filterTrash(pages: readonly TrashedPage[], query: string): TrashedPage[] {
  const needle = query.trim().toLocaleLowerCase()
  return needle ? pages.filter((page) => pageTitle(page).toLocaleLowerCase().includes(needle)) : [...pages]
}

/**
 * Pages trashed directly (their sub-pages come back with them), newest first. "Delete forever" and "Empty trash"
 * cover the pages the server marks `can_purge` for the caller. A row opens the page's read-only preview.
 */
export function PageTrashPane({ workspaceId }: { workspaceId: string }) {
  const navigate = useNavigate()
  const trash = usePageTrash(workspaceId)
  const restore = useRestorePage(workspaceId)
  const purge = usePurgePage(workspaceId)
  const emptyTrash = useEmptyPageTrash(workspaceId)
  const teamspaces = useTeamspaces(workspaceId)
  const [query, setQuery] = useState('')
  const shown = filterTrash(trash.data ?? [], query)
  const purgeable = (trash.data ?? []).filter((page) => page.can_purge)
  const busy = restore.isPending || purge.isPending || emptyTrash.isPending

  const requestPurge = async (page: TrashedPage) => {
    const confirmed = await confirmAction({
      title: t('Delete “{title}” forever?', { title: pageTitle(page) }),
      description: t('The page, the sub-pages trashed with it and their files are deleted permanently. This can’t be undone.'),
      confirmLabel: t('Delete forever'),
      danger: true,
    })
    if (!confirmed) return
    purge.mutate(
      { pageId: page.id, version: page.version },
      {
        onSuccess: () => toast.success(t('Deleted “{title}” forever', { title: pageTitle(page) })),
        onError: (error) => {
          if (!isPageVersionConflict(error)) toast.error(t('Could not delete the page.'))
        },
      },
    )
  }

  const requestEmpty = async () => {
    const count = purgeable.length
    const kept = (trash.data?.length ?? 0) - count
    const confirmed = await confirmAction({
      title: t('Empty trash?'),
      description:
        t('{pages} and the sub-pages trashed with them will be deleted forever. This can’t be undone.', { pages: plural(count) }) +
        (kept > 0 ? ' ' + t('{pages} in teamspaces stay: only workspace owners and admins can delete those.', { pages: plural(kept) }) : ''),
      confirmLabel: t('Empty trash'),
      danger: true,
    })
    if (!confirmed) return
    emptyTrash.mutate(undefined, {
      onSuccess: ({ purged }) => toast.success(t('Deleted {pages} forever', { pages: plural(purged) })),
      onError: () => toast.error(t('Could not empty the trash.')),
    })
  }

  let body
  if (loadFailed(trash)) {
    body = (
      <div className="flex flex-1 flex-col p-6">
        <EmptyState
          icon={Trash2}
          title={t('Trash unavailable')}
          description={t('The server could not load deleted pages.')}
          action={
            <Button type="button" variant="outline" onClick={() => void trash.refetch()}>
              {t('Retry')}
            </Button>
          }
        />
      </div>
    )
  } else if (trash.data === undefined) {
    body = (
      <div className="flex flex-1 items-center justify-center">
        <Spinner className="text-muted-foreground" />
      </div>
    )
  } else if (trash.data.length === 0) {
    body = (
      <div className="flex flex-1 flex-col p-6">
        <EmptyState icon={Trash2} title={t('Trash is empty')} description={t('Pages you move to the trash appear here until restored.')} />
      </div>
    )
  } else if (shown.length === 0) {
    body = (
      <div className="flex flex-1 flex-col p-6">
        <EmptyState icon={Search} title={t('No results')} description={t('No page in the trash has this title.')} />
      </div>
    )
  } else {
    body = (
      <div className="min-h-0 flex-1 overflow-y-auto">
        {shown.map((page) => (
          <div key={page.id} className="flex min-h-10 w-full min-w-0 items-center gap-2.5 border-b border-border px-3 py-1.5 hover:bg-accent/40">
            <button
              type="button"
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 self-stretch rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              aria-label={t('Preview “{title}”', { title: pageTitle(page) })}
              onClick={() => navigate(`/docs/trash/${page.id}`)}
            >
              <span className="inline-flex w-[18px] shrink-0 items-center justify-center text-muted-foreground/70">
                {page.icon ? <Emoji value={page.icon} /> : <FileText className="size-[15px]" />}
              </span>
              <span className="min-w-0 flex-1 truncate text-[0.8125rem] text-foreground">{pageTitle(page)}</span>
            </button>
            <span className="flex max-w-40 min-w-0 shrink items-center gap-1 text-xs text-muted-foreground/70" data-space-label>
              {spaceKey(page) === PRIVATE_SPACE ? <Lock className="size-3 shrink-0" aria-hidden="true" /> : null}
              <span className="truncate">{spaceLabel(spaceKey(page), teamspaces.data)}</span>
            </span>
            <span className="shrink-0 text-xs text-muted-foreground/70 max-[899px]:hidden">{t('Deleted {when}', { when: relativeTime(page.deleted_at) })}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() =>
                restore.mutate(
                  { pageId: page.id, version: page.version },
                  {
                    onSuccess: (restored) => {
                      toast.success(t('Restored “{title}”', { title: pageTitle(restored) }), {
                        action: { label: t('Open'), onClick: () => navigate(`/docs/${restored.id}`) },
                      })
                    },
                    onError: (error) => {
                      if (!isPageVersionConflict(error)) toast.error(databaseErrorMessage(error, t('Could not restore the page.')))
                    },
                  },
                )
              }
            >
              <RotateCcw className="size-3.5" />
              {t('Restore')}
            </Button>
            {page.can_purge ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground"
                disabled={busy}
                aria-label={t('Delete “{title}” forever', { title: pageTitle(page) })}
                onClick={() => void requestPurge(page)}
              >
                <Trash2 className="size-3.5" />
                <span className="max-[899px]:hidden">{t('Delete forever')}</span>
              </Button>
            ) : null}
          </div>
        ))}
      </div>
    )
  }

  return (
    <Pane>
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3 max-[899px]:border-b-0">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="hidden text-muted-foreground/70 max-[899px]:inline-flex"
          aria-label={t('Back to docs')}
          onClick={() => navigate('/docs')}
        >
          <ArrowLeft className="size-4" />
        </Button>
        <PaneTitle className="min-w-0 flex-1">{t('Trash')}</PaneTitle>
        {trash.data?.length ? (
          <Input
            type="search"
            aria-label={t('Search the trash')}
            placeholder={t('Search pages…')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-8 w-52 max-[899px]:w-36"
          />
        ) : null}
        {purgeable.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            disabled={busy}
            onClick={() => void requestEmpty()}
          >
            {t('Empty trash')}
          </Button>
        ) : null}
      </div>
      {body}
    </Pane>
  )
}
