import { useEffect, useState } from 'react'
import { t } from '@/features/circleai/i18n'
import { Banner } from '../components/states'

/** Floats like the speech banner. Shows from the browser offline event, a false navigator.onLine or a failed request, and goes on the online event or the next answer. */
export function OfflineBanner() {
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && !navigator.onLine)
  useEffect(() => {
    const down = () => setOffline(true)
    const up = () => setOffline(false)
    const events: [string, () => void][] = [['offline', down], ['circleai:unreached', down], ['online', up], ['circleai:reached', up]]
    for (const [name, run] of events) window.addEventListener(name, run)
    return () => { for (const [name, run] of events) window.removeEventListener(name, run) }
  }, [])
  if (!offline) return null
  return (
    <div className="pointer-events-none fixed right-6 top-28 z-30 max-w-md">
      <div className="pointer-events-auto shadow-float">
        <Banner tone="warning">{t('You are offline. Recordings stay on this device until you are back.')}</Banner>
      </div>
    </div>
  )
}
