import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { guestHomePath, guestMayOpen } from '@/app/shell/productNavigation'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/features/circleai/components/states'
import { t } from '@/features/circleai/i18n'
import { useIsGuest } from './permissions'

/** A guest only opens Chat and its own account settings. The root lands in Chat; any other page says so. */
export function GuestWorkspaceGate() {
  const guest = useIsGuest()
  const { pathname } = useLocation()
  if (!guest || guestMayOpen(pathname)) return <Outlet />
  if (pathname === '/') return <Navigate to={guestHomePath} replace />
  return (
    <EmptyState
      locked
      title={t('This page is not available to guests')}
      sentence={t('Guests can use Chat and their own account settings.')}
      action={<Button render={<Link to={guestHomePath} />} nativeButton={false}>{t('Chat')}</Button>}
    />
  )
}
