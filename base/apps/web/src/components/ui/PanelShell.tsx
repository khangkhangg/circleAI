import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { SidePanel } from '@/features/circleai/components/overlays'
import { CloseIcon, ExpandIcon } from '@/features/circleai/shell/icons'
import { t } from '@/features/circleai/i18n'
import { PRESS } from './press'
import { useExitTransition } from './useExitTransition'

/** SidePanel plus an entrance animation, a primary action and an expand button. Phone mode makes a sheet with 44 px controls. */
export function PanelShell({
  label,
  crumb,
  primary,
  menu,
  actions,
  footer,
  phone,
  onClose,
  onExpand,
  children,
  className,
}: {
  label: string
  crumb?: ReactNode
  primary?: ReactNode
  menu?: ReactNode
  actions?: ReactNode
  footer?: ReactNode
  phone?: boolean
  onClose: () => void
  onExpand?: () => void
  children: ReactNode
  className?: string
}) {
  const [leaving, leaveNow] = useExitTransition(onClose)
  const [opener] = useState(() => document.activeElement)
  // Close gives focus back to what opened the panel, not to the page top.
  const leave = () => {
    leaveNow()
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
  }
  // Escape from a button or the body of the panel closes it; a field, menu or popup keeps its own Escape.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    if ((event.target as Element).closest('input,textarea,select,[contenteditable],[role=menu],[role=listbox],[role=dialog]')) return
    event.preventDefault()
    leave()
  }
  const hit = cn(PRESS, phone && 'size-11')
  return (
    <div onKeyDown={onKeyDown} data-phone={phone ? '' : undefined} className={cn(leaving ? 'translate-x-4 opacity-0 transition duration-(--dur-fast) ease-out motion-reduce:transition-none' : 'animate-panel-enter', 'h-full min-h-0', phone && 'fixed inset-0 z-50 bg-surface', className)}>
      <SidePanel
        scrollBorder
        label={label}
        crumb={crumb}
        phone={phone}
        onClose={leave}
        footer={footer}
        actions={
          <>
            <span className="ml-auto flex items-center gap-1">{primary}</span>
            {menu ? <span className="flex [&_[data-row-menu]]:!opacity-100">{menu}</span> : null}
          {actions}
            {onExpand ? (
              <Button variant="ghost" size="icon" className={hit} aria-label={t('Expand panel')} onClick={onExpand}>
                <ExpandIcon />
              </Button>
            ) : null}
            {phone ? null : (
              <Button variant="ghost" size="icon" className="touch:size-11" aria-label={t('Close panel')} onClick={leave}>
                <CloseIcon />
              </Button>
            )}
          </>
        }
      >
        {children}
      </SidePanel>
    </div>
  )
}
