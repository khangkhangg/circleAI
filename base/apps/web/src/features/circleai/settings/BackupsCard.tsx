import { useContext } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { WorkspaceContext } from '@/features/workspaces/workspaceContext'
import { formatBytes } from '@/lib/formatBytes'
import { t } from '../i18n'

interface Backup { name: string; size: number; created_at: string; verified: boolean }
interface Drill { ok: boolean; seconds: number; checks: { name: string; ok: boolean; detail?: string }[] }

async function admin<T>(path: string, method = 'GET'): Promise<T | null> {
  const response = await fetch(`/ai/admin/${path}`, { method, credentials: 'same-origin' })
  if (response.status === 404 && method === 'GET') return null
  if (!response.ok) throw new Error(((await response.json().catch(() => null)) as { error?: string } | null)?.error ?? t('The CircleAI service cannot be reached'))
  return response.json()
}

function age(iso: string) {
  const hours = Math.round((Date.now() - new Date(iso).getTime()) / 3_600_000)
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
  return Math.abs(hours) < 48 ? rtf.format(-hours, 'hour') : rtf.format(-Math.round(hours / 24), 'day')
}

/** Nightly copies of the service database; owners and admins see the list, owners run the restore test. */
export function BackupsCard() {
  const workspace = useContext(WorkspaceContext)?.workspace
  const manager = workspace?.role === 'owner' || workspace?.role === 'admin'
  const url = `backups?workspace=${workspace?.id}`
  const list = useQuery({ queryKey: ['circleai', 'backups', workspace?.id], enabled: !!workspace && manager, retry: false, queryFn: () => admin<{ backups: Backup[] | null }>(url).then((body) => (body?.backups ? { backups: body.backups } : null)) })
  const drill = useMutation({ mutationFn: () => admin<Drill>(`backups/drill?workspace=${workspace?.id}`, 'POST') })
  if (!manager || list.isPending || list.isError) return null
  const report = drill.data
  const failed = report?.checks.find((check) => !check.ok)
  const when = report && new Date().toLocaleTimeString()
  return (
    <SettingsCard title={t('Backups')} description={t('Nightly copies of the service database. CircleAI’s own data needs its own backup, see the docs.')}>
      {list.data === null ? (
        <p className="text-sm text-muted-foreground">{t('Backups are off. Ask whoever runs the server to turn them on. No copies are made until then.')}</p>
      ) : (
        <div className="flex flex-col gap-3">
          <ul className="flex flex-col gap-2">
            {(list.data.backups ?? []).slice(0, 10).map((backup) => (
              <li key={backup.name} className="flex flex-wrap items-center gap-2 text-sm">
                <span className="tabular-nums">{formatBytes(backup.size)}</span>
                <span className="text-muted-foreground">{age(backup.created_at)}</span>
                <Badge variant={backup.verified ? 'secondary' : 'outline'}>{backup.verified ? t('Verified') : t('Not verified')}</Badge>
              </li>
            ))}
          </ul>
          {workspace?.role === 'owner' ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" disabled={drill.isPending} onClick={() => drill.mutate()}>{t('Run restore test')}</Button>
              {report ? (
                <p role="status" className="text-sm">
                  {report.ok ? t('Restore test passed at {time}', { time: when }) : t('Restore test failed at {time}: {check}', { time: when, check: failed ? `${failed.name}${failed.detail ? ` (${failed.detail})` : ''}` : '' })}
                </p>
              ) : null}
              {drill.isError ? <p role="alert" className="text-sm text-destructive">{t('The restore test could not run. Try again.')}</p> : null}
            </div>
          ) : null}
        </div>
      )}
    </SettingsCard>
  )
}
