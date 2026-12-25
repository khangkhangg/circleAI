import { useEffect, useRef, useState } from 'react'

const still = () => {
  const root = document.documentElement
  return root.classList.contains('reduce-motion')
    || (!root.classList.contains('motion-ok') && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches))
}

/** Returns [leaving, leave]: `leave` flips `leaving` now and runs `close` after `ms`, so an exit can play. */
export function useExitTransition(close: () => void, ms = 120) {
  const [leaving, setLeaving] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const leave = () => {
    if (leaving) return
    if (still()) return close()
    setLeaving(true)
    timer.current = window.setTimeout(close, ms)
  }
  return [leaving, leave] as const
}

/** True while `on`, and for `ms` after it turns off, so a fade-out can finish before the node goes. */
export function useLinger(on: boolean, ms = 120) {
  const [shown, setShown] = useState(on)
  if (on && !shown) setShown(true)
  useEffect(() => {
    if (on || !shown) return
    const id = window.setTimeout(() => setShown(false), ms)
    return () => window.clearTimeout(id)
  }, [on, shown, ms])
  return shown
}
