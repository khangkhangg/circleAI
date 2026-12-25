import { toast } from 'sonner'
import { Navigate } from 'react-router'
import { SettingsCard } from '@/components/common/SettingsCard'
import { t } from '@/features/circleai/i18n'
import { SWITCHES, useOff, useSwitch } from '@/features/circleai/switches'
import { Switch } from '@/components/ui/switch'
import { useSetDisabledFeatures } from '@/features/workspaces/api'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { FEATURES } from '@/lib/features'

export function FeaturesPage() {
  const { workspace } = useWorkspace()
  const save = useSetDisabledFeatures(workspace.id)
  const off = useOff(workspace.id)
  const flip = useSwitch(workspace.id)
  const disabled = save.isPending ? save.variables : workspace.disabled_features ?? []
  if (!workspace.permissions.includes('workspace.update')) return <Navigate to="/settings" replace />
  const set = (key: string, on: boolean) => save.mutate(on ? disabled.filter((item) => item !== key) : [...disabled, key], { onError: () => toast.error(t('Could not change the features.')) })
  return (
    <SettingsCard title={t('Features')} description={t('Turn parts of the app on or off for everyone in this workspace.')}>
      <ul>
        {FEATURES.map((feature) => (
          <li key={feature.key}>
            <label className="flex min-h-control items-center justify-between gap-4 py-2">
              <span>{t(feature.label)}<span className="block text-sm text-muted-foreground">{t(feature.description)}</span></span>
              <Switch aria-label={t(feature.label)} checked={!disabled.includes(feature.key)} onCheckedChange={(on) => set(feature.key, on)} />
            </label>
          </li>
        ))}
        {SWITCHES.map((feature) => (
          <li key={feature.key}>
            <label className="flex min-h-control items-center justify-between gap-4 py-2">
              <span>{t(feature.label)}<span className="block text-sm text-muted-foreground">{t(feature.description)}</span></span>
              <Switch aria-label={t(feature.label)} checked={!off.includes(feature.key)} onCheckedChange={(on) => flip.mutate({ feature: feature.key, on }, { onError: () => toast.error(t('Could not change the features.')) })} />
            </label>
          </li>
        ))}
      </ul>
    </SettingsCard>
  )
}
