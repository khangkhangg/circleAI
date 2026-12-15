import { useIsFetching } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { t } from '@/features/circleai/i18n'

/** A thin bar for slow screen changes. It shows only after 150 ms, so quick loads do not flash. */
export function RouteProgress() {
  const { pathname } = useLocation()
  const [moving, setMoving] = useState(false)
  const fetching = useIsFetching() > 0
  const busy = moving || fetching
  const [shown, setShown] = useState(false)

  useEffect(() => {
    setMoving(true)
    const timer = setTimeout(() => setMoving(false), 300)
    return () => clearTimeout(timer)
  }, [pathname])

  useEffect(() => {
    if (!busy) return setShown(false)
    const timer = setTimeout(() => setShown(true), 150)
    return () => clearTimeout(timer)
  }, [busy])

  return shown ? <div role="progressbar" aria-label={t('Loading')} className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left animate-progress bg-primary" /> : null
}
