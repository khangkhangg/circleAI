import type { ReactNode } from 'react'
import { cn } from 'cn'
import { useRailWhile } from '../shell/panelRail'
import { PANEL } from '../work/work'
import { usePanelMode } from './panelMode'

/** The side peek of the planning pages: docked beside the page, or over it on narrow windows. */
export function Peek({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const overlay = usePanelMode() === 'overlay'
  useRailWhile(!overlay)
  return (
    <>
      {overlay ? <button type="button" tabIndex={-1} aria-hidden className="fixed inset-0 z-20 bg-foreground/10" onClick={onClose} /> : null}
      <div className={cn('flex min-h-0 flex-col bg-surface', overlay ? 'fixed inset-y-0 right-0 z-30 w-panel max-w-full shadow-lg animate-panel-enter' : PANEL)}>
        {children}
      </div>
    </>
  )
}
