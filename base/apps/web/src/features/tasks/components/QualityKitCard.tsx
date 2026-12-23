import { toast } from 'sonner'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { useQualityKit } from '../useQualityKit'

/** QA-PLAN step 1: one button adds the quality statuses, labels and fields to this project. Nothing changes until the owner presses it. */
export function QualityKitCard({ projectId, readOnly }: { projectId: string; readOnly: boolean }) {
  const kit = useQualityKit(projectId)
  // a project that had the kit before the Requirement label existed only lacks labels
  const labelsOnly = kit.loaded && !kit.done && kit.missing.labels.length > 0 && kit.missing.statuses.length + kit.missing.fields.length + kit.hidden.length === 0
  const setUp = async () => {
    try {
      await kit.run()
      toast.success(t('Quality tracking is on for this project.'))
    } catch {
      toast.error(t('Quality tracking could not be set up. Try again.'))
    }
  }
  return (
    <SettingsCard
      title={t('Quality tracking')}
      actions={readOnly ? undefined : <Button type="button" variant="outline" disabled={!kit.loaded || kit.busy || kit.done} onClick={() => void setUp()}>{kit.done ? t('Quality tracking is on') : labelsOnly ? t('Add missing kit labels') : t('Set up quality tracking')}</Button>}
    >
      <p className="px-4 py-3 text-sm text-muted-foreground">{t('Adds the statuses In QA, Verified and Reopened and the labels Bug and Sev1 to Sev4 to this project. Adds the fields Severity, Found in build and Environment to the workspace field gallery, which every project can use, and shows them here.')}</p>
    </SettingsCard>
  )
}
