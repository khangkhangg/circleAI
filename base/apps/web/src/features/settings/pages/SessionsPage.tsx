import { Monitor, Mobile as Smartphone } from 'reicon-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { relativeTime } from '@/lib/format'
import { SessionRevocationError, useRevokeSessions, useSessions } from '@/features/settings/api/sessions'
import { SettingsCard } from '@/components/common/SettingsCard'
import { useSlowPending } from '@/lib/useDebouncedValue'
import { RowIcon, SettingsRow } from '@/features/settings/components/SettingsParts'
import { LoadingText } from '@/components/ui/spinner'
import { ListPager, usePagedList } from '@/components/common/ListPager'
import { t } from '@/features/circleai/i18n'

/** Account view: the current user's signed-in devices. */
export function SessionsPage() {
  const sessionsQuery = useSessions()
  const revokeSessions = useRevokeSessions()
  const revoking = useSlowPending(revokeSessions.isPending)
  const sessions = sessionsQuery.data ?? []
  const others = sessions.filter((s) => !s.current)
  // The current session stays first, so it is always on page 1.
  const ordered = [...sessions.filter((s) => s.current), ...others]
  const { visible, pager } = usePagedList(ordered)
  const failure = revokeSessions.error instanceof SessionRevocationError ? revokeSessions.error : null

  return (
    <>
      <SettingsCard
        title={t('Sessions')}
        description={t('Devices signed in to your account. Revoking a session signs that device out.')}
        actions={
          others.length > 0 ? (
            <Button type="button" variant="outline" disabled={revokeSessions.isPending} onClick={() => revokeSessions.mutate(others.map((session) => session.id))}>
              {t('Sign out all other sessions')}
            </Button>
          ) : undefined
        }
        flush
      >
        <div className="flex flex-col divide-y">
          {sessionsQuery.isPending ? <SettingsRow><LoadingText>{t('Loading sessions…')}</LoadingText></SettingsRow> : null}
          {sessionsQuery.isError ? <SettingsRow role="alert">{t('Sessions could not be loaded.')} <Button variant="ghost" onClick={() => void sessionsQuery.refetch()}>{t('Retry')}</Button></SettingsRow> : null}
          {visible.map((session) => {
            return (
              <SettingsRow key={session.id} className="flex-nowrap">
                <RowIcon>
                  {session.device.toLowerCase().includes('iphone') || session.device.toLowerCase().includes('android') ? <Smartphone /> : <Monitor />}
                </RowIcon>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex items-center gap-2 text-[0.8125rem] font-medium text-foreground">
                    {session.device} · {session.browser}
                    {session.current ? <Badge>{t('Current')}</Badge> : null}
                  </span>
                  <span className="text-xs text-muted-foreground/70">{t('last active')} {relativeTime(session.last_activity_at)}</span>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                  <Avatar size="sm" className="size-7">
                    <AvatarFallback className="rounded-lg text-[0.6875rem] font-semibold">{session.user.display_name.charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  {session.user.display_name}
                </span>
                {!session.current ? (
                  <Button type="button" variant="ghost" disabled={revokeSessions.isPending} onClick={() => revokeSessions.mutate([session.id])}>
                    {t('Revoke')}
                  </Button>
                ) : null}
              </SettingsRow>
            )
          })}
          {revokeSessions.isError ? <SettingsRow role="alert">{failure ? t('{n1} of {n2} sessions could not be revoked.', { n1: failure.failedIds.length, n2: failure.total }) : t('Session revocation failed.')} <Button variant="ghost" onClick={() => revokeSessions.mutate(failure?.failedIds ?? revokeSessions.variables ?? [])}>{failure ? t('Retry failed sessions') : t('Retry')}</Button></SettingsRow> : null}
          {revoking ? <SettingsRow role="status">{t('Revoking')} {revokeSessions.variables?.length ?? 1} session{revokeSessions.variables?.length === 1 ? '' : 's'}…</SettingsRow> : null}
        </div>
        {pager.lastPage > 1 ? <ListPager {...pager} /> : null}
      </SettingsCard>
    </>
  )
}
