import { useContext, useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { Link } from 'react-router'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { cn } from '@/lib/utils'
import { t } from '@/features/circleai/i18n'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FilterIcon, PlusIcon } from '../shell/icons'
import { focusRing } from '../shell/Sidebar'
import { useOff } from '../switches'
import { useMedia } from './useMedia'

export type PageId = 'projects' | 'objectives' | 'alignment' | 'my-okrs' | 'insights' | 'decisions' | 'workload'

/** The 7 workspace pages, always in this order. Decisions and Workload drop out when the workspace turns them off or the role cannot open them. */
export function PageTabs({ page, insights }: { page: PageId; insights?: number }) {
  const workspace = useContext(WorkspaceContext)?.workspace
  const off = useOff(workspace?.id ?? '')
  const nav = useRef<HTMLElement>(null)
  // the current page tab stays in view when the row scrolls (phone)
  useEffect(() => {
    nav.current?.querySelector('[aria-current]')?.scrollIntoView?.({ inline: 'center', block: 'nearest' })
  }, [page])
  const manager = workspace?.role === 'owner' || workspace?.role === 'admin'
  const pages: [PageId, string][] = [
    ['projects', t('Projects')],
    ['objectives', t('Objectives')],
    ['alignment', t('Alignment')],
    ['my-okrs', t('My OKRs')],
    ['insights', t('Insights')],
    ...(off.includes('decisions') ? [] : ([['decisions', t('Decisions')]] as [PageId, string][])),
    ...(manager ? ([['workload', t('Workload')]] as [PageId, string][]) : []),
  ]
  return (
    <nav ref={nav} aria-label={t('Workspace pages')} className="page-head-tabs flex min-w-0 items-stretch gap-4 overflow-x-auto px-6 max-sm:px-3">
      {pages.map(([id, label]) => (
        <Link
          key={id}
          to={`/${id}`}
          aria-current={id === page ? 'page' : undefined}
          className={cn(
            'relative inline-flex h-10 shrink-0 items-center whitespace-nowrap border-b-2 px-1 text-sm font-medium touch:h-11 max-lg:h-11 max-sm:h-11',
            focusRing,
            id === page ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
          )}
        >
          {id === 'insights' && insights ? (
            <>
              <span aria-hidden="true">{label}</span>
              <span className="sr-only">{t('Insights {insights}', { insights })}</span>
              <span aria-hidden="true" className="ml-1.5 size-1.5 rounded-full bg-primary" />
            </>
          ) : (
            label
          )}
        </Link>
      ))}
    </nav>
  )
}

/** Concept A header: title row (h1, one subtitle line, secondary and primary actions) then the tab strip. Only the control row below it pins. */
export function PageHead({ page, title, subtitle, primary, secondary, insights }: { page: PageId; title: string; subtitle?: ReactNode; primary?: ReactNode; secondary?: ReactNode; insights?: number }) {
  return (
    <header className="page-head shrink-0 border-b border-border">
      <div className="page-head-title flex h-14 min-w-0 flex-col justify-center overflow-hidden px-6 max-sm:px-3">
        <h1 title={title} className="truncate text-xl font-semibold leading-7">{title}</h1>
        {subtitle ? <div className="min-w-0 truncate text-sm text-muted-foreground">{subtitle}</div> : null}
      </div>
      <PageTabs page={page} insights={insights} />
      <div className="page-head-actions flex items-center gap-2 pr-6 max-sm:pr-3">
        {secondary}
        {primary}
      </div>
    </header>
  )
}

/** The one primary button of a page: icon and label, icon only (44 px) on a phone. */
export function PrimaryAction({ label, render, ...props }: { label: string; render?: React.ReactElement; onClick?: () => void; disabled?: boolean; 'data-add-decision'?: boolean }) {
  return (
    <Button render={render} nativeButton={render ? false : undefined} {...props} className="max-sm:size-11 max-sm:min-w-0 max-sm:px-0">
      <PlusIcon />
      <span className="max-sm:sr-only">{label}</span>
    </Button>
  )
}

/**
 * The only sticky block: one 44 px row with the count line, the filters, then the view toggle at the far right.
 * Below 1280 px the filters fold into a Filters sheet whose badge counts the chosen ones; `fold={false}` keeps a short row inline.
 * The shadow shows only while the row is stuck, and never animates under reduced motion.
 */
export function ControlRow({ count, filters, active = 0, trailing, fold = true, doneLabel, className, ref }: {
  count?: ReactNode
  filters?: ReactNode
  active?: number
  trailing?: ReactNode
  fold?: boolean
  doneLabel?: string
  className?: string
  ref?: Ref<HTMLDivElement>
}) {
  const narrow = useMedia('(max-width: 1279px)')
  const [stuck, setStuck] = useState(false)
  const [open, setOpen] = useState(false)
  const probe = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = probe.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const watch = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const sheet = Boolean(filters) && fold && narrow
  return (
    <div
      ref={ref}
      data-control-row
      data-filter-bar
      className={cn(
        'fit-44 sticky top-0 z-10 flex h-11 shrink-0 items-center gap-3 border-b border-border bg-background px-6 max-sm:px-3 motion-safe:transition-shadow',
        stuck && 'stuck-shadow',
        className,
      )}
    >
      <span ref={probe} aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-2 h-1" />
      {count ? <div className="min-w-0 truncate whitespace-nowrap text-sm text-muted-foreground">{count}</div> : null}
      {filters && !sheet ? <div className="flex min-w-0 items-center gap-2">{filters}</div> : null}
      {sheet ? (
        <>
          <Button variant="outline" aria-haspopup="dialog" aria-expanded={open} className="shrink-0 touch:min-h-11" onClick={() => setOpen(true)}>
            <FilterIcon />
            {t('Filters')}
            {active ? <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{active}</span> : null}
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="phone-sheet">
              <DialogHeader>
                <DialogTitle>{t('Filters')}</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col gap-3 [&_button]:min-h-11">{filters}</div>
              <DialogFooter>
                <Button className="w-full" onClick={() => setOpen(false)}>
                  {doneLabel ?? t('Done')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      ) : null}
      {trailing ? <div className="ml-auto flex shrink-0 items-center gap-2">{trailing}</div> : null}
    </div>
  )
}
