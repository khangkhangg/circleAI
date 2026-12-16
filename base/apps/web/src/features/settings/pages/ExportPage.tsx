import { Download } from 'reicon-react'
import { toast } from 'sonner'
import type { WorkspaceExport } from '@orbit/api/generated/types.gen'
import { ApiProblem } from '@orbit/api/problem'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Button, buttonVariants } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { isActiveExport, useStartWorkspaceExport, useWorkspaceExports } from '@/features/settings/api/exports'
import { SettingsRow } from '@/features/settings/components/SettingsParts'
import { useCan } from '@/features/workspaces/permissions'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { formatSize } from '@/lib/attachmentLib'
import { t } from '@/features/circleai/i18n'

const TITLE = 'Export workspace'

/** A ZIP of the whole workspace (tasks, pages, chat and files) to download and keep. */
export function ExportPage() {
  const { workspace } = useWorkspace()
  const canExport = useCan('workspace.export')
  const exports = useWorkspaceExports(workspace.id, canExport)
  const start = useStartWorkspaceExport(workspace.id)
  if (!canExport) return <SettingsCard title={TITLE}><p className="m-0 text-muted-foreground">{t('Only workspace owners and administrators can export the workspace.')}</p></SettingsCard>
  const active = exports.data?.some(isActiveExport) ?? false
  return (
    <SettingsCard
      title={TITLE}
      description={t('Download everything in this workspace as one ZIP file: tasks with comments, pages as Markdown, chat and all attached files. It includes your private pages and the private channels and direct messages you are in, so only you see and download your exports. Each download is kept for 7 days.')}
      actions={
        <Button
          disabled={active || start.isPending || !exports.isSuccess}
          onClick={() => start.mutate(undefined, {
            onSuccess: () => toast('Export started'),
            onError: (error) => toast.error(error instanceof ApiProblem ? error.detail : t('The export could not be started.')),
          })}
        >
          {active ? t('Export in progress') : t('Start export')}
        </Button>
      }
      flush
    >
      <div className="flex flex-col divide-y text-[0.8125rem]">
        {exports.isError ? <SettingsRow role="alert">{t('Exports could not be loaded.')} <Button variant="ghost" onClick={() => void exports.refetch()}>{t('Retry')}</Button></SettingsRow> : null}
        {exports.data?.length === 0 ? <SettingsRow className="text-muted-foreground">{t('No exports yet.')}</SettingsRow> : null}
        {exports.data?.map((item) => <ExportRow key={item.id} workspaceId={workspace.id} item={item} />)}
      </div>
    </SettingsCard>
  )
}

function ExportRow({ workspaceId, item }: { workspaceId: string; item: WorkspaceExport }) {
  const created = new Date(item.created_at).toLocaleString()
  const expires = new Date(item.expires_at).toLocaleString()
  return (
    <SettingsRow className="flex-nowrap">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-medium text-foreground">
          <time dateTime={item.created_at}>{created}</time>
        </span>
        {item.status === 'ready' ? (
          <span className="text-xs text-muted-foreground/70">{formatSize(item.size_bytes ?? 0)} {t('· Deleted on')} {expires}</span>
        ) : item.status === 'failed' ? (
          <span className="text-xs text-destructive">{t('The export failed. Start a new one.')}</span>
        ) : (
          <span role="status" className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Spinner role="presentation" aria-hidden aria-label={undefined} className="size-3.5" />
            {item.status === 'queued' ? t('Waiting to start…') : t('Preparing the archive…')}
          </span>
        )}
      </div>
      {item.status === 'ready' ? (
        <a
          href={`/api/v1/workspaces/${encodeURIComponent(workspaceId)}/exports/${encodeURIComponent(item.id)}/download`}
          download
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
          aria-label={t('Download export from {n1}', { n1: created })}
        >
          <Download className="size-4" />
          {t('Download')}
        </a>
      ) : null}
    </SettingsRow>
  )
}
