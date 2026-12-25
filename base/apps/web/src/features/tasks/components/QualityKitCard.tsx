import { toast } from 'sonner'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { QUALITY_FIELDS, QUALITY_LABELS, QUALITY_STATUSES } from '../qualityKit'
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
      <p className="px-4 py-3 text-sm text-muted-foreground">{t('Adds the Bug and Requirement labels, Sev1 to Sev4 severity levels and the statuses In QA, Reopened and Verified.')}</p>
      {kit.loaded ? (
        <div className="grid grid-cols-2 gap-px border-t border-border bg-border text-sm">
          {[[t('Before'), 0], [t('After'), 1]].map(([title, after]) => (
            <dl key={title} data-testid={`kit-${after ? 'after' : 'before'}`} className="bg-surface px-4 py-3">
              <dt className="text-xs font-medium text-muted-foreground">{title}</dt>
              {[
                [t('Statuses'), QUALITY_STATUSES.length, kit.missing.statuses.length],
                [t('Labels'), QUALITY_LABELS.length, kit.missing.labels.length],
                [t('Fields'), QUALITY_FIELDS.length, kit.missing.fields.length + kit.hidden.length],
              ].map(([name, total, lacking]) => (
                <dd key={name} className="flex justify-between tabular-nums">
                  <span>{name}</span>
                  <span>{after ? total : Number(total) - Number(lacking)} / {total}</span>
                </dd>
              ))}
            </dl>
          ))}
        </div>
      ) : null}
      <p className="px-4 py-2 text-xs text-muted-foreground">{t('Existing tasks are not changed.')}</p>
    </SettingsCard>
  )
}
