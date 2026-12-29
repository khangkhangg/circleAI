import { useState, type ReactNode } from 'react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { CloseIcon, ExternalIcon, MoreIcon } from '../shell/icons'
import { t } from '@/features/circleai/i18n'

/** C19 side panel on desktop, C40 sheet on the phone: the footer is pinned and Close becomes Back. */
export function SidePanel({ label, crumb, children, footer, phone, onClose, onOpen, actions, scrollBorder, className }: { crumb?: ReactNode; label: string; children: ReactNode; footer?: ReactNode; phone?: boolean; onClose?: () => void; onOpen?: () => void; actions?: ReactNode; scrollBorder?: boolean; className?: string }) {
  const [scrolled, setScrolled] = useState(false)
  return (
    <section aria-label={t(label)} className={cn('flex h-full min-h-0 min-w-0 max-w-full flex-col overflow-x-hidden bg-surface', className)}>
      <header className={cn('flex h-header shrink-0 items-center gap-2 border-b px-4 text-muted-foreground', scrollBorder && !scrolled ? 'border-transparent' : 'border-border')}>
        {phone ? <Button variant="ghost" onClick={onClose}>{t('Back')}</Button> : null}<span className="flex min-w-16 flex-1 items-center gap-1 overflow-hidden text-sm">{crumb ?? <span className="shrink-0 whitespace-nowrap">{t(label)}</span>}</span>
        {actions ?? (
          <>
            <Button variant="ghost" className="ml-auto" onClick={onOpen}><ExternalIcon />{t('Open full page')}</Button>
        <Button variant="ghost" size="icon" aria-label={t('More')}><MoreIcon /></Button>
        {phone ? null : <Button variant="ghost" size="icon" aria-label={t('Close panel')} onClick={onClose}><CloseIcon /></Button>}
          </>
        )}
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden p-4" onScroll={scrollBorder ? (event) => setScrolled(event.currentTarget.scrollTop > 0) : undefined}>{children}</div>
      {footer ? <footer className="shrink-0 border-t border-border p-4">{footer}</footer> : null}
    </section>
  )
}

/** C20, C41, C42: the card of a dialog; `components/ui/dialog` gives it its place and focus. */
export function DialogCard({ title, children, actions }: { title: string; children?: ReactNode; actions: ReactNode }) {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4 rounded-xl border border-border bg-surface p-6 shadow-float">
      <h3 className="text-xl font-semibold">{title}</h3>
      {children}
      <div className="flex justify-end gap-2">{actions}</div>
    </div>
  )
}

/** C21: bottom centre, one at a time. */
export function Toast({ children, actions }: { children: ReactNode; actions: { label: string; onClick?: () => void }[] }) {
  return (
    <div role="status" className="flex w-fit max-w-full items-center gap-4 rounded-lg bg-foreground py-2 pr-2 pl-3 text-surface shadow-float">
      <span>{children}</span>
      <span className="flex gap-2">
        {actions.map((action) => <button key={action.label} type="button" onClick={action.onClick} className="h-control rounded-md border border-surface px-3 font-medium outline-none hover:bg-surface hover:text-foreground focus-visible:shadow-focus">{t(action.label)}</button>)}
      </span>
    </div>
  )
}
