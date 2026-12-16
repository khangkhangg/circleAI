import { useCan } from '@/features/workspaces/permissions'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { SettingsCard } from '@/components/common/SettingsCard'
import { WorkspaceDangerZone } from '@/features/settings/components/WorkspaceDangerZone'
import { t } from '@/features/circleai/i18n'

export function DangerZonePage() {
  const { workspace } = useWorkspace()
  if (!useCan('workspace.delete')) return (
    <SettingsCard title={t('Danger zone')}>
      <p>{t('Only the workspace owner can delete this workspace.')}</p>
    </SettingsCard>
  )
  return <WorkspaceDangerZone key={workspace.id} />
}
