import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Puts a page's buttons in the tab row the app shell draws. Without that row they stay where they are. */
export function HeaderActions({ children }: { children: ReactNode }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  useEffect(() => setSlot(document.getElementById('page-actions')))
  return slot ? createPortal(children, slot) : <span className="flex justify-end gap-2 self-end">{children}</span>
}
