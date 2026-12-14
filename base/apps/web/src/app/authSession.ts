import type { QueryClient } from '@tanstack/react-query'
import { clearLocalCache } from '@/lib/localCache'
import { loginPath } from '@/features/auth/returnTo'

export async function clearExpiredSession(
  queryClient: QueryClient,
  navigate: (path: string) => void,
  // The page the person was on, to open again after the next sign-in.
  returnTo = '/',
) {
  await queryClient.cancelQueries({ queryKey: ['current-user'] })
  queryClient.removeQueries({ queryKey: ['current-user'] })
  // Whoever signs in next may be another user.
  void clearLocalCache()
  navigate(loginPath(returnTo))
}

/** Orbit also answers 401 when its database is busy, so a 401 is asked again before the person is signed out. */
export async function unlessStillSignedIn(me: () => Promise<unknown>, signOut: () => unknown) {
  try {
    await me()
  } catch (error) {
    if ((error as { status?: number }).status === 401) await signOut()
  }
}
