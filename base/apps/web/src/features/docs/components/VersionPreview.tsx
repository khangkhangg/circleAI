import { lazy, Suspense } from 'react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { Emoji } from '@/components/common/Emoji'
import { t } from '@/features/circleai/i18n'
import type { PageRef } from '@/features/docs/editor/pageEditorContext'

// Same lazy chunk as the page editor: BlockNote loads only when a preview shows.
const PageEditor = lazy(() => import('@/features/docs/editor/PageEditor').then((module) => ({ default: module.PageEditor })))

/** A saved version, read-only in the page while the history panel has it selected. */
export interface VersionPreviewData {
  id: string
  /** "Today, 10:30", for the banner. */
  label: string
  title: string
  icon: string | null
  content: unknown[]
}

const noop = () => {}
const noSubpage = () => Promise.reject(new Error('Read-only preview'))
const noPick = () => Promise.resolve(null)

/** Covers the page's own title and editor (which stay mounted underneath, so nothing is lost). */
export function VersionPreview({
  preview,
  resolvePage,
  onOpenPage,
  onBack,
}: {
  preview: VersionPreviewData
  resolvePage: (pageId: string) => PageRef | null
  onOpenPage: (pageId: string) => void
  onBack: () => void
}) {
  return (
    <div className="absolute inset-0 z-10 flex min-h-0 flex-col bg-background" data-version-preview="">
      <div className="flex min-h-11 shrink-0 flex-wrap items-center gap-2 border-b border-border bg-muted/50 px-4 py-1.5 text-[0.8125rem] text-muted-foreground">
        <span data-testid="history-preview-label" className="min-w-0 flex-1">
          {preview.label}
        </span>
        <span className="hidden sm:inline">{t('Read-only until you restore it')}</span>
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          {t('Back to current')}
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-16 pt-6" aria-label={t('Version preview')} role="region">
        <div className="mx-auto max-w-[680px]">
          {preview.icon ? (
            <div className="mb-2 text-[2.75rem] leading-none">
              <Emoji value={preview.icon} />
            </div>
          ) : null}
          <h2 className="mb-4 text-[1.625rem] font-bold leading-tight text-foreground">{preview.title.trim() ? preview.title : 'Untitled'}</h2>
          <Suspense
            fallback={
              <div className="flex justify-center py-10">
                <Spinner className="text-muted-foreground" />
              </div>
            }
          >
            <PageEditor
              pageId={`history:${preview.id}`}
              initialContent={preview.content}
              editable={false}
              onChange={noop}
              resolvePage={resolvePage}
              onOpenPage={onOpenPage}
              onCreateSubpage={noSubpage}
              onPickPage={noPick}
              className="-mx-[54px] max-[899px]:mx-0"
            />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
