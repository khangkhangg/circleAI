import { useMutation } from '@tanstack/react-query'
import { ai } from '../work/api'

export interface ImportPreview {
  columns: string[]
  sample: Record<string, string>[]
  mapping: Record<string, string>
  errors: string[]
}
export interface ImportResult {
  import_id: string
  created: number
  skipped: number
  failed: { row: number; reason: string }[]
  warnings: { row: number; reason: string }[]
  unknown_statuses: string[]
  first_status?: string | null
}

export const IMPORT_FIELDS = ['title', 'status', 'assignee', 'due', 'estimate', 'labels', 'description', 'priority'] as const
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024

const path = (workspaceId: string, projectId: string, rest: string) => `${workspaceId}/projects/${projectId}/import/${rest}`

export function useImportPreview(workspaceId: string, projectId: string) {
  return useMutation({
    mutationFn: (csv_text: string) => ai<ImportPreview>(path(workspaceId, projectId, 'preview'), 'POST', { csv_text }),
  })
}

export function useImportRun(workspaceId: string, projectId: string) {
  return useMutation({
    mutationFn: (body: { csv_text: string; mapping: Record<string, string> }) =>
      ai<ImportResult>(path(workspaceId, projectId, 'run'), 'POST', { ...body, status_map: {}, assignee_map: {} }),
  })
}
