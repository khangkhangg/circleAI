import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { queryKeys } from '@/api/queryKeys'
import { useCreateTaskField, useProjectTaskFields, useSetProjectTaskFields, useTaskFields } from '@/features/tasks/api/fields'
import { useCreateLabel, useLabels } from '@/features/tasks/api/labels'
import { useCreateStatus, useProjectStatuses, useUpdateStatus } from '@/features/tasks/api/projects'
import { useWorkspace } from '@/features/workspaces/workspaceContext'
import { missingKit, QUALITY_FIELDS } from './qualityKit'

/** QA-PLAN step 1: what the project lacks of the quality kit, and the one call that adds it. */
export function useQualityKit(projectId: string) {
  const { workspace } = useWorkspace()
  const queryClient = useQueryClient()
  const statuses = useProjectStatuses(workspace.id, projectId)
  const labels = useLabels(workspace.id)
  const gallery = useTaskFields(workspace.id)
  const shown = useProjectTaskFields(workspace.id, projectId)
  const createStatus = useCreateStatus(workspace.id, projectId)
  const updateStatus = useUpdateStatus(workspace.id, projectId)
  const createLabel = useCreateLabel(workspace.id)
  const createField = useCreateTaskField(workspace.id)
  const setFields = useSetProjectTaskFields(workspace.id, projectId)
  const [busy, setBusy] = useState(false)
  const loaded = statuses.isSuccess && labels.isSuccess && gallery.isSuccess && shown.isSuccess
  const missing = missingKit({
    statuses: (statuses.data ?? []).map((item) => item.name),
    labels: (labels.data ?? []).filter((item) => item.project_id === projectId).map((item) => item.name),
    fields: (gallery.data ?? []).map((item) => item.name),
  })
  const shownIds = new Set((shown.data ?? []).map((field) => field.id))
  const hidden = QUALITY_FIELDS.filter((field) => {
    const found = (gallery.data ?? []).find((item) => item.name.toLowerCase() === field.name.toLowerCase())
    return found && !shownIds.has(found.id)
  })
  const done = loaded && missing.statuses.length + missing.labels.length + missing.fields.length + hidden.length === 0

  // labelsOnly: a project that already had the kit only lacks a label, so touch nothing else
  const run = async (labelsOnly = false) => {
    setBusy(true)
    try {
      for (const label of missing.labels) await createLabel.mutateAsync({ projectId, ...label })
      if (labelsOnly) return
      const made = []
      for (const status of missing.statuses) made.push(await createStatus.mutateAsync(status))
      // set every position, so the board reads Backlog, Todo, In Progress, In QA, Reopened, Verified, Done
      if (made.length) {
        const before = [...(statuses.data ?? [])].sort((a, b) => a.position - b.position)
        const isDone = (item: (typeof before)[number]) => item.name.toLowerCase() === 'done'
        const ordered = [...before.filter((item) => !isDone(item)), ...made, ...before.filter(isDone)]
        for (const [position, item] of ordered.entries()) {
          if (item.position === position) continue
          await updateStatus.mutateAsync({
            statusId: item.id,
            body: { name: item.name, category: item.category, color: item.color, description: item.description, expected_version: item.version, position },
          })
        }
      }
      const ids = (shown.data ?? []).map((field) => field.id)
      for (const field of missing.fields) ids.push((await createField.mutateAsync({ name: field.name, kind: field.kind, options: field.options })).id)
      for (const field of hidden) ids.push((gallery.data ?? []).find((item) => item.name.toLowerCase() === field.name.toLowerCase())!.id)
      if (missing.fields.length + hidden.length) await setFields.mutateAsync(ids)
    } finally {
      // one refresh after the whole setup, so the card never keeps the old state
      for (const queryKey of [queryKeys.statuses(workspace.id, projectId), queryKeys.labels(workspace.id), queryKeys.taskFields(workspace.id), queryKeys.projectTaskFields(workspace.id, projectId)]) {
        void queryClient.invalidateQueries({ queryKey })
      }
      setBusy(false)
    }
  }
  return { loaded, missing, hidden, done, busy, run }
}
