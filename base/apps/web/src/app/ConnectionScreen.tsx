import { OrbitUnavailable } from '@/components/common/OrbitUnavailable'
import { useSetupStatus } from '@/features/auth/api'
import { retryConnection, useConnection } from '@/lib/connection'

/**
 * "Orbit is unavailable" over the whole app when the connection is still down after a minute, but only
 * when the app never loaded. With data on screen the shell banner says "Busy, retrying" and the page stays.
 */
export function ConnectionScreen() {
  const { phase } = useConnection()
  const loaded = useSetupStatus().data !== undefined
  if (phase !== 'failed' || loaded) return null
  return <OrbitUnavailable overlay detail="CircleAI could not reconnect. It keeps trying, and you can retry now." onRetry={retryConnection} />
}
