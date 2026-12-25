import { SettingsCard } from '@/components/common/SettingsCard'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { t } from '@/features/circleai/i18n'
import { useSetUnit, useWorkloadSettings } from './api'
import { unitLabel, type Unit } from './model'
import { UnderlineTabs } from './UnderlineTabs'

/** Settings, Workspace: the unit estimates use and what the default week holds. */
export function WorkloadCard() {
  const { workspace } = useWorkspace()
  const admin = workspace.role === 'owner' || workspace.role === 'admin'
  const found = useWorkloadSettings(workspace.id, admin)
  const setUnit = useSetUnit(workspace.id)
  const data = found.data
  if (!admin || !data) return null
  return (
    <SettingsCard title={t('Workload')}>
      <UnderlineTabs kind="toggle" label={t('Estimate unit')} tabs={[['points', t('Points')], ['hours', t('Hours')]]} value={data.unit} onChange={(id) => { if (id !== data.unit && !setUnit.isPending) setUnit.mutate({ unit: id as Unit }) }} />
      <p className="text-muted-foreground">{t('Tasks are estimated in this unit. Changing it does not convert estimates already entered. A task with no estimate counts as 1 {unit}.', { unit: unitLabel(data.unit) })}</p>
      <p className="text-muted-foreground">{t('Default capacity is {n} {unit} per person per week. Set it per person on the Workload page.', { n: data.default_week, unit: unitLabel(data.unit) })}</p>
      <p className="text-muted-foreground">{t('Features done counts tasks of type Feature, or tasks with the Feature label.')}</p>
      <p className="text-muted-foreground">{t('Owners and admins see everyone and set capacity. Members see their own load in My tasks. Guests see nothing.')}</p>
    </SettingsCard>
  )
}
