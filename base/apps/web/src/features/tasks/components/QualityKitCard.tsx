import { useState } from 'react'
import { toast } from 'sonner'
import { SettingsCard } from '@/components/common/SettingsCard'
import { Button } from '@/components/ui/button'
import { t } from '@/features/circleai/i18n'
import { useCreateTaskField, useProjectTaskFields, useSetProjectTaskFields, useTaskFields } from '@/features/tasks/api/fields'
import { useCreateLabel, useLabels } from '@/features/tasks/api/labels'
import { useCreateStatus, useProjectStatuses } from '@/features/tasks/api/projects'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { missingKit, QUALITY_FIELDS } from '../qualityKit'

/** QA-PLAN step 1: one button adds the quality statuses, labels and fields to this project. Nothing changes until the owner presses it. */
export function QualityKitCard({ projectId, readOnly }: { projectId: string; readOnly: boolean }) {
  const { workspace } = useWorkspace()
  const statuses = useProjectStatuses(workspace.id, projectId)
  const labels = useLabels(workspace.id)
  const gallery = useTaskFields(workspace.id)
  const shown = useProjectTaskFields(workspace.id, projectId)
  const createStatus = useCreateStatus(workspace.id, projectId)
  const createLabel = useCreateLabel(workspace.id)
  const createField = useCreateTaskField(workspace.id)
  const setFields = useSetProjectTaskFields(workspace.id, projectId)
  const [busy, setBusy] = useState(false)
  const loaded = statuses.isSuccess && labels.isSuccess && gallery.isSuccess && shown.isSuccess
  const missing = missingKit({ statuses: (statuses.data ?? []).map((item) => item.name), labels: (labels.data ?? []).filter((item) => item.project_id === projectId).map((item) => item.name), fields: (gallery.data ?? []).map((item) => item.name) })
  const shownIds = new Set((shown.data ?? []).map((field) => field.id))
  const hidden = QUALITY_FIELDS.filter((field) => { const found = (gallery.data ?? []).find((item) => item.name.toLowerCase() === field.name.toLowerCase()); return found && !shownIds.has(found.id) })
  const done = loaded && missing.statuses.length + missing.labels.length + missing.fields.length + hidden.length === 0

  const setUp = async () => {
    setBusy(true)
    try {
      for (const status of missing.statuses) await createStatus.mutateAsync(status)
      for (const label of missing.labels) await createLabel.mutateAsync({ projectId, ...label })
      const ids = (shown.data ?? []).map((field) => field.id)
      for (const field of missing.fields) ids.push((await createField.mutateAsync({ name: field.name, kind: field.kind, options: field.options })).id)
      for (const field of hidden) ids.push((gallery.data ?? []).find((item) => item.name.toLowerCase() === field.name.toLowerCase())!.id)
      if (missing.fields.length + hidden.length) await setFields.mutateAsync(ids)
      toast.success(t('Quality tracking is on for this project.'))
    } catch {
      toast.error(t('Quality tracking could not be set up. Try again.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <SettingsCard
      title={t('Quality tracking')}
      actions={readOnly ? undefined : <Button type="button" variant="outline" disabled={!loaded || done || busy} onClick={() => void setUp()}>{done ? t('Quality tracking is on') : t('Set up quality tracking')}</Button>}
    >
      <p className="px-4 py-3 text-sm text-muted-foreground">{t('Adds the statuses In QA, Verified and Reopened and the labels Bug and Sev1 to Sev4 to this project. Adds the fields Severity, Found in build and Environment to the workspace field gallery, which every project can use, and shows them here.')}</p>
    </SettingsCard>
  )
}
