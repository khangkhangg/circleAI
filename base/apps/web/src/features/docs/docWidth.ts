import { useState } from 'react'

export type DocWidth = 'text' | 'wide' | 'full'

const KEY = 'orbit.docs.width'

/** The reader's own default page width (kept in this browser): new pages start with it. */
export function readDocWidth(): DocWidth {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'wide' || value === 'full' ? value : 'text'
  } catch {
    return 'text'
  }
}

export function useDocWidth(): [DocWidth, (next: DocWidth) => void] {
  const [width, setWidth] = useState(readDocWidth)
  return [
    width,
    (next) => {
      setWidth(next)
      try {
        localStorage.setItem(KEY, next)
      } catch {
        // shortcut: private mode keeps the choice for this visit only, replace with a user setting when the server has one
      }
    },
  ]
}
