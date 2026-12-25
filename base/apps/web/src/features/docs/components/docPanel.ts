import { useEffect, useRef } from 'react'
import { usePanelMode } from '@/features/circleai/planning/panelMode'

/** Docked beside the page (380 px, 340 px at iPad widths); below 1100 px a sheet under the top bar. */
export function useDocPanelClass(): string {
  return usePanelMode() === 'overlay'
    ? 'fixed bottom-0 right-0 top-header z-30 h-auto w-(--doc-panel-w) max-w-full border-l border-border shadow-lg'
    : 'w-(--doc-panel-w) shrink-0 border-l border-border'
}

/** The control that opened a panel gets focus back when the panel closes. */
export function usePanelOpener() {
  const opener = useRef<HTMLElement | null>(null)
  return {
    remember: () => {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    },
    restore: () => {
      const el = opener.current
      opener.current = null
      // A menu item is gone once its menu closed: the page options button is the next best place.
      const target = el?.isConnected ? el : document.querySelector<HTMLElement>('[aria-label="Page options"]')
      target?.focus()
    },
  }
}

/** Escape closes the panel, unless a menu, dialog or comment popup is open (they take it first). */
export function useEscapeClose(onClose: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      if (document.querySelector('[role="menu"], [role="dialog"], [data-comment-popup]')) return
      onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })
}
