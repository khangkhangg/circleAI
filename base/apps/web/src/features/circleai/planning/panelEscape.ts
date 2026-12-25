import { useEffect } from 'react'
import { popupOpen } from './popups'

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  Boolean(target.matches('input,textarea,select,[contenteditable]') || target.closest('[contenteditable]'))

/** Esc closes the open panel unless a field, menu or popup takes the key first. */
export function usePanelEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || typing(event.target) || popupOpen()) return
      onClose()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open, onClose])
}

/** Put focus back on the row that opened a panel once it closed. */
export function focusRow(selector: string) {
  window.setTimeout(() => document.querySelector<HTMLElement>(selector)?.focus(), 0)
}
