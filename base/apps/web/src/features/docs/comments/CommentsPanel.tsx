import { Comment as CommentIcon } from 'reicon-react'
import { PanelShell } from '@/components/ui/PanelShell'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { useBindings } from '@/shortcuts/useCommand'
import { shortcutText } from '@/shortcuts/shortcutText'
import { useIsPhone } from '@/features/chat/pages/useChatViewport'
import { useDocPanelClass, useEscapeClose } from '../components/docPanel'

export type CommentsFilter = 'open' | 'resolved'

/**
 * The page's "Comments" panel on the shared panel shell: Open / Resolved tabs, the thread list
 * (`ThreadList`, which needs the editor, is portaled into `listRef` by the page editor) and, for
 * the selected thread, its reply field pinned at the bottom (portaled into `composerRef`).
 */
export function CommentsPanel({
  filter,
  onFilterChange,
  openCount,
  resolvedCount,
  loading,
  error = false,
  onRetry,
  listRef,
  composerRef,
  onClose,
}: {
  filter: CommentsFilter
  onFilterChange: (filter: CommentsFilter) => void
  openCount: number
  resolvedCount: number
  loading: boolean
  error?: boolean
  onRetry?: () => void
  listRef: (element: HTMLDivElement | null) => void
  composerRef?: (element: HTMLDivElement | null) => void
  onClose: () => void
}) {
  const phone = useIsPhone()
  const keys = useBindings()['docs.comment']
  const hint = keys
    ? t('Select text in the page and press {keys} to comment', { keys: shortcutText(keys) })
    : t('Select text in the page, then choose Comment')
  const panelClass = useDocPanelClass()
  useEscapeClose(onClose)
  const total = openCount + resolvedCount
  const empty = filter === 'open' ? openCount === 0 : resolvedCount === 0
  const showList = !loading && !error

  return (
    <div data-comments-panel="" data-print-hide="" className={phone ? undefined : panelClass}>
      <PanelShell
        label={t('Comments')}
        phone={phone}
        onClose={onClose}
        crumb={
          <span className="flex items-center gap-2">
            <span className="shrink-0 whitespace-nowrap">{t('Comments')}</span>
            {total > 0 ? (
              <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums text-muted-foreground" data-comments-count="">
                {total}
              </span>
            ) : null}
          </span>
        }
        footer={
          showList && !empty && filter === 'open' ? (
            <>
              <div ref={composerRef} data-comments-composer="" className="peer empty:hidden" />
              <p className="hidden text-xs text-muted-foreground peer-empty:block">{t('Select a comment to reply.')}</p>
            </>
          ) : undefined
        }
      >
        <SegmentedControl
          label={t('Comments')}
          value={filter}
          onValueChange={(value) => onFilterChange(value as CommentsFilter)}
          className="shrink-0 [&_button]:h-9 touch:[&_button]:h-11"
          options={[
            { value: 'open', label: `${t('Open')} ${openCount}` },
            { value: 'resolved', label: `${t('Resolved')} ${resolvedCount}` },
          ]}
        />
        {loading ? (
          <div className="flex flex-col gap-4" data-comments-skeleton="" aria-busy="true" aria-label={t('Loading comments...')}>
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex gap-2">
                <Skeleton className="size-6 shrink-0 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : null}
        {error ? (
          <div role="alert" className="flex flex-col items-start gap-2 text-sm text-muted-foreground" data-comments-error="">
            <p>{t('Could not load the comments.')}</p>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              {t('Retry')}
            </Button>
          </div>
        ) : null}
        {showList && empty ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 pb-10 text-center" data-comments-empty={filter}>
            <span className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <CommentIcon className="size-4" aria-hidden="true" />
            </span>
            {filter === 'open' ? (
              <>
                <p className="text-sm font-medium">{t('No open comments')}</p>
                <p className="max-w-60 text-xs leading-[1.125rem] text-muted-foreground">
                  {hint}
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium">{t('No resolved comments')}</p>
                <p className="max-w-60 text-xs leading-[1.125rem] text-muted-foreground">{t('Resolved threads show up here.')}</p>
              </>
            )}
          </div>
        ) : null}
        <div ref={listRef} hidden={!showList || empty} />
      </PanelShell>
    </div>
  )
}
