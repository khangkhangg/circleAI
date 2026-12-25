import type { ReactNode } from 'react'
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
  const [leaving, leave] = useExitTransition(onClose)
  const hit = cn(PRESS, phone && 'size-11')
  return (
    <div data-phone={phone ? '' : undefined} className={cn(leaving ? 'translate-x-4 opacity-0 transition duration-(--dur-fast) ease-out motion-reduce:transition-none' : 'animate-panel-enter', 'h-full min-h-0', phone && 'fixed inset-0 z-50 bg-surface', className)}>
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
            {menu}
          {actions}
            {onExpand ? (
              <Button variant="ghost" size="icon" className={hit} aria-label={t('Expand panel')} onClick={onExpand}>
                <ExpandIcon />
              </Button>
            ) : null}
            {phone ? null : (
              <Button variant="ghost" size="icon" aria-label={t('Close panel')} onClick={leave}>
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
